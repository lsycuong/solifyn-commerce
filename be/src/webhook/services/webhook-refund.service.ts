import { Injectable } from '@nestjs/common';
import { GithubService } from '../../github/github.service';
import { PrismaService } from '../../prisma.service';
import { generateId } from '../../utils/crypto';
import { LicenseService } from '../../license/license.service';
import { NotificationDispatcherService } from '../../notification/notification-dispatcher.service';
import { Prisma } from '@prisma/client';
import { SvixService } from '../svix.service';
import { buildRefundWebhookPayload } from '../../payment/dto/webhook-payment.dto';
import { MailService } from '../../mail/mail.service';
import { getCurrencyDivisor } from '../../utils/currencies';

@Injectable()
export class WebhookRefundService {
  constructor(
    private prisma: PrismaService,
    private licenseService: LicenseService,
    private notificationDispatcher: NotificationDispatcherService,
    private svixService: SvixService,
    private mailService: MailService,
    private githubService: GithubService,
  ) { }

  async handleRefund(
    body: any,
    eventType: string,
    refundData: any,
    businessId: string,
    business: any,
  ) {
    try {
      const refundWhopId = refundData.id;
      const paymentWhopId = refundData.payment?.id;

      console.log(
        `[Webhook Service] Processing Refund: ${eventType} for ${refundWhopId} (Payment: ${paymentWhopId})`,
      );

      if (paymentWhopId) {
        await this.prisma.$transaction(async (tx) => {
          const payment = await tx.payment.findUnique({
            where: { whopId: paymentWhopId },
          });
          if (payment) {
            // Pessimistic lock on the payment row to serialize operations on this payment/license
            await tx.$queryRaw`SELECT id FROM payments WHERE id = ${payment.id} FOR UPDATE`;

            // Now fetch the refund row if it exists with FOR UPDATE
            const existingRefunds = await tx.$queryRawUnsafe<any[]>(
              `SELECT * FROM refunds WHERE "whopId" = $1 FOR UPDATE`,
              refundWhopId,
            );
            let existingRefund = existingRefunds[0] || null;
            let apiCreatedRefund: any = null;

            if (!existingRefund) {
              const syntheticRefunds = await tx.$queryRawUnsafe<any[]>(
                `SELECT * FROM refunds WHERE "paymentId" = $1 AND "whopId" LIKE 'ref_a_%' ORDER BY "createdAt" DESC LIMIT 1`,
                payment.id,
              );
              if (syntheticRefunds.length > 0) {
                apiCreatedRefund = syntheticRefunds[0];
                // Cập nhật whopId thành real ID từ Whop
                await tx.$executeRawUnsafe(
                  `UPDATE refunds SET "whopId" = $1, status = $2, provider = $3 WHERE id = $4`,
                  refundWhopId,
                  refundData.status || 'succeeded',
                  refundData.provider || 'whop',
                  apiCreatedRefund.id,
                );
                console.log(
                  `[Webhook Service] Linked API-created refund ${apiCreatedRefund.id} to real Whop refund ID ${refundWhopId}`,
                );
                existingRefund = {
                  ...apiCreatedRefund,
                  whopId: refundWhopId,
                  status: refundData.status || 'succeeded',
                  provider: refundData.provider || 'whop',
                };
              }
            }

            const existingRawData = typeof existingRefund?.rawWhopData === 'string'
              ? JSON.parse(existingRefund.rawWhopData)
              : existingRefund?.rawWhopData;

            if (existingRefund && existingRefund.status === 'succeeded' && existingRawData?.seatsRevoked !== false) {
              console.log(
                `[Webhook Service] Refund ${refundWhopId} already processed as succeeded. Skipping to prevent double-processing.`,
              );
              return;
            }

            // 1. Upsert Refund - Store raw amount from Whop converted to currency subunits
            const divisor = getCurrencyDivisor(refundData.currency);
            const refundAmtCents = refundData.amount ? Math.round(Number(refundData.amount) * divisor) : 0;

            const paymentOriginalTotal = Number(payment.amount || 0n);
            const refundProportion = paymentOriginalTotal > 0 ? (refundAmtCents / paymentOriginalTotal) : 1;

            const rawUsdTotal = refundData.usd_total || refundData.usd_amount || refundData.usd_amount_refunded;
            const refundUsdTotalCents = rawUsdTotal 
              ? Math.round(Number(rawUsdTotal) * 100)
              : (payment.usdTotal 
                  ? BigInt(Math.round(Number(payment.usdTotal) * refundProportion))
                  : null);

            const finalRefund = await tx.refund.upsert({
              where: { whopId: refundWhopId },
              update: {
                amount: BigInt(refundAmtCents),
                usdTotal: refundUsdTotalCents !== null ? BigInt(refundUsdTotalCents) : null,
                status: refundData.status,
                provider: refundData.provider,
                referenceValue: refundData.reference_value,
                reason: refundData.reason,
                providerCreatedAt: refundData.provider_created_at
                  ? new Date(refundData.provider_created_at)
                  : null,
                businessId: businessId,
                rawWhopData: {
                  ...(existingRawData || {}),
                  ...body,
                },
              },
              create: {
                id: apiCreatedRefund?.id || generateId('ref'),
                whopId: refundWhopId,
                amount: BigInt(refundAmtCents),
                currency: refundData.currency,
                usdTotal: refundUsdTotalCents !== null ? BigInt(refundUsdTotalCents) : null,
                status: refundData.status,
                provider: refundData.provider,
                paymentId: payment.id,
                referenceValue: refundData.reference_value,
                reason: refundData.reason,
                providerCreatedAt: refundData.provider_created_at
                  ? new Date(refundData.provider_created_at)
                  : null,
                businessId: businessId,
                rawWhopData: body,
              },
            });

            // 1.5 Create Balance Transaction for Refund
            if (
              eventType === 'refund.succeeded' ||
              (eventType === 'refund.created' &&
                refundData.status === 'succeeded')
            ) {
              const existingRefundTxn = await tx.balanceTransaction.findFirst({
                where: {
                  sourceId: finalRefund.id,
                  type: 'refund',
                  eventType: 'refund',
                },
              });

              if (!existingRefundTxn) {
                await tx.balanceTransaction.create({
                  data: {
                    businessId,
                    amount: BigInt(refundAmtCents),
                    currency: refundData.currency?.toUpperCase() || 'USD',
                    // Normalised USD equivalent for cross-currency balance aggregation
                    usdAmount: refundUsdTotalCents !== null
                      ? BigInt(typeof refundUsdTotalCents === 'bigint' ? refundUsdTotalCents : refundUsdTotalCents)
                      : refundData.currency?.toUpperCase() === 'USD' ? BigInt(refundAmtCents) : undefined,
                    type: 'refund',
                    eventType: 'refund',
                    isCredit: false,
                    sourceId: finalRefund.id,
                    sourceWhopId: refundWhopId,
                    sourceType: 'REFUND',
                    status: 'AVAILABLE',
                    description: `Refund for payment ${paymentWhopId}`,
                  },
                });
              }
            }

            // 2. Recalculate Totals
            const allRefunds = await tx.refund.findMany({
              where: { paymentId: payment.id },
            });

            const totalRefundedCents = allRefunds
              .filter((r: any) => r.status === 'succeeded')
              .reduce((acc: bigint, r: any) => acc + BigInt(r.amount || 0), 0n);

            // Use 'amount' (from payment.total) as the source of truth
            const paymentAmount = payment.amount ? BigInt(payment.amount) : 0n;
            const isFullRefund = paymentAmount > 0n && totalRefundedCents >= paymentAmount;
            const hasRefunds = allRefunds.length > 0;

            // 3. Update Payment
            const p = refundData.payment || {};
            await tx.payment.update({
              where: { id: payment.id },
              data: {
                refundedAmount: totalRefundedCents,
                refundedAt:
                  refundData.status === 'succeeded'
                    ? new Date()
                    : payment.refundedAt,
                // Tính status dựa trên tổng đã refund thực tế
                status: isFullRefund
                  ? 'refunded'
                  : hasRefunds
                    ? 'partially_refunded'
                    : payment.status,
                // Lock refundable khi đã full refund
                refundable: !isFullRefund,
                substatus: isFullRefund
                  ? 'refunded'
                  : hasRefunds
                    ? 'partially_refunded'
                    : payment.substatus,
                taxAmount:
                  p.tax_amount !== undefined
                    ? BigInt(Math.round(Number(p.tax_amount) * divisor))
                    : payment.taxAmount,
                taxRefundedAmount:
                  p.tax_refunded_amount !== undefined
                    ? BigInt(Math.round(Number(p.tax_refunded_amount) * divisor))
                    : payment.taxRefundedAmount,
                taxBehavior:
                  p.tax_behavior !== undefined
                    ? p.tax_behavior
                    : payment.taxBehavior,
                cardBrand: p.card_brand || payment.cardBrand,
                cardLast4: p.card_last4 || payment.cardLast4,
                paymentMethod: p.payment_method_type || payment.paymentMethod,
                billingReason: p.billing_reason || payment.billingReason,
                lastEventType: eventType,
                lastWebhookId: body.id,
                updatedAt: new Date(),
              },
            });

            // 4. Handle Affiliate/Partner Commissions and License Revocation
            if (
              eventType === 'refund.succeeded' ||
              (eventType === 'refund.created' &&
                refundData.status === 'succeeded')
            ) {
              // Get amount in base currency units (dollars/VND)
              const currentRefundAmount = refundData.amount ? Number(refundData.amount) : 0;

              // Send Successful Refund Email
              if (business?.notifyOnRefundSuccessful) {
                const customerEmail = payment.customerEmail || refundData.payment?.user?.email;
                if (customerEmail) {
                  this.mailService.sendRefundSuccessful(customerEmail, {
                    customerName: refundData.payment?.user?.name || 'Customer',
                    storeName: business.title || 'Our Store',
                    amount: currentRefundAmount.toFixed(divisor === 1 ? 0 : divisor === 1000 ? 3 : 2),
                    currency: refundData.currency || 'USD',
                    paymentId: paymentWhopId,
                  }).catch(err => console.error('Failed to queue refund successful email:', err));
                }
              }

              // Perform actual license/seat revocation
              const autoRevokeSeatsVal = existingRawData?.autoRevokeSeats === true;
              if (isFullRefund) {
                try {
                  await this.licenseService.revokeByPaymentId(paymentWhopId);
                } catch (err: any) {
                  console.error(
                    `[Webhook Service] Failed to revoke license for payment ${paymentWhopId} in webhook: ${err.message}`,
                  );
                }
                try {
                  await this.githubService.revokeByPaymentId(payment.id);
                } catch (err: any) {
                  console.error(
                    `[Webhook Service] Failed to revoke github access for payment ${payment.id} in webhook: ${err.message}`,
                  );
                }
              } else if (refundAmtCents > 0 && autoRevokeSeatsVal) {
                try {
                  await this.handlePartialRefundSeats(
                    payment.id,
                    paymentWhopId,
                    refundAmtCents,
                    businessId,
                    existingRawData?.revokeSeats,
                    tx,
                  );
                } catch (err: any) {
                  console.error(
                    `[Webhook Service] Failed to handle partial refund seats in webhook for payment ${paymentWhopId}: ${err.message}`,
                  );
                }
              }

              // Always update seatsRevoked to true upon processing to ensure webhook idempotency
              const updatedRawData = {
                ...(finalRefund.rawWhopData as Record<string, any> || {}),
                seatsRevoked: true,
              };
              await tx.refund.update({
                where: { id: finalRefund.id },
                data: {
                  rawWhopData: updatedRawData as any,
                },
              });

              // Handle Affiliate Ledger Partial/Full Refund (Negative Ledger Entry)
              const affLedger = await tx.affiliateLedger.findUnique({
                where: { whopOrderId: paymentWhopId }
              });

              if (affLedger && refundAmtCents > 0) {
                const rate = Number(affLedger.commissionRate) / 100;
                const deductedCommissionCents = Math.round(refundAmtCents * rate);

                // To prevent duplicate negative ledgers for the same refund event
                const existingNegativeAff = await tx.affiliateLedger.findUnique({
                  where: { whopOrderId: refundWhopId }
                });

                if (!existingNegativeAff) {
                  // Safeguard: Check total already deducted to prevent exceeding original commission
                  const negativeWhopOrderIds = [
                    ...allRefunds.map((r: any) => r.whopId),
                  ];

                  const existingNegatives = await tx.affiliateLedger.findMany({
                    where: {
                      whopOrderId: { in: negativeWhopOrderIds },
                      commissionAmount: { lt: 0n }
                    }
                  });

                  const totalAlreadyDeducted = existingNegatives.reduce(
                    (sum: bigint, l: any) => sum + (BigInt(l.commissionAmount) < 0n ? -BigInt(l.commissionAmount) : BigInt(l.commissionAmount)),
                    0n
                  );

                  const originalComm = BigInt(affLedger.commissionAmount);
                  const remainingComm = originalComm - totalAlreadyDeducted;

                  if (remainingComm > 0n) {
                    const finalDeducted = remainingComm < BigInt(deductedCommissionCents) ? remainingComm : BigInt(deductedCommissionCents);
                    const calculatedStatus = (affLedger.status === 'AVAILABLE' || affLedger.availableAt <= new Date()) ? 'AVAILABLE' : 'PENDING';

                    await tx.affiliateLedger.create({
                      data: {
                        businessId: affLedger.businessId,
                        affiliateBusinessId: affLedger.affiliateBusinessId,
                        whopOrderId: refundWhopId, // Store the refund ID to keep it unique
                        grossAmount: -BigInt(refundAmtCents),
                        netAmount: -BigInt(refundAmtCents),
                        commissionAmount: -finalDeducted,
                        calculationMode: affLedger.calculationMode,
                        commissionRate: affLedger.commissionRate,
                        status: calculatedStatus,
                        availableAt: affLedger.availableAt,
                        currency: refundData.currency || affLedger.currency || 'USD',
                      }
                    });
                  }
                }
              }

              // Handle Partner Commission (Negative Ledger Entry)
              const partnerLedger = await tx.commissionLedger.findUnique({
                where: { whopOrderId: paymentWhopId }
              });

              if (partnerLedger && refundAmtCents > 0) {
                const existingNegativePartner = await tx.commissionLedger.findUnique({
                  where: { whopOrderId: refundWhopId }
                });

                if (!existingNegativePartner) {
                  // Approximate proportional fee based on refund vs total amount.
                  const paymentOriginalTotal = Number(payment.amount || 0n);
                  const refundProportion = paymentOriginalTotal > 0 ? (refundAmtCents / paymentOriginalTotal) : 1;

                  const proRataAppFee = Math.round(Number(partnerLedger.applicationFee) * refundProportion);
                  const proRataCommission = Math.round(Number(partnerLedger.commissionAmount) * refundProportion);

                  // Safeguard: Check total already deducted to prevent exceeding original partner commission
                  const negativeWhopOrderIds = [
                    ...allRefunds.map((r: any) => r.whopId),
                  ];

                  const existingNegatives = await tx.commissionLedger.findMany({
                    where: {
                      whopOrderId: { in: negativeWhopOrderIds },
                      commissionAmount: { lt: 0n }
                    }
                  });

                  const totalAlreadyDeducted = existingNegatives.reduce(
                    (sum: bigint, l: any) => sum + (BigInt(l.commissionAmount) < 0n ? -BigInt(l.commissionAmount) : BigInt(l.commissionAmount)),
                    0n
                  );

                  const originalComm = BigInt(partnerLedger.commissionAmount);
                  const remainingComm = originalComm - totalAlreadyDeducted;

                  if (remainingComm > 0n) {
                    const finalCommissionDeducted = remainingComm < BigInt(proRataCommission) ? remainingComm : BigInt(proRataCommission);
                    const calculatedStatus = (partnerLedger.status === 'AVAILABLE' || partnerLedger.availableAt <= new Date()) ? 'AVAILABLE' : 'PENDING';

                    await tx.commissionLedger.create({
                      data: {
                        partnerBusinessId: partnerLedger.partnerBusinessId,
                        businessId: partnerLedger.businessId,
                        whopOrderId: refundWhopId,
                        grossAmount: -BigInt(refundAmtCents),
                        applicationFee: -BigInt(proRataAppFee),
                        commissionAmount: -finalCommissionDeducted,
                        status: calculatedStatus as any,
                        sourceType: partnerLedger.sourceType,
                        idempotencyKey: `refund_${refundWhopId}_partner_comm`,
                        availableAt: partnerLedger.availableAt,
                        currency: refundData.currency || partnerLedger.currency || 'USD',
                      }
                    });
                  }
                }
              }
            }

            // 5. Trigger Internal Notification Email Dispatcher for Refunds
            if (refundData.status === 'succeeded' || refundData.status === 'failed') {
              const eventKey = refundData.status === 'succeeded'
                ? 'refunds.refund_completed'
                : 'refunds.refund_failed';

              await this.notificationDispatcher.dispatch(businessId, eventKey, {
                refundId: finalRefund?.id || refundWhopId,
                paymentId: payment?.id,
                amount: finalRefund ? Number(finalRefund.amount) : refundAmtCents,
                currency: refundData.currency?.toUpperCase() || 'USD',
                status: refundData.status,
                reason: refundData.reason || 'Requested by customer',
              });
            }

            // 6. Forward refund event to merchant via Svix
            if (finalRefund) {
              let svixEventType = 'refund.created';
              if (finalRefund.status === 'succeeded') {
                svixEventType = 'refund.succeeded';
              } else if (finalRefund.status === 'failed') {
                svixEventType = 'refund.failed';
              }

              const webhookPayload = buildRefundWebhookPayload(finalRefund);

              await this.svixService
                .sendMessage(businessId, svixEventType, webhookPayload)
                .catch((svixErr) => {
                  console.error(
                    `[Webhook Service] Failed to send refund webhook via Svix:`,
                    svixErr.message,
                  );
                });
            }
          }
        });
      }
    } catch (err) {
      console.error(`[Webhook Service] Refund Error:`, err);
    }
  }

