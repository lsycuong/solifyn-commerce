import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { generateId } from '../../utils/crypto';
import { LicenseService } from '../../license/license.service';
import { NotificationDispatcherService } from '../../notification/notification-dispatcher.service';
import { getCurrencyDivisor } from '../../utils/currencies';
import { Prisma } from '@prisma/client';
import { SvixService } from '../svix.service';
import { buildDisputeWebhookPayload } from '../../payment/dto/webhook-payment.dto';

@Injectable()
export class WebhookDisputeService {
  constructor(
    private prisma: PrismaService,
    private licenseService: LicenseService,
    private notificationDispatcher: NotificationDispatcherService,
    private svixService: SvixService,
  ) { }

  async handleDispute(
    body: any,
    eventType: string,
    eventData: any,
    businessId: string,
    business: any,
  ) {
    try {
      let paymentWhopId: string;
      let disputeWhopId: string;
      let disputeFields: any = {};

      if (eventType === 'dispute_alert.created') {
        const alertData = eventData;
        const innerDispute = alertData.dispute;
        paymentWhopId = alertData.payment?.id;
        disputeWhopId = innerDispute?.id;
        const disputeCurrency = innerDispute?.currency || 'USD';
        const disputeDivisor = getCurrencyDivisor(disputeCurrency);
        disputeFields = {
          amount: innerDispute?.amount ? BigInt(Math.round(Number(innerDispute.amount) * disputeDivisor)) : 0n,
          currency: innerDispute?.currency,
          status: innerDispute?.status,
          reason: innerDispute?.reason,
          editable: false,
          needsResponseBy: null,
        };
      } else {
        const disputeData = eventData;
        paymentWhopId = disputeData.payment?.id;
        disputeWhopId = disputeData.id;
        const disputeCurrency = disputeData.currency || 'USD';
        const disputeDivisor = getCurrencyDivisor(disputeCurrency);
        disputeFields = {
          amount: disputeData.amount ? BigInt(Math.round(Number(disputeData.amount) * disputeDivisor)) : 0n,
          currency: disputeData.currency,
          status: disputeData.status,
          reason: disputeData.reason,
          editable: !!disputeData.editable,
          needsResponseBy: disputeData.needs_response_by
            ? new Date(disputeData.needs_response_by)
            : null,
        };
      }

      console.log(
        `[Webhook Service] Processing ${eventType} for Dispute: ${disputeWhopId} (Payment: ${paymentWhopId})`,
      );

      if (paymentWhopId && disputeWhopId) {
        const payment = await this.prisma.payment.findUnique({
          where: { whopId: paymentWhopId },
        });
        if (payment) {
          // Compute usdTotal for dispute proportionally.
          // proportion = disputeAmount / originalPaymentAmount (as float dollar ratio).
          const divisor = getCurrencyDivisor(disputeFields.currency || 'USD');
          const dispAmtFloat = Number(disputeFields.amount) / divisor;
          const paymentAmtFloat = Number(payment.amount || 0n) / getCurrencyDivisor(payment.currency || 'USD');
          const proportion = paymentAmtFloat > 0 ? (dispAmtFloat / paymentAmtFloat) : 1;

          // Whop sends usd_total / usd_amount as float dollar (e.g. 25.00 = $25.00).
          // payment.usdTotal is BigInt subunit cents stored in DB (I-1 / I-3).
          // Both paths must resolve to: BigInt cents | null  (never plain number).
          const rawUsdTotal = eventData.usd_total || eventData.usd_amount || (eventType === 'dispute_alert.created' ? eventData.dispute?.usd_amount : null);
          const disputeUsdTotalCents: bigint | null = rawUsdTotal
            // rawUsdTotal is float dollar from Whop → multiply by 100 to get USD cents BigInt
            ? BigInt(Math.round(Number(rawUsdTotal) * 100))
            : (payment.usdTotal !== null && payment.usdTotal !== undefined
                // payment.usdTotal is already BigInt cents → scale proportionally, keep as BigInt
                ? BigInt(Math.round(Number(payment.usdTotal) * proportion))
                : null);

          // 1. Upsert Dispute
          const finalDispute = await this.prisma.dispute.upsert({
            where: { whopId: disputeWhopId },
            update: {
              status: disputeFields.status,
              reason: disputeFields.reason,
              editable: disputeFields.editable,
              usdTotal: disputeUsdTotalCents,
              visaRdr: !!eventData.visa_rdr,
              billingAddress: eventData.billing_address || null,
              customerName: eventData.customer_name || null,
              customerEmail: eventData.customer_email_address || null,
              notes: eventData.notes || null,
              productDescription: eventData.product_description || null,
              serviceDate: eventData.service_date || null,
              accessActivityLog: eventData.access_activity_log || null,
              evidence: {
                cancellation_policy: eventData.cancellation_policy_attachment,
                customer_communication:
                  eventData.customer_communication_attachment,
                refund_policy: eventData.refund_policy_attachment,
                uncategorized: eventData.uncategorized_attachment,
              },
              businessId: businessId,
              rawWhopData: body,
            },
            create: {
              id: generateId('dsp'),
              whopId: disputeWhopId,
              amount: disputeFields.amount,
              currency: disputeFields.currency,
              usdTotal: disputeUsdTotalCents,
              status: disputeFields.status,
              reason: disputeFields.reason,
              editable: disputeFields.editable,
              needsResponseBy: disputeFields.needsResponseBy,
              visaRdr: !!eventData.visa_rdr,
              billingAddress: eventData.billing_address || null,
              customerName: eventData.customer_name || null,
              customerEmail: eventData.customer_email_address || null,
              notes: eventData.notes || null,
              productDescription: eventData.product_description || null,
              serviceDate: eventData.service_date || null,
              accessActivityLog: eventData.access_activity_log || null,
              evidence: {
                cancellation_policy: eventData.cancellation_policy_attachment,
                customer_communication:
                  eventData.customer_communication_attachment,
                refund_policy: eventData.refund_policy_attachment,
                uncategorized: eventData.uncategorized_attachment,
              },
              paymentId: payment.id,
              businessId: businessId,
              rawWhopData: body,
            },
          });

          // 2. Map Status & Substatus
          let finalStatus = 'DISPUTED';
          let disputeSubstatus = payment.substatus;
          const ds = disputeFields.status;

          // Mapping trạng thái chi tiết dựa trên Whop substatus enum
          if (ds === 'warning_needs_response')
            disputeSubstatus = 'dispute_warning_needs_response';
          else if (ds === 'warning_under_review')
            disputeSubstatus = 'dispute_warning_under_review';
          else if (ds === 'warning_closed')
            disputeSubstatus = 'dispute_warning_closed';
          else if (ds === 'needs_response')
            disputeSubstatus = 'dispute_needs_response';
          else if (ds === 'under_review')
            disputeSubstatus = 'dispute_under_review';
          else if (ds === 'closed') disputeSubstatus = 'dispute_closed';
          else if (ds === 'won') {
            disputeSubstatus = 'dispute_won';
            finalStatus = 'succeeded';
          } else if (ds === 'lost') {
            disputeSubstatus = 'dispute_lost';
            finalStatus = 'refunded';
          }

          // Visa RDR: Tự động xử lý (Refund ngay lập tức)
          const isVisaRdr = !!eventData.visa_rdr;
          if (isVisaRdr && ds !== 'won') {
            finalStatus = 'REFUNDED';
            disputeSubstatus = 'dispute_closed';
          }

          // 3.5 Tạo giao dịch số dư (Balance Transactions) cho Khiếu nại
          // Keep as bigint for DB column integrity and prevent potential precision loss (H-1)
          const disputeAmtCentsBig = disputeFields.amount || 0n;
          const disputeAmtCents = Number(disputeAmtCentsBig); // Safely convert to number only when needed (ratios / floating calculations)
          const currency = disputeFields.currency?.toUpperCase() || 'USD';

          if (disputeAmtCentsBig > 0n && eventType !== 'dispute_alert.created') {
            const isCreated = eventType === 'dispute.created';

            // A. Trừ số tiền khiếu nại (Deduction)
            // Trừ khi vừa tạo (isCreated), hoặc khi bị xử thua (lost), hoặc Visa RDR
            const isVisaRdrLoss = isVisaRdr && ds !== 'won';
            const shouldDeductAmount =
              isCreated || ds === 'lost' || isVisaRdrLoss;

            // [M-5] Wrap deduction + fee creation in a single DB transaction to prevent
            // race conditions when duplicate webhook events are delivered simultaneously.
            // Without this, two concurrent events can both pass the findFirst() guard
            // before either create() completes, resulting in double deductions.
            await this.prisma.$transaction(async (tx) => {
              if (shouldDeductAmount) {
                const existingDeduction = await tx.balanceTransaction.findFirst({
                  where: {
                    sourceId: finalDispute.id,
                    eventType: 'dispute_deduction',
                  },
                });
                if (!existingDeduction) {
                  await tx.balanceTransaction.create({
                    data: {
                      businessId,
                      amount: disputeAmtCentsBig,
                      currency,
                      // Normalised USD equivalent for cross-currency balance aggregation.
                      // disputeUsdTotalCents is bigint cents | null (typed, never plain number).
                      usdAmount: disputeUsdTotalCents !== null
                        ? disputeUsdTotalCents
                        : currency === 'USD' ? disputeAmtCentsBig : undefined,
                      type: 'dispute',
                      eventType: 'dispute_deduction',
                      isCredit: false,
                      sourceId: finalDispute.id,
                      sourceWhopId: disputeWhopId,
                      sourceType: 'DISPUTE',
                      status: 'AVAILABLE',
                      description: `Dispute deduction: ${disputeFields.reason || 'chargeback'}`,
                    },
                  });
                }
              }

              // B. Trừ phí xử lý khiếu nại ($15 = 1500 cents)
              // Chỉ trừ phí khi nhận được sự kiện khiếu nại chính thức (created)
              if (isCreated) {
                const existingFee = await tx.balanceTransaction.findFirst({
                  where: { sourceId: finalDispute.id, eventType: 'dispute_fees' },
                });
                if (!existingFee) {
                  await tx.balanceTransaction.create({
                    data: {
                      businessId,
                      amount: 1500n, // Phí khiếu nại cố định $15 = 1500 cents
                      currency: 'USD',
                      usdAmount: 1500n, // Fee is always USD
                      type: 'dispute',
                      eventType: 'dispute_fees',
                      isCredit: false,
                      sourceId: finalDispute.id,
                      sourceWhopId: disputeWhopId,
                      sourceType: 'DISPUTE',
                      status: 'AVAILABLE',
                      description: 'Dispute processing fee',
                    },
                  });
                }
              }
            });

            // C. Hoàn lại tiền nếu Thắng khiếu nại (Reversal)
            if (eventType === 'dispute.updated' && ds === 'won') {
              await this.prisma.$transaction(async (tx) => {
                const existingReversal = await tx.balanceTransaction.findFirst({
                  where: {
                    sourceId: finalDispute.id,
                    eventType: 'dispute_reversal',
                  },
                });
                if (!existingReversal) {
                  // Kiểm tra xem đã có giao dịch trừ tiền trước đó chưa để hoàn lại
                  const priorDeduction = await tx.balanceTransaction.findFirst({
                    where: {
                      sourceId: finalDispute.id,
                      eventType: 'dispute_deduction',
                    },
                  });

                  if (priorDeduction) {
                    await tx.balanceTransaction.create({
                      data: {
                        businessId,
                        amount: disputeAmtCentsBig,
                        currency,
                        // Restore the same USD amount that was deducted
                        usdAmount: priorDeduction.usdAmount ?? undefined,
                        type: 'dispute',
                        eventType: 'dispute_reversal',
                        isCredit: true,
                        sourceId: finalDispute.id,
                        sourceWhopId: disputeWhopId,
                        sourceType: 'DISPUTE',
                        status: 'AVAILABLE',
                        description: `Dispute reversal (Won): ${disputeFields.reason || 'chargeback'}`,
                      },
                    });
                  }
                }
              });
            }
          }

          // 3. Update Payment
          const p = eventData.payment || {};
          await this.prisma.payment.update({
            where: { id: payment.id },
            data: {
              status: finalStatus,
              substatus: disputeSubstatus,
              cardBrand: p.card_brand || payment.cardBrand,
              cardLast4: p.card_last4 || payment.cardLast4,
              paymentMethod: p.payment_method_type || payment.paymentMethod,
              disputeAlertedAt: p.dispute_alerted_at
                ? new Date(p.dispute_alerted_at)
                : eventType === 'dispute_alert.created'
                  ? new Date()
                  : payment.disputeAlertedAt,
              lastEventType: eventType,
              lastWebhookId: body.id,
              updatedAt: new Date(),
            },
          });



          // Handle Affiliate and Partner Commissions Dispute Deduction & Reversal Flow
          if (disputeAmtCents > 0) {
            const isVisaRdrLoss = isVisaRdr && ds !== 'won';
            const shouldDeductAmount =
              eventType === 'dispute.created' ||
              eventType === 'dispute_alert.created' ||
              ds === 'lost' ||
              isVisaRdrLoss;

            if (shouldDeductAmount) {
              const allRefunds = await this.prisma.refund.findMany({
                where: { paymentId: payment.id },
                select: { whopId: true }
              });
              const allDisputes = await this.prisma.dispute.findMany({
                where: { paymentId: payment.id },
                select: { whopId: true }
              });
              const negativeWhopOrderIds = [
                ...allRefunds.map((r: any) => r.whopId),
                ...allDisputes.map((d: any) => d.whopId)
              ];

              // A. Affiliate Dispute Deduction
              const affLedger = await this.prisma.affiliateLedger.findUnique({
                where: { whopOrderId: paymentWhopId }
              });

              if (affLedger) {
                const existingNegativeAff = await this.prisma.affiliateLedger.findFirst({
                  where: { whopOrderId: disputeWhopId, commissionAmount: { lt: 0n } }
                });

                if (!existingNegativeAff) {
                  const rate = Number(affLedger.commissionRate) / 100;
                  const deductedCommissionCents = Math.round(disputeAmtCents * rate);

                  const existingNegatives = await this.prisma.affiliateLedger.findMany({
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

                    await this.prisma.affiliateLedger.create({
                      data: {
                        businessId: affLedger.businessId,
                        affiliateBusinessId: affLedger.affiliateBusinessId,
                        whopOrderId: disputeWhopId,
                        grossAmount: -disputeAmtCentsBig,
                        netAmount: -disputeAmtCentsBig,
                        commissionAmount: -finalDeducted,
                        calculationMode: affLedger.calculationMode,
                        commissionRate: affLedger.commissionRate,
                        status: calculatedStatus,
                        availableAt: affLedger.availableAt,
                      }
                    });
                  }
                }
              }

              // B. Partner Dispute Deduction
              const partnerLedger = await this.prisma.commissionLedger.findUnique({
                where: { whopOrderId: paymentWhopId }
              });

              if (partnerLedger) {
                const existingNegativePartner = await this.prisma.commissionLedger.findFirst({
                  where: { whopOrderId: disputeWhopId, commissionAmount: { lt: 0n } }
                });

                if (!existingNegativePartner) {
                  const paymentOriginalTotal = Number(payment.amount || 0n);
                  const disputeProportion = paymentOriginalTotal > 0 ? (disputeAmtCents / paymentOriginalTotal) : 1;

                  const proRataAppFee = Math.round(Number(partnerLedger.applicationFee) * disputeProportion);
                  const proRataCommission = Math.round(Number(partnerLedger.commissionAmount) * disputeProportion);

                  const existingNegatives = await this.prisma.commissionLedger.findMany({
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

                    await this.prisma.commissionLedger.create({
                      data: {
                        partnerBusinessId: partnerLedger.partnerBusinessId,
                        businessId: partnerLedger.businessId,
                        whopOrderId: disputeWhopId,
                        grossAmount: -disputeAmtCentsBig,
                        applicationFee: -BigInt(proRataAppFee),
                        commissionAmount: -finalCommissionDeducted,
                        status: calculatedStatus as any,
                        sourceType: partnerLedger.sourceType,
                        idempotencyKey: `dispute_${disputeWhopId}_partner_comm`,
                        availableAt: partnerLedger.availableAt,
                      }
                    });
                  }
                }
              }
            }

            // C. Dispute Won Reversal Flow (Re-crediting previously deducted commissions)
            if (eventType === 'dispute.updated' && ds === 'won') {
              // Re-credit Affiliate Commission
              const priorAffDeduction = await this.prisma.affiliateLedger.findFirst({
                where: { whopOrderId: disputeWhopId, commissionAmount: { lt: 0n } }
              });
              if (priorAffDeduction) {
                const existingReversalAff = await this.prisma.affiliateLedger.findUnique({
                  where: { whopOrderId: `${disputeWhopId}_reversal` }
                });
                if (!existingReversalAff) {
                  await this.prisma.affiliateLedger.create({
                    data: {
                      businessId: priorAffDeduction.businessId,
                      affiliateBusinessId: priorAffDeduction.affiliateBusinessId,
                      whopOrderId: `${disputeWhopId}_reversal`,
                      grossAmount: priorAffDeduction.grossAmount < 0n ? -priorAffDeduction.grossAmount : priorAffDeduction.grossAmount,
                      netAmount: priorAffDeduction.netAmount < 0n ? -priorAffDeduction.netAmount : priorAffDeduction.netAmount,
                      commissionAmount: priorAffDeduction.commissionAmount < 0n ? -priorAffDeduction.commissionAmount : priorAffDeduction.commissionAmount,
                      calculationMode: priorAffDeduction.calculationMode,
                      commissionRate: priorAffDeduction.commissionRate,
                      status: priorAffDeduction.status,
                      availableAt: priorAffDeduction.availableAt,
                    }
                  });
                }
              }

              // Re-credit Partner Commission
              const priorPartnerDeduction = await this.prisma.commissionLedger.findFirst({
                where: { whopOrderId: disputeWhopId, commissionAmount: { lt: 0n } }
              });
              if (priorPartnerDeduction) {
                const existingReversalPartner = await this.prisma.commissionLedger.findUnique({
                  where: { whopOrderId: `${disputeWhopId}_reversal` }
                });
                if (!existingReversalPartner) {
                  await this.prisma.commissionLedger.create({
                    data: {
                      partnerBusinessId: priorPartnerDeduction.partnerBusinessId,
                      businessId: priorPartnerDeduction.businessId,
                      whopOrderId: `${disputeWhopId}_reversal`,
                      grossAmount: priorPartnerDeduction.grossAmount < 0n ? -priorPartnerDeduction.grossAmount : priorPartnerDeduction.grossAmount,
                      applicationFee: priorPartnerDeduction.applicationFee < 0n ? -priorPartnerDeduction.applicationFee : priorPartnerDeduction.applicationFee,
                      commissionAmount: priorPartnerDeduction.commissionAmount < 0n ? -priorPartnerDeduction.commissionAmount : priorPartnerDeduction.commissionAmount,
                      status: priorPartnerDeduction.status as any,
                      sourceType: priorPartnerDeduction.sourceType,
                      idempotencyKey: `dispute_${disputeWhopId}_reversal_partner_comm`,
                      availableAt: priorPartnerDeduction.availableAt,
                    }
                  });
                }
              }
            }
          }

          // 5. Trigger Internal Notification Email Dispatcher for Disputes
          let disputeEventKey: string | null = null;
          if (eventType === 'dispute.created' || eventType === 'dispute_alert.created') {
            disputeEventKey = 'disputes.dispute_created';
          } else if (eventType === 'dispute.updated') {
            if (disputeFields.status === 'won') {
              disputeEventKey = 'disputes.dispute_won';
            } else if (disputeFields.status === 'lost') {
              disputeEventKey = 'disputes.dispute_lost';
            } else {
              disputeEventKey = 'disputes.dispute_challenged';
            }
          }

          if (disputeEventKey) {
            await this.notificationDispatcher.dispatch(businessId, disputeEventKey, {
              disputeId: finalDispute?.id || disputeWhopId,
              paymentId: payment?.id,
              amount: disputeFields.amount ? Number(disputeFields.amount) : 0,
              currency: disputeFields.currency?.toUpperCase() || 'USD',
              status: disputeFields.status,
              reason: disputeFields.reason || 'Chargeback',
              customerEmail: eventData.customer_email_address || null,
            });
          }

          // 6. Forward dispute event to merchant via Svix
          if (finalDispute) {
            let svixEventType = 'dispute.created';
            if (eventType === 'dispute.updated') {
              if (disputeFields.status === 'won') {
                svixEventType = 'dispute.won';
              } else if (disputeFields.status === 'lost') {
                svixEventType = 'dispute.lost';
              } else {
                svixEventType = 'dispute.updated';
              }
            }

            const webhookPayload = buildDisputeWebhookPayload(finalDispute);

            await this.svixService
              .sendMessage(businessId, svixEventType, webhookPayload)
              .catch((svixErr) => {
                console.error(
                  `[Webhook Service] Failed to send dispute webhook via Svix:`,
                  svixErr.message,
                );
              });
          }
        }
      }
    } catch (err) {
      console.error(`[Webhook Service] Dispute Error:`, err);
    }
  }
}
