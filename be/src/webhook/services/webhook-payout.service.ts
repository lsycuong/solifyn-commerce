import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { generateId } from '../../utils/crypto';
import { NotificationDispatcherService } from '../../notification/notification-dispatcher.service';
import { getCurrencyDivisor } from '../../utils/currencies';

@Injectable()
export class WebhookPayoutService {
  constructor(
    private prisma: PrismaService,
    private notificationDispatcher: NotificationDispatcherService,
  ) { }

  async handlePayout(
    body: any,
    eventType: string,
    eventData: any,
    businessId: string,
    business: any,
  ) {
    try {
      console.log(`[Webhook Service] Processing Payout Event: ${eventType}`);

      // 1. Handle Withdrawal Events — split into transparent records
      if (
        eventType === 'withdrawal.created' ||
        eventType === 'withdrawal.updated'
      ) {
        const whopWithdrawalId = eventData.id;
        const divisor = getCurrencyDivisor(eventData.currency);
        const amountCents = eventData.amount ? BigInt(Math.round(Number(eventData.amount) * divisor)) : 0n;
        const feeAmountCents = eventData.fee_amount ? BigInt(Math.round(Number(eventData.fee_amount) * divisor)) : 0n;
        const feeType = eventData.fee_type;
        const markupFeeCents = eventData.markup_fee ? BigInt(Math.round(Number(eventData.markup_fee) * divisor)) : 0n;
        const currency = eventData.currency?.toUpperCase() || 'USD';
        const payerName =
          eventData.payout_token?.payer_name || 'External Account';
        const txnStatus =
          eventData.status === 'completed' ? 'AVAILABLE' : 'PENDING';
        const isFailure = ['failed', 'canceled', 'denied'].includes(
          eventData.status,
        );

        const usdAmount = await this.getUsdAmount(amountCents, currency);
        const usdFeeAmount = feeAmountCents > 0n ? await this.getUsdAmount(feeAmountCents, currency) : 0n;
        const usdMarkupAmount = markupFeeCents > 0n ? await this.getUsdAmount(markupFeeCents, currency) : 0n;

        // Save/Update Withdrawal Record
        const withdrawal = await (this.prisma as any).withdrawal.upsert({
          where: { whopWithdrawalId },
          create: {
            id: generateId('wdrl'),
            whopWithdrawalId,
            businessId,
            amount: amountCents,
            currency: eventData.currency || 'usd',
            status: eventData.status,
            feeAmount: feeAmountCents,
            feeType,
            markupFee: markupFeeCents,
            speed: eventData.speed,
            traceCode: eventData.trace_code,
            payerName,
            errorMessage: eventData.error_message,
            rawWhopData: eventData,
          },
          update: {
            status: eventData.status,
            traceCode: eventData.trace_code,
            errorMessage: eventData.error_message,
            rawWhopData: eventData,
          },
        });

        // Find existing payout record (Record 1)
        const existingPayoutTxn = await (
          this.prisma as any
        ).balanceTransaction.findFirst({
          where: { sourceWhopId: whopWithdrawalId, eventType: 'payout' },
        });

        if (!existingPayoutTxn && !isFailure) {
          // Record 1: Withdrawal amount (principal)
          await (this.prisma as any).balanceTransaction.create({
            data: {
              businessId,
              amount: amountCents,
              currency,
              usdAmount,
              type: 'payout',
              eventType: 'payout',
              isCredit: false,
              sourceId: withdrawal.id,
              sourceWhopId: whopWithdrawalId,
              sourceType: 'PAYOUT',
              status: txnStatus,
              description: `Withdrawal to ${payerName}`,
            },
          });

          // Record 2: Fee (only for exclusive fee_type)
          if (feeType === 'exclusive' && feeAmountCents > 0n) {
            await (this.prisma as any).balanceTransaction.create({
              data: {
                businessId,
                amount: feeAmountCents,
                currency,
                usdAmount: usdFeeAmount,
                type: 'payout',
                eventType: 'payout_fees',
                isCredit: false,
                sourceId: withdrawal.id,
                sourceWhopId: whopWithdrawalId,
                sourceType: 'PAYOUT',
                status: txnStatus,
                description: `Withdrawal fee (exclusive)`,
              },
            });
          }

          // Record 3: Markup fee
          if (markupFeeCents > 0n) {
            await (this.prisma as any).balanceTransaction.create({
              data: {
                businessId,
                amount: markupFeeCents,
                currency,
                usdAmount: usdMarkupAmount,
                type: 'payout',
                eventType: 'payout_markup',
                isCredit: false,
                sourceId: withdrawal.id,
                sourceWhopId: whopWithdrawalId,
                sourceType: 'PAYOUT',
                status: txnStatus,
                description: `Withdrawal markup fee`,
              },
            });
          }

          console.log(
            `[Webhook Service] Recorded Withdrawal for ${whopWithdrawalId}: principal=${amountCents}, fee=${feeAmountCents}, markup=${markupFeeCents}`,
          );
        } else if (existingPayoutTxn) {
          // Update status of all related records if status changed
          await (this.prisma as any).balanceTransaction.updateMany({
            where: { sourceWhopId: whopWithdrawalId, type: 'payout' },
            data: {
              status:
                eventData.status === 'completed'
                  ? 'AVAILABLE'
                  : isFailure
                    ? 'FAILED'
                    : 'PENDING',
            },
          });
        }

        // Trigger Internal Notification Email Dispatcher for Payouts
        let payoutEventKey: string | null = null;
        if (eventType === 'withdrawal.created') {
          payoutEventKey = 'payouts.payout_initiated';
        } else if (eventType === 'withdrawal.updated') {
          if (eventData.status === 'completed') {
            payoutEventKey = 'payouts.payout_processed';
          } else if (isFailure) {
            payoutEventKey = 'payouts.payout_failed';
          } else if (eventData.status === 'in_progress') {
            payoutEventKey = 'payouts.payout_in_progress';
          } else if (eventData.status === 'on_hold') {
            payoutEventKey = 'payouts.payout_on_hold';
          }
        }

        if (payoutEventKey) {
          await this.notificationDispatcher.dispatch(businessId, payoutEventKey, {
            withdrawalId: withdrawal?.id || whopWithdrawalId,
            amount: Number(amountCents) / divisor,
            currency: currency,
            status: eventData.status,
            payerName: payerName,
            errorMessage: eventData.error_message || null,
          });
        }
      }

      // 2. Handle Verification Events
      if (
        businessId &&
        (eventType === 'verification.succeeded' ||
          eventType === 'payout_account.status_updated')
      ) {
        // If verification succeeded or payout status updated, it's a good time to check/update verified status
        // Whop's payout_account or verification payload might not have 'verified' directly for company
        // but we can assume if verification.succeeded is fired for this business, it's likely verified or moving towards it.
        // Better: Whop usually includes company object or we can just flag it.

        const isVerified =
          eventType === 'verification.succeeded' ||
          eventData.status === 'active';

        if (isVerified) {
          await this.prisma.business.update({
            where: { id: businessId },
            data: { verified: true, updatedAt: new Date() },
          });
          console.log(
            `[Webhook Service] Business ${businessId} marked as VERIFIED via ${eventType}`,
          );
        }
      }

      // 3. Handle Transfer Events — calculate and reward partner commission
      if (
        businessId &&
        (eventType === 'transfer.created' || eventType === 'transfer.succeeded')
      ) {
        const transferId = eventData.id;
        // Whop sends transfer amount/fee_amount as float dollar (same convention as withdrawal).
        // Must apply getCurrencyDivisor to convert to subunit cents before any arithmetic.
        const transferCurrency = eventData.currency?.toUpperCase() || 'USD';
        const transferDivisor = getCurrencyDivisor(transferCurrency);
        const totalAmountCents = eventData.amount ? Math.round(Number(eventData.amount) * transferDivisor) : 0;
        const feeAmountCents = eventData.fee_amount ? Math.round(Number(eventData.fee_amount) * transferDivisor) : 0;

        // Calculate and create partner commission if referred
        const biz = await this.prisma.business.findUnique({
          where: { id: businessId },
        });

        if (biz && biz.referredByBusinessId && feeAmountCents > 0) {
          const partnerRate = process.env.PLATFORM_PARTNER_COMMISSION_RATE
            ? parseFloat(process.env.PLATFORM_PARTNER_COMMISSION_RATE)
            : 0.30;
          const commissionAmountCents = Math.round(feeAmountCents * partnerRate);
          if (commissionAmountCents > 0) {
            const idempotencyKey = `partner_transfer_commission_${transferId}`;
            const existingCommission = await this.prisma.commissionLedger.findUnique({
              where: { idempotencyKey },
            });
            if (!existingCommission) {
              await this.prisma.commissionLedger.create({
                data: {
                  partnerBusinessId: biz.referredByBusinessId,
                  businessId: businessId,
                  whopOrderId: transferId,
                  grossAmount: BigInt(totalAmountCents),
                  applicationFee: BigInt(feeAmountCents),
                  commissionAmount: BigInt(commissionAmountCents),
                  status: 'PENDING',
                  sourceType: 'TRANSFER',
                  idempotencyKey,
                  availableAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days lock
                },
              });
              console.log(
                `[Webhook Service] Created TRANSFER commission for referrer business ${biz.referredByBusinessId}: grossAmount=${totalAmountCents}, feeAmount=${feeAmountCents}, commission=${commissionAmountCents}`,
              );
            }
          }
        }
      }
    } catch (err) {
      console.error(`[Webhook Service] Payout Error:`, err);
    }
  }

  private async getUsdAmount(amountCents: bigint, currency: string): Promise<bigint> {
    const fromUpper = currency.toUpperCase();
    if (fromUpper === 'USD') return amountCents;

    const rateRecord = await this.prisma.currencyRate.findUnique({
      where: {
        from_to: { from: fromUpper, to: 'USD' },
      },
    });
    if (rateRecord) {
      const divisor = getCurrencyDivisor(currency);
      const amountFloat = Number(amountCents) / divisor;
      const usdFloat = amountFloat * rateRecord.rate;
      return BigInt(Math.round(usdFloat * 100));
    }

    const inverseRecord = await this.prisma.currencyRate.findUnique({
      where: {
        from_to: { from: 'USD', to: fromUpper },
      },
    });
    if (inverseRecord && inverseRecord.rate > 0) {
      const divisor = getCurrencyDivisor(currency);
      const amountFloat = Number(amountCents) / divisor;
      const usdFloat = amountFloat / inverseRecord.rate;
      return BigInt(Math.round(usdFloat * 100));
    }

    const divisor = getCurrencyDivisor(currency);
    return BigInt(Math.round((Number(amountCents) * 100) / divisor));
  }
}