  async handlePartialRefundSeats(
    paymentId: string,
    paymentWhopId: string,
    refundAmount: number,
    businessId: string,
    revokeSeats?: { productId: string; quantity: number }[],
    txClient?: Prisma.TransactionClient,
  ) {
    try {
      const prisma = txClient || this.prisma;
      // 1. Get Payment along with Checkout config
      const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: { checkout: true },
      });

      if (!payment?.checkout?.customFields) return;

      const customFields = (typeof payment.checkout.customFields === 'string'
        ? JSON.parse(payment.checkout.customFields)
        : payment.checkout.customFields) as Record<string, any> | null;

      const selectedAddons = customFields?.selectedAddons as any[];
      if (!selectedAddons || !Array.isArray(selectedAddons) || selectedAddons.length === 0) return;

      // 2. Fetch the parent product associated with this payment to read addon configurations
      const product = await prisma.product.findFirst({
        where: {
          businessId,
          OR: [{ id: payment.whopProductId || '' }, { whopId: payment.whopProductId || '' }],
        },
      });

      if (!product) return;

      const addonsFromDb = await prisma.productAddon.findMany({
        where: { parentProductId: product.id },
        include: { addonProduct: true },
      });
      const addonsConfigs = addonsFromDb.map((a: any) => ({
        productId: a.addonProduct.whopId || a.addonProduct.id,
        priceOverride: a.priceOverride !== null ? Number(a.priceOverride) : null,
        minQuantity: a.minQuantity,
        maxQuantity: a.maxQuantity,
        isSeatAddon: a.isSeatAddon,
      }));
      if (!addonsConfigs || !Array.isArray(addonsConfigs)) return;

