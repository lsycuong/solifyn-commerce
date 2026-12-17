import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { WhopService } from '../../whop/whop.service';
import { Prisma } from '@prisma/client';
import { generateId } from '../../utils/crypto';
import { WebhookRefundService } from '../../webhook/services/webhook-refund.service';
import { getCurrencyDivisor } from '../../utils/currencies';

@Injectable()
export class PaymentRefundService {
  private readonly logger = new Logger(PaymentRefundService.name);

  constructor(
    private prisma: PrismaService,
    private whopService: WhopService,
    private webhookRefundService: WebhookRefundService,
  ) { }

  async createRefund(
    userId: string,
    businessId: string,
    body: {
      paymentId: string;
      amount: number;
      isFullRefund: boolean;
      idempotencyKey: string;
      autoRevokeSeats?: boolean;
      revokeSeats?: { productId: string; quantity: number }[];
    },
    meta: { ipAddress?: string; userAgent?: string } = {},
  ) {
    const { paymentId, amount, isFullRefund, idempotencyKey, autoRevokeSeats } = body;

    // ── 1. Idempotency Check ────────────────────────────────────────────────
    // If we already processed a request with this key, return the existing refund
    // instead of calling the payment provider again.
    const existing = await this.prisma.refund.findUnique({
      where: { idempotencyKey },
    });
    if (existing) {
      this.logger.warn(
        `[createRefund] Duplicate request detected. idempotencyKey=${idempotencyKey} paymentId=${paymentId}. Returning cached result.`,
      );
      return {
        refund_id: existing.whopId,
        status: existing.status,
        deduplicated: true,
      };
    }

    const business = await this.prisma.business.findUnique({
      where: { id: businessId, userId },
    });
    if (!business || !business.whopApiKey) {
      throw new BadRequestException('Business not found or API key missing');
    }

    // ── 2. Audit: Log the initiation ────────────────────────────────────────
    await this.prisma.auditLog.create({
      data: {
        userId,
        businessId,
        action: 'REFUND_INITIATED',
        entityType: 'PAYMENT',
        entityId: paymentId,
        amount: amount,
        currency: 'USD',
        metadata: { idempotencyKey, isFullRefund },
        status: 'SUCCESS',
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
    });

    console.log('[DEBUG] createRefund - input body:', JSON.stringify(body, null, 2));

    // ── 3. Pre-flight: Validate refundable state locally ───────────────────
    // We check our local DB BEFORE calling Whop so the merchant gets a clear,
    // actionable error instead of a raw "already been refunded" from the provider.
    const paymentRecord = await this.prisma.payment.findUnique({
      where: { whopId: paymentId },
      select: {
        id: true,
        businessId: true,
        amount: true,
        usdTotal: true,
        refundedAmount: true,
        refundable: true,
        status: true,
        currency: true,
        refundedAt: true,
      },
    });

    console.log('[DEBUG] createRefund - local paymentRecord:', JSON.stringify(paymentRecord, null, 2));

    if (!paymentRecord || paymentRecord.businessId !== businessId) {
      throw new BadRequestException('Payment not found or does not belong to this business');
    }

    // Invariant Check (I-1/I-3): Refund amount from client must be an integer in subunit cents.
    if (!Number.isInteger(amount) || amount < 0) {
      throw new BadRequestException('Refund amount must be a positive integer in subunit cents');
    }

    const originalAmount = Number(paymentRecord.amount ?? 0n);
    const alreadyRefunded = Number(paymentRecord.refundedAmount ?? 0n);
    const remainingRefundable = originalAmount - alreadyRefunded;

    if (!isFullRefund) {
      if (amount <= 0) {
        throw new BadRequestException('Partial refund amount must be greater than 0 cents');
      }
      if (amount > remainingRefundable) {
        throw new BadRequestException(
          `Partial refund amount (${amount} cents) exceeds remaining refundable amount (${remainingRefundable} cents)`
        );
      }
    }

    const isLive = process.env.NODE_ENV === 'production';

    // ── 4. Execute Refund ───────────────────────────────────────────────────
    try {
      const divisor = getCurrencyDivisor(paymentRecord.currency);
      // Invariant Check (I-4): Convert subunit cents to float dollar for Whop API which expects float dollar.
      const partialAmount = isFullRefund ? undefined : (amount / divisor);

      console.log('[DEBUG] calling Whop refund API with paymentId:', paymentId, 'partialAmount:', partialAmount);

      const result = await this.whopService.refundPayment(
        paymentId,
        business.whopApiKey,
        isLive,
        partialAmount,
      );

      console.log('[DEBUG] Whop refund API result:', JSON.stringify(result, null, 2));

      let seatsRevoked = false;

      if (autoRevokeSeats) {
        if (!isFullRefund && amount > 0) {
          try {
            await this.webhookRefundService.handlePartialRefundSeats(
              paymentRecord.id,
              paymentId,
              amount,
              businessId,
              body.revokeSeats,
            );
            seatsRevoked = true;
          } catch (err: any) {
            this.logger.error(`[PaymentRefundService] Synchronous seat revocation failed: ${err.message}`);
          }
        } else if (isFullRefund) {
          if (body.revokeSeats && body.revokeSeats.length > 0) {
            try {
              await this.webhookRefundService.handlePartialRefundSeats(
                paymentRecord.id,
                paymentId,
                originalAmount,
                businessId,
                body.revokeSeats,
              );
              seatsRevoked = true;
            } catch (err: any) {
              this.logger.error(`[PaymentRefundService] Synchronous partial seat revocation on full refund failed: ${err.message}`);
            }
          } else {
            try {
              await this.webhookRefundService['licenseService'].revokeByPaymentId(paymentId);
              seatsRevoked = true;
            } catch (err: any) {
              this.logger.error(`[PaymentRefundService] Synchronous full license revocation failed: ${err.message}`);
            }
          }
        }
      }

      // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      // Lưu ý: Whop API trả về Payment object, nên result.id = pay_xxx.
      // Dùng synthetic whopId dựa trên idempotencyKey để tạo refund record duy nhất.
      // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

      const whopTotalRefundedCents = result.refunded_amount
        ? Math.round(Number(result.refunded_amount) * divisor)
        : (alreadyRefunded + amount);

      const thisRefundAmountCents = isFullRefund
        ? (whopTotalRefundedCents - alreadyRefunded)
        : amount;

      const rawDataForRefund = {
        autoRevokeSeats: autoRevokeSeats ?? false,
        seatsRevoked: true, // Mark as true so that webhook knows the seat handling is fully complete and skips
        idempotencyKey,
        requestedAt: new Date().toISOString(),
        whopPaymentId: paymentId,
        whopRefundedAmount: Number(whopTotalRefundedCents) / divisor,
      };

      const syntheticWhopId = `ref_a_${idempotencyKey}`;

      const savedRefund = await this.prisma.refund.upsert({
        where: { idempotencyKey },
        update: {
          rawWhopData: rawDataForRefund as any,
        },
        create: {
          id: generateId('ref'),
          whopId: syntheticWhopId,
          amount: BigInt(Math.max(thisRefundAmountCents, 0)),
          currency: paymentRecord.currency || 'USD',
          status: 'succeeded',
          provider: 'whop',
          paymentId: paymentRecord.id,
          businessId: businessId,
          rawWhopData: rawDataForRefund as any,
          idempotencyKey: idempotencyKey,
        },
      });

      // ── 4b. Update Payment refunded state ───────────────────────────────────
      const isNowFullyRefunded = isFullRefund || whopTotalRefundedCents >= originalAmount;

      await this.prisma.payment.update({
        where: { id: paymentRecord.id },
        data: {
          refundedAmount: BigInt(whopTotalRefundedCents),
          refundedAt: new Date(),
          status: isNowFullyRefunded ? 'refunded' : 'partially_refunded',
          refundable: !isNowFullyRefunded,
        },
      });

      // ── 4c. Balance Transaction ──────────────────────────────────────────────
      try {
        const existingBalanceTxn = await this.prisma.balanceTransaction.findFirst({
          where: {
            sourceId: savedRefund.id,
            type: 'refund',
          },
        });

        if (!existingBalanceTxn) {
          // Derive USD-normalised amount proportionally from the payment's usdTotal
          const paymentOriginalCents = Number(paymentRecord.amount ?? 0n);
          const usdTotalCentsOfPayment = paymentRecord.usdTotal !== null && paymentRecord.usdTotal !== undefined
            ? Number(paymentRecord.usdTotal)
            : paymentRecord.currency?.toUpperCase() === 'USD' ? paymentOriginalCents : null;
          const refundUsdAmountCents = usdTotalCentsOfPayment !== null && paymentOriginalCents > 0
            ? Math.round((usdTotalCentsOfPayment * Math.max(thisRefundAmountCents, 0)) / paymentOriginalCents)
            : paymentRecord.currency?.toUpperCase() === 'USD' ? Math.max(thisRefundAmountCents, 0) : null;

          await this.prisma.balanceTransaction.create({
            data: {
              businessId,
              amount: BigInt(Math.max(thisRefundAmountCents, 0)),
              currency: paymentRecord.currency?.toUpperCase() || 'USD',
              usdAmount: refundUsdAmountCents !== null ? BigInt(refundUsdAmountCents) : undefined,
              type: 'refund',
              eventType: 'refund',
              isCredit: false,
              sourceId: savedRefund.id,
              sourceWhopId: syntheticWhopId,
              sourceType: 'REFUND',
              status: 'AVAILABLE',
              description: `${isFullRefund ? 'Full' : 'Partial'} refund for payment ${paymentId}`,
            },
          });
        }
      } catch (balanceTxnErr: any) {
        // Non-fatal: log but don't fail the whole refund
        this.logger.error(
          `[PaymentRefundService] Failed to write balance transaction for refund: ${balanceTxnErr.message}`,
        );
      }

      // ── 5. Audit: Log success ─────────────────────────────────────────────
      await this.prisma.auditLog.create({
        data: {
          userId,
          businessId,
          action: 'REFUND_SUCCESS',
          entityType: 'PAYMENT',
          entityId: paymentId,
          amount: BigInt(amount),
          currency: 'USD',
          metadata: { idempotencyKey, isFullRefund, autoRevokeSeats },
          status: 'SUCCESS',
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
      });

      return {
        refund_id: savedRefund.whopId,
        status: 'succeeded',
      };
    } catch (error: any) {
      const divisor = getCurrencyDivisor(paymentRecord.currency);
      // ── 5. Audit: Log failure ─────────────────────────────────────────────
      this.logger.error(
        `[AUDIT] REFUND_FAILED userId=${userId} businessId=${businessId} paymentId=${paymentId} error=${error.message}`,
      );

      // Auto-heal local database if Whop tells us it's already refunded but our DB had it as refundable
      if (error.message?.toLowerCase().includes('already been refunded')) {
        try {
          const whopPayment = await this.whopService.retrievePayment(paymentId, business.whopApiKey, isLive);
          if (whopPayment) {
            const whopRefundedCents = Math.max(
              whopPayment.refunded_amount ? Math.round(Number(whopPayment.refunded_amount) * divisor) : 0,
              alreadyRefunded
            );
            const isNowFullyRefunded = whopRefundedCents >= originalAmount;

            await this.prisma.payment.update({
              where: { id: paymentRecord.id },
              data: {
                refundedAmount: BigInt(whopRefundedCents),
                refundedAt: new Date(),
                status: isNowFullyRefunded ? 'refunded' : 'partially_refunded',
                refundable: !isNowFullyRefunded,
              },
            });
            this.logger.log(
              `[createRefund] Auto-healed local payment state to refundedAmount=${whopRefundedCents} (status=${isNowFullyRefunded ? 'refunded' : 'partially_refunded'}) for payment ${paymentId} based on Whop API status.`,
            );
          }
        } catch (dbErr: any) {
          this.logger.error(
            `[createRefund] Failed to auto-heal local payment state: ${dbErr.message}`,
          );
        }
      }

      await this.prisma.auditLog.create({
        data: {
          userId,
          businessId,
          action: 'REFUND_FAILED',
          entityType: 'PAYMENT',
          entityId: paymentId,
          amount: BigInt(amount),
          currency: 'USD',
          metadata: { idempotencyKey, isFullRefund },
          status: 'FAILURE',
          errorMessage: error.message?.substring(0, 500),
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
      });

      let cleanMessage = 'Failed to process refund. Please try again.';
      try {
        // Xử lý đặc biệt lỗi "already been refunded" từ Whop
        // (xảy ra khi Whop không hỗ trợ nhiều partial refunds, ví dụ sandbox)
        if (error.message?.toLowerCase().includes('already been refunded')) {
          const alreadyRefundedAmt = alreadyRefunded / divisor;
          const totalAmt = originalAmount / divisor;
          const remainingAmt = totalAmt - alreadyRefundedAmt;
          cleanMessage =
            `Payment này đã được Whop xử lý refund trước đó ($${alreadyRefundedAmt.toFixed(2)} / $${totalAmt.toFixed(2)}). ` +
            (remainingAmt > 0.01
              ? `Phần còn lại $${remainingAmt.toFixed(2)} không thể refund thêm qua Whop API (giới hạn của payment processor).`
              : `Payment đã được hoàn tiền toàn bộ.`);
        } else {
          const jsonMatch = error.message.match(/\{.*\}/);
          if (jsonMatch) {
            const whopError = JSON.parse(jsonMatch[0]);
            cleanMessage =
              whopError.error?.message || whopError.message || cleanMessage;
          } else {
            cleanMessage = error.message
              .replace('Error: ', '')
              .replace('Whop API Error: 400 ', '');
          }
        }
      } catch (_) { }
      throw new BadRequestException(
        cleanMessage.length > 200
          ? cleanMessage.substring(0, 200) + '...'
          : cleanMessage,
      );
    }
  }
}