      // Find seat-based addons in the list of selected addons
      let seatAddonsUpdated = false;
      let totalSeatsToDeduct = 0;

      for (const selected of selectedAddons) {
        const config = addonsConfigs.find((a) => a.productId === selected.productId);
        if (config) {
          let seatsToDeduct = 0;

          // Check if there is an explicit request for manual seat revoking
          const manualRevoke = revokeSeats?.find(
            (r) => r.productId === selected.productId || (config.productId && r.productId === config.productId),
          );

          if (manualRevoke) {
            const currentQty = Number(selected.quantity || 0);
            seatsToDeduct = Math.min(Number(manualRevoke.quantity || 0), currentQty);
          } else {
            // Fallback: Pro-rata auto seat deduction (only if it's configured as a seat addon)
            if (config.isSeatAddon) {
              let seatPrice = Number(config.priceOverride ?? 0);
              if (seatPrice <= 0) {
                // Find the addon product from DB
                const addonProduct = await prisma.product.findFirst({
                  where: {
                    businessId,
                    OR: [{ id: selected.productId }, { whopId: selected.productId }],
                  },
                });
                if (addonProduct) {
                  seatPrice = Number(addonProduct.price);
                }
              }

              if (!isNaN(seatPrice) && seatPrice > 0) {
                const deductibleSeats = Math.floor(refundAmount / seatPrice);
                if (deductibleSeats > 0) {
                  const currentQty = Number(selected.quantity || 0);
                  seatsToDeduct = Math.min(deductibleSeats, currentQty);
                }
              }
            }
          }

          if (seatsToDeduct > 0) {
            // Initialize original quantity and track refunded quantity
            if (selected.originalQuantity === undefined) {
              selected.originalQuantity = Number(selected.quantity || 0);
            }
            selected.refundedQuantity = (selected.refundedQuantity || 0) + seatsToDeduct;
            selected.quantity = Math.max(0, Number(selected.quantity || 0) - seatsToDeduct);

            if (config.isSeatAddon) {
              totalSeatsToDeduct += seatsToDeduct;
            }
            seatAddonsUpdated = true;
          }
        }
      }

      if (seatAddonsUpdated) {
        // Save the updated customFields back to Checkout
        await prisma.checkout.update({
          where: { id: payment.checkout.id },
          data: {
            customFields: customFields as any,
          },
        });

        // Find associated active license key to update its activation limits
        const license = await prisma.license.findFirst({
          where: {
            productId: product.id,
            paymentId: paymentWhopId,
            status: 'SOLD',
          },
        });

        if (license && license.activationLimit !== null) {
          const newLimit = Math.max(0, license.activationLimit - totalSeatsToDeduct);
          await prisma.license.update({
            where: { id: license.id },
            data: {
              activationLimit: newLimit,
            },
          });
          console.log(
            `[Webhook Service] Reduced activation limit of license ${license.key} by ${totalSeatsToDeduct} seats (New limit: ${newLimit}) due to partial refund.`,
          );

          // LIFO auto-deactivation if active instances exceed the new limit
          const activeInstancesCount = await prisma.licenseInstance.count({
            where: { licenseId: license.id },
          });

          if (activeInstancesCount > newLimit) {
            const excessCount = activeInstancesCount - newLimit;
            const instancesToDeactivate = await prisma.licenseInstance.findMany({
              where: { licenseId: license.id },
              orderBy: { activatedAt: 'desc' },
              take: excessCount,
              select: { id: true },
            });
            const instanceIds = instancesToDeactivate.map((inst) => inst.id);
            await prisma.licenseInstance.deleteMany({
              where: { id: { in: instanceIds } },
            });

            // Sync cache count
            await prisma.license.update({
              where: { id: license.id },
              data: {
                instancesCount: newLimit,
              },
            });
            console.log(
              `[Webhook Service] Auto-deactivated ${excessCount} active devices via LIFO policy to match the new limit of ${newLimit}.`,
            );
          }
        }
      }
    } catch (err: any) {
      console.error('[Webhook Service] Error handling partial refund seats:', err.message);
    }
  }
}
