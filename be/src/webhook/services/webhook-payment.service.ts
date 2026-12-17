import { Injectable, Inject, forwardRef } from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../../prisma.service';
import { MailService } from '../../mail/mail.service';
import { generateId } from '../../utils/crypto';
import { LicenseService } from '../../license/license.service';
import { WhopUsageBillingService } from '../../whop/services/whop-usage-billing.service';
import { NotificationDispatcherService } from '../../notification/notification-dispatcher.service';
import { RecoveryService } from '../../recovery/recovery.service';
import { Prisma } from '@prisma/client';
import { WhopService } from '../../whop/whop.service';
import { SvixService } from '../svix.service';
import { PLATFORM_PLANS, PLATFORM_PRODUCT_IDS } from '../../billing/plans.config';
import { buildPaymentWebhookPayload, buildPaymentSucceededWebhookPayload } from '../../payment/dto/webhook-payment.dto';
import { CheckoutService } from '../../checkout/checkout.service';
import { getCurrencyDivisor } from '../../utils/currencies';
import { DiscordService } from '../../discord/discord.service';


@Injectable()
export class WebhookPaymentService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
    private licenseService: LicenseService,
    @Inject(forwardRef(() => WhopUsageBillingService))
    private whopUsageBillingService: WhopUsageBillingService,
    private notificationDispatcher: NotificationDispatcherService,
    private recoveryService: RecoveryService,
    private whopService: WhopService,
    private svixService: SvixService,
    @Inject(forwardRef(() => CheckoutService))
    private checkoutService: CheckoutService,
    @Inject(forwardRef(() => DiscordService))
    private readonly discordService: DiscordService,
  ) { }

  async handlePayment(
    body: any,
    eventType: string,
    paymentData: any,
    businessId: string,
    business: any,
  ) {
    if (eventType === 'setup_intent.succeeded') {
      return this.handleSetupIntentSucceeded(body, paymentData, businessId, business);
    }

    try {
      const whopId = paymentData.id;
      const checkoutConfigId = paymentData.checkout_configuration_id || paymentData.membership?.checkout_configuration_id;
      const whopProductId = paymentData.product?.id;

      console.log(
        `[Webhook Service] Processing Payment: ${eventType} for ${whopId}`,
      );

      // 1. Fulfillment Logic
      let filesSnapshot = [];
      let assignedLicenseKey: string | null = null;
      let assignedLicenseId: string | null = null;

      let matchedCheckout: any = null;
      if (checkoutConfigId) {
        matchedCheckout = await this.prisma.checkout.findUnique({
          where: { whopSessionId: checkoutConfigId },
        });
      }

      // Fallback: If this is a recurring subscription renewal/payment, checkoutConfigId might be absent or not matched.
      // In that case, look up the oldest payment of the same membership that has a checkout link to resolve addons/seats.
      if (!matchedCheckout && paymentData.membership?.id) {
        const firstPayment = await this.prisma.payment.findFirst({
          where: {
            membershipId: paymentData.membership.id,
            businessId: businessId,
            checkoutId: { not: null },
          },
          include: { checkout: true },
          orderBy: { createdAt: 'asc' }, // Oldest payment first
        });
        if (firstPayment && firstPayment.checkout) {
          matchedCheckout = firstPayment.checkout;
        }
      }

      if (eventType === 'payment.succeeded' && whopProductId) {
        const product = await this.prisma.product.findFirst({
          where: { whopId: whopProductId },
          include: { productFiles: { include: { file: true } } } as any,
        });

        if (product) {
          filesSnapshot = (product as any).productFiles.map((pf: any) => ({
            id: pf.file.id,
            name: pf.file.name,
            url: pf.file.url,
            size: pf.file.size,
            type: pf.file.type,
          }));

          if (product.stock !== null && product.stock > 0) {
            await this.prisma.product.update({
              where: { id: product.id },
              data: { stock: { decrement: 1 } },
            });
          }

          if (product.hasLicenseKey) {
            // Determine additional activation limits from seat addons
            let additionalSeats = 0;
            if (matchedCheckout && matchedCheckout.customFields) {
              try {
                let customFieldsObj = typeof matchedCheckout.customFields === 'string'
                  ? JSON.parse(matchedCheckout.customFields)
                  : matchedCheckout.customFields;

                const isRenewal = paymentData.billing_reason?.includes('renewal');
                let customFieldsUpdated = false;

                if (isRenewal && customFieldsObj?.selectedAddons) {
                  const selectedAddons = customFieldsObj.selectedAddons || [];
                  for (const selected of selectedAddons) {
                    if (selected.originalQuantity !== undefined && selected.originalQuantity > 0) {
                      console.log(
                        `[Webhook Payment] Restoring seat addon quantity for renewal: productId=${selected.productId} from ${selected.quantity} to ${selected.originalQuantity}`
                      );
                      selected.quantity = selected.originalQuantity;
                      delete selected.originalQuantity;
                      delete selected.refundedQuantity;
                      customFieldsUpdated = true;
                    }
                  }
                }

                if (customFieldsUpdated) {
                  await this.prisma.checkout.update({
                    where: { id: matchedCheckout.id },
                    data: {
                      customFields: customFieldsObj as any,
                    },
                  });
                  matchedCheckout.customFields = customFieldsObj;
                }

                const selectedAddons = customFieldsObj?.selectedAddons || [];
                if (selectedAddons.length > 0) {
                  // Build a unified addons config map from: (1) this product's metadata, (2) all products in collection if applicable
                  const productAddonsFromDb = await this.prisma.productAddon.findMany({
                    where: { parentProductId: product.id },
                    include: { addonProduct: true },
                  });
                  let allAddonsConfigs: any[] = productAddonsFromDb.map((a: any) => ({
                    productId: a.addonProduct.whopId || a.addonProduct.id,
                    priceOverride: a.priceOverride !== null ? Number(a.priceOverride) : null,
                    minQuantity: a.minQuantity,
                    maxQuantity: a.maxQuantity,
                    isSeatAddon: a.isSeatAddon,
                  }));

                  if (matchedCheckout.collectionId) {
                    // Collection checkout: also search addon configs on each collection product
                    try {
                      const collectionProducts = await this.prisma.collectionProduct.findMany({
                        where: { collectionId: matchedCheckout.collectionId },
                        include: { product: true },
                      });
                      if (collectionProducts) {
                        for (const cp of collectionProducts) {
                          const cpAddons = await this.prisma.productAddon.findMany({
                            where: { parentProductId: cp.productId },
                            include: { addonProduct: true },
                          });
                          const entryAddons = cpAddons.map((a: any) => ({
                            productId: a.addonProduct.whopId || a.addonProduct.id,
                            priceOverride: a.priceOverride !== null ? Number(a.priceOverride) : null,
                            minQuantity: a.minQuantity,
                            maxQuantity: a.maxQuantity,
                            isSeatAddon: a.isSeatAddon,
                          }));
                          allAddonsConfigs = [...allAddonsConfigs, ...entryAddons];
                        }
                      }
                    } catch (collErr) {
                      console.error('[Webhook Payment] Error fetching collection products for seat addon resolution:', collErr);
                    }
                  }

                  for (const selected of selectedAddons) {
                    const config = allAddonsConfigs.find((a: any) => a.productId === selected.productId);
                    if (config && config.isSeatAddon) {
                      additionalSeats += Number(selected.quantity || 0);
                    }
                  }
                }
              } catch (e) {
                console.error('[Webhook Payment] Error parsing checkout customFields for seat limits:', e);
              }
            }

            const baseLimit = product.activationLimit !== null ? product.activationLimit : 0;
            const finalActivationLimit = baseLimit > 0 || additionalSeats > 0 ? baseLimit + additionalSeats : null;

            // Check if there is an existing license for this membership to avoid generating multiple keys for renewals
            let existingLicense: any = null;
            const membershipId = paymentData.membership?.id;
            if (membershipId) {
              const previousPayments = await this.prisma.payment.findMany({
                where: {
                  membershipId: membershipId,
                  businessId: product.businessId,
                },
                select: { whopId: true, id: true },
              });
              const prevPaymentIds = previousPayments
                .map((p: any) => p.whopId)
                .filter(Boolean) as string[];
              const prevInternalIds = previousPayments
                .map((p: any) => p.id)
                .filter(Boolean) as string[];

              if (prevPaymentIds.length > 0 || prevInternalIds.length > 0) {
                existingLicense = await this.prisma.license.findFirst({
                  where: {
                    productId: product.id,
                    OR: [
                      { paymentId: { in: prevPaymentIds } },
                      { paymentId: { in: prevInternalIds } },
                    ],
                  },
                });
              }
            }

            if (existingLicense) {
              // Reuse existing license key
              assignedLicenseKey = existingLicense.key;
              assignedLicenseId = existingLicense.id;

              // Calculate expiresAt if product has expiryHours
              let expiresAt: Date | null = null;
              if (product.expiryHours) {
                expiresAt = new Date();
                expiresAt.setHours(expiresAt.getHours() + product.expiryHours);
              }

              // Upsert customer and get their ID so we can link via customerId
              let customerId: string | undefined;
              if (paymentData.user?.email) {
                try {
                  const customer = await this.prisma.customer.upsert({
                    where: {
                      businessId_email: {
                        businessId: product.businessId,
                        email: paymentData.user.email,
                      },
                    },
                    create: {
                      email: paymentData.user.email,
                      name: paymentData.user.name,
                      username: paymentData.user.username,
                      businessId: product.businessId,
                    },
                    update: {
                      name: paymentData.user.name,
                      username: paymentData.user.username,
                    },
                  });
                  customerId = customer.id;
                } catch (e) {
                  console.error(
                    '[Webhook] Error upserting customer for license assignment:',
                    e,
                  );
                }
              }

              await this.prisma.license.update({
                where: { id: existingLicense.id },
                data: {
                  status: 'SOLD',
                  updatedAt: new Date(),
                  paymentId: whopId,
                  customerId: customerId,
                  businessId: product.businessId,
                  activationLimit: finalActivationLimit,
                  activationMessage: product.activationMessage,
                  expiryHours: product.expiryHours,
                  expiresAt: expiresAt,
                },
              });
            } else {
              // 1. Try to find a pre-generated "AVAILABLE" key
              const license = await this.prisma.license.findFirst({
                where: {
                  productId: product.id,
                  status: 'ACTIVE',
                  paymentId: null,
                },
              });

              if (license) {
                // 2. Assign existing key
                assignedLicenseKey = license.key;
                assignedLicenseId = license.id;

                // Calculate expiresAt if product has expiryHours
                let expiresAt: Date | null = null;
                if (product.expiryHours) {
                  expiresAt = new Date();
                  expiresAt.setHours(expiresAt.getHours() + product.expiryHours);
                }

                // Upsert customer and get their ID so we can link via customerId
                let customerId: string | undefined;
                if (paymentData.user?.email) {
                  try {
                    const customer = await this.prisma.customer.upsert({
                      where: {
                        businessId_email: {
                          businessId: product.businessId,
                          email: paymentData.user.email,
                        },
                      },
                      create: {
                        email: paymentData.user.email,
                        name: paymentData.user.name,
                        username: paymentData.user.username,
                        businessId: product.businessId,
                      },
                      update: {
                        name: paymentData.user.name,
                        username: paymentData.user.username,
                      },
                    });
                    customerId = customer.id;
                  } catch (e) {
                    console.error(
                      '[Webhook] Error upserting customer for license assignment:',
                      e,
                    );
                  }
                }

                await this.prisma.license.update({
                  where: { id: license.id },
                  data: {
                    status: 'SOLD',
                    updatedAt: new Date(),
                    paymentId: whopId,
                    customerId: customerId,
                    businessId: product.businessId,
                    activationLimit: finalActivationLimit,
                    activationMessage: product.activationMessage,
                    expiryHours: product.expiryHours,
                    expiresAt: expiresAt,
                  },
                });
              } else {
                // 3. No pre-generated key? Generate a NEW one based on product template
                const newLicense = await this.licenseService.createLicense({
                  productId: product.id,
                  paymentId: whopId,
                  customerEmail: paymentData.user?.email,
                  customerName: paymentData.user?.name,
                  activationLimit: finalActivationLimit || undefined,
                  activationMessage: product.activationMessage || undefined,
                  expiryHours: product.expiryHours || undefined,
                });

                // Mark as SOLD since it's already assigned
                await this.prisma.license.update({
                  where: { id: newLicense.id },
                  data: { status: 'SOLD' },
                });

                assignedLicenseKey = newLicense.key;
                assignedLicenseId = newLicense.id;
              }
            }
          }
        }
      }

      // 2. Prepare Payload
      let internalStatus = 'created';
      if (eventType === 'payment.succeeded') internalStatus = 'succeeded';
      else if (eventType === 'payment.pending') internalStatus = 'pending';
      else if (eventType === 'payment.failed') internalStatus = 'failed';

      let feesList: any[] = [];
      const isFreeMockPayment = whopId && (whopId.startsWith('pay_free_') || Number(paymentData.total || 0) === 0);
      if (eventType === 'payment.succeeded' && !isFreeMockPayment) {
        try {
          const isLive = process.env.NODE_ENV === 'production';
          const apiKey = business?.whopApiKey;

          if (apiKey) {
            console.log(`[Webhook Service] Fetching fees for payment ${whopId} from Whop API using business API key`);
            const feesResponse = await this.whopService.listPaymentFees(whopId, apiKey, isLive);
            if (feesResponse && Array.isArray(feesResponse.data)) {
              feesList = feesResponse.data;
              console.log(`[Webhook Service] Successfully fetched fees list:`, JSON.stringify(feesList));
            }
          } else {
            console.warn(`[Webhook Service] No business API key found for businessId ${businessId}. Cannot fetch fees list.`);
          }
        } catch (e: any) {
          console.error(`[Webhook Service] Error fetching fees from Whop:`, e.message);
        }
      }

      // Compute currency subunit amounts
      const divisor = getCurrencyDivisor(paymentData.currency);
      const totalAmountCents = paymentData.total ? Math.round(Number(paymentData.total) * divisor) : 0;
      const subtotalCents = paymentData.subtotal ? Math.round(Number(paymentData.subtotal) * divisor) : totalAmountCents;
      const usdTotalCents = paymentData.usd_total ? Math.round(Number(paymentData.usd_total) * 100) : null;
      const netReceivedCents = paymentData.amount_after_fees ? Math.round(Number(paymentData.amount_after_fees) * divisor) : 0;
      const feeAmountCents = Math.max(0, totalAmountCents - netReceivedCents);
      const taxAmountCents = paymentData.tax_amount ? Math.round(Number(paymentData.tax_amount) * divisor) : null;
      const taxRefundedAmountCents = paymentData.tax_refunded_amount ? Math.round(Number(paymentData.tax_refunded_amount) * divisor) : null;
      const settlementAmountCents = paymentData.settlement_amount ? Math.round(Number(paymentData.settlement_amount) * divisor) : null;

      const discountCents = Math.max(0, subtotalCents + (taxAmountCents ? Number(taxAmountCents) : 0) - totalAmountCents);

      let mergedMetadata = paymentData.metadata || {};
      if (typeof mergedMetadata === 'string') {
        try {
          mergedMetadata = JSON.parse(mergedMetadata);
        } catch (e) {
          mergedMetadata = {};
        }
      }
      if (matchedCheckout && matchedCheckout.customFields) {
        try {
          const customFieldsObj = typeof matchedCheckout.customFields === 'string'
            ? JSON.parse(matchedCheckout.customFields)
            : matchedCheckout.customFields;
          if (customFieldsObj && customFieldsObj.selectedAddons) {
            mergedMetadata = {
              ...mergedMetadata,
              selectedAddons: customFieldsObj.selectedAddons,
            };
          }
        } catch (e) {
          console.error('[Webhook Payment] Error parsing checkout customFields for metadata:', e);
        }
      }

      // Resolve planId safely to avoid foreign key violations
      const planId = paymentData.plan?.id || paymentData.plan_id || (typeof paymentData.plan === 'string' ? paymentData.plan : null);
      let finalPlanId: string | null = null;
      if (planId) {
        const planExists = await this.prisma.plan.findUnique({
          where: { id: planId },
        });
        if (planExists) {
          finalPlanId = planId;
        } else if (whopProductId) {
          const localProduct = await this.prisma.product.findFirst({
            where: {
              OR: [{ id: whopProductId }, { whopId: whopProductId }],
            },
          });
          if (localProduct) {
            try {
              await this.prisma.plan.create({
                data: {
                  id: planId,
                  productId: localProduct.id,
                  title: (typeof paymentData.plan === 'object' && paymentData.plan?.title) || paymentData.product?.title || localProduct.name || 'Imported Plan',
                  price: paymentData.total ? BigInt(Math.round(Number(paymentData.total) * divisor)) : localProduct.price,
                  currency: paymentData.currency?.toUpperCase() || 'USD',
                  planType: localProduct.pricingType === 'usage_based' ? 'usage_based' : (paymentData.billing_reason === 'subscription_create' ? 'renewal' : 'one_time'),
                  status: 'ACTIVE',
                },
              });
              finalPlanId = planId;
            } catch (err) {
              console.error(`[Webhook Payment] Failed to dynamically create plan ${planId}:`, err);
            }
          }
        }
      }

      // Link the membershipId to the plan in our database
      const membershipId = paymentData.membership?.id;
      if (finalPlanId && membershipId) {
        await this.prisma.plan.updateMany({
          where: { id: finalPlanId },
          data: { lastMembershipId: membershipId } as any,
        });
      }

      const paymentPayload: any = {
        whopId: whopId,
        whopCheckoutConfigId: checkoutConfigId,
        status: internalStatus,
        whopStatus: paymentData.status,
        substatus: paymentData.substatus,
        refundable: !!paymentData.refundable,
        retryable: !!paymentData.retryable,
        voidable: !!paymentData.voidable,
        autoRefunded: !!paymentData.auto_refunded,
        amount: BigInt(totalAmountCents),
        subtotal: BigInt(subtotalCents),
        usdTotal: usdTotalCents !== null ? BigInt(usdTotalCents) : null,
        feeAmount: BigInt(feeAmountCents),
        amountAfterFees: BigInt(netReceivedCents),
        taxAmount: taxAmountCents !== null ? BigInt(taxAmountCents) : null,
        taxRefundedAmount: taxRefundedAmountCents !== null ? BigInt(taxRefundedAmountCents) : null,
        taxBehavior: paymentData.tax_behavior,
        settlementAmount: settlementAmountCents !== null ? BigInt(settlementAmountCents) : null,
        settlementCurrency: paymentData.settlement_currency,
        settlementExchangeRate: paymentData.settlement_exchange_rate ? new Prisma.Decimal(paymentData.settlement_exchange_rate) : null,
        currency: paymentData.currency?.toUpperCase() || 'USD',
        customerEmail: paymentData.user?.email,
        customerName: paymentData.user?.name,
        customerUsername: paymentData.user?.username,
        customerWhopId: paymentData.user?.id,
        whopProductId,
        productTitle: paymentData.product?.title,
        productRoute: paymentData.product?.route,
        planId: finalPlanId,
        membershipId: paymentData.membership?.id,
        membershipStatus: paymentData.membership?.status,
        paymentMethod: paymentData.payment_method_type,
        cardBrand: paymentData.card_brand,
        cardLast4: paymentData.card_last4,
        cardExpMonth: paymentData.payment_method?.card?.exp_month,
        cardExpYear: paymentData.payment_method?.card?.exp_year,
        billingAddress: paymentData.billing_address,
        billingReason: paymentData.billing_reason,
        metadata: mergedMetadata,
        promoCode: paymentData.promo_code,
        discountAmount: discountCents > 0 ? BigInt(discountCents) : null,
        failureMessage: paymentData.failure_message,
        paidAt: paymentData.paid_at
          ? new Date(paymentData.paid_at)
          : eventType === 'payment.succeeded'
            ? new Date()
            : null,
        refundedAt: paymentData.refunded_at
          ? new Date(paymentData.refunded_at)
          : null,
        disputeAlertedAt: paymentData.dispute_alerted_at
          ? new Date(paymentData.dispute_alerted_at)
          : null,
        lastPaymentAttempt: paymentData.last_payment_attempt
          ? new Date(paymentData.last_payment_attempt)
          : null,
        nextPaymentAttempt: paymentData.next_payment_attempt
          ? new Date(paymentData.next_payment_attempt)
          : null,
        whopUpdatedAt: paymentData.updated_at
          ? new Date(paymentData.updated_at)
          : null,
        paymentEventType: eventType,
        lastEventType: eventType,
        lastWebhookId: body.id,
        rawWhopData: body,
        businessId: businessId,
        updatedAt: new Date(),
      };

      if (filesSnapshot.length > 0)
        paymentPayload.filesSnapshot = filesSnapshot;
      if (assignedLicenseKey) paymentPayload.licenseKey = assignedLicenseKey;
      if (feesList.length > 0) {
        paymentPayload.feesBreakdown = feesList;
      }

      // 3. Upsert Payment
      // To avoid unique constraint violation on whopCheckoutConfigId,
      // we check if a record with this config ID already exists but with a different paymentId.
      let existingPayment = await this.prisma.payment.findUnique({
        where: { whopId: whopId },
      });

      if (!existingPayment && checkoutConfigId) {
        existingPayment = await this.prisma.payment.findUnique({
          where: { whopCheckoutConfigId: checkoutConfigId },
        });
      }

      let finalPayment;
      if (existingPayment) {
        finalPayment = await this.prisma.payment.update({
          where: { id: existingPayment.id },
          data: paymentPayload,
        });
      } else {
        finalPayment = await this.prisma.payment.create({
          data: {
            ...paymentPayload,
            id: generateId('pay'),
            createdAt: new Date(),
          },
        });
      }

      // 3.1 Update license with paymentId if assigned
      if (assignedLicenseId && finalPayment) {
        const updatedLicense = await this.prisma.license.update({
          where: { id: assignedLicenseId },
          data: { paymentId: finalPayment.whopId },
        });

        // Trigger license.created event to merchant via Svix
        await this.svixService
          .sendMessage(businessId, 'license.created', {
            id: updatedLicense.id,
            key: updatedLicense.key,
            status: updatedLicense.status,
            businessId: updatedLicense.businessId,
            productId: updatedLicense.productId,
            paymentId: finalPayment.id,
            customerId: finalPayment.customerWhopId || null,
            activationLimit: updatedLicense.activationLimit,
            activationMessage: updatedLicense.activationMessage,
            expiryHours: updatedLicense.expiryHours,
            expiresAt: updatedLicense.expiresAt,
            createdAt: updatedLicense.createdAt,
            updatedAt: updatedLicense.updatedAt,
          })
          .catch((svixErr) => {
            console.error(
              `[Webhook Service] Failed to send license.created webhook via Svix:`,
              svixErr.message,
            );
          });
      }

      // 3.2 Link to Checkout Session if exists
      if (matchedCheckout) {
        // Update checkout status
        await this.prisma.checkout.update({
          where: { id: matchedCheckout.id },
          data: {
            status: internalStatus === 'succeeded' ? 'completed' : 'pending',
            paymentId: finalPayment.id,
          },
        });

        // Link payment to checkout and sync discountCode
        await this.prisma.payment.update({
          where: { id: finalPayment.id },
          data: {
            checkoutId: matchedCheckout.id,
            discountCode: matchedCheckout.discountCode || undefined,
          },
        });
      }

      // 3.2.2 Create GitHub/Extensible Entitlement Grant if product has hasGithubAccess/hasDiscordAccess enabled
      if (eventType === 'payment.succeeded') {
        const dbProduct = whopProductId
          ? await this.prisma.product.findFirst({
              where: {
                OR: [{ id: whopProductId }, { whopId: whopProductId }],
              },
            })
          : null;

        if (dbProduct) {
          const dbCustomer = await this.prisma.customer.findFirst({
            where: {
              businessId,
              email: paymentData.user?.email,
            },
          });

          if (dbCustomer) {
            // GitHub Access
            if (dbProduct.hasGithubAccess && dbProduct.githubRepo) {
              const existingGrant = await this.prisma.entitlementGrant.findFirst({
                where: {
                  paymentId: finalPayment.id,
                  productId: dbProduct.id,
                  type: 'GITHUB',
                },
              });

              if (!existingGrant) {
                const grantId = crypto.randomUUID();
                const clientId = process.env.GITHUB_CLIENT_ID;
                const redirectUri = process.env.GITHUB_CALLBACK_URL || 'https://api.solifyn.com/v1/github/oauth/callback';
                const oauthUrl = clientId 
                  ? `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${grantId}&scope=user:email`
                  : null;

                const grant = await this.prisma.entitlementGrant.create({
                  data: {
                    id: grantId,
                    businessId,
                    customerId: dbCustomer.id,
                    paymentId: finalPayment.id,
                    productId: dbProduct.id,
                    type: 'GITHUB',
                    status: 'pending',
                    oauthUrl,
                    githubRepo: dbProduct.githubRepo,
                    githubPermission: dbProduct.githubPermission || 'pull',
                    metadata: {
                      githubRepo: dbProduct.githubRepo,
                      githubPermission: dbProduct.githubPermission || 'pull',
                    },
                  },
                });

                console.log(`[Webhook Service] Generated GitHub Entitlement Grant ${grant.id} for payment ${finalPayment.id}`);

                // Trigger entitlement_grant.created event via Svix
                await this.svixService
                  .sendMessage(businessId, 'entitlement_grant.created', {
                    id: grant.id,
                    type: grant.type,
                    status: grant.status,
                    oauthUrl: grant.oauthUrl,
                    githubRepo: grant.githubRepo,
                    githubPermission: grant.githubPermission,
                    customerId: dbCustomer.id,
                    paymentId: finalPayment.id,
                    createdAt: grant.createdAt,
                  })
                  .catch((svixErr) => {
                    console.error(
                      `[Webhook Service] Failed to send entitlement_grant.created webhook via Svix:`,
                      svixErr.message,
                    );
                  });
              }
            }

            // Discord Access
            if (dbProduct.hasDiscordAccess && dbProduct.discordGuildId && dbProduct.discordRoleId) {
              const existingDiscordGrant = await this.prisma.entitlementGrant.findFirst({
                where: {
                  paymentId: finalPayment.id,
                  productId: dbProduct.id,
                  type: 'DISCORD',
                },
              });

              if (!existingDiscordGrant) {
                const grantId = crypto.randomUUID();
                const oauthUrl = await this.discordService.getCustomerOauthUrl(grantId);

                const grant = await this.prisma.entitlementGrant.create({
                  data: {
                    id: grantId,
                    businessId,
                    customerId: dbCustomer.id,
                    paymentId: finalPayment.id,
                    productId: dbProduct.id,
                    type: 'DISCORD',
                    status: 'pending',
                    oauthUrl,
                    discordGuildId: dbProduct.discordGuildId,
                    discordRoleId: dbProduct.discordRoleId,
                    metadata: {
                      discordGuildId: dbProduct.discordGuildId,
                      discordRoleId: dbProduct.discordRoleId,
                    },
                  },
                });

                console.log(`[Webhook Service] Generated Discord Entitlement Grant ${grant.id} for payment ${finalPayment.id}`);

                // Trigger entitlement_grant.created event via Svix
                await this.svixService
                  .sendMessage(businessId, 'entitlement_grant.created', {
                    id: grant.id,
                    type: grant.type,
                    status: grant.status,
                    oauthUrl: grant.oauthUrl,
                    discordGuildId: grant.discordGuildId,
                    discordRoleId: grant.discordRoleId,
                    customerId: dbCustomer.id,
                    paymentId: finalPayment.id,
                    createdAt: grant.createdAt,
                  })
                  .catch((svixErr) => {
                    console.error(
                      `[Webhook Service] Failed to send entitlement_grant.created (DISCORD) webhook via Svix:`,
                      svixErr.message,
                    );
                  });
              }
            }

            // Framer Template Access
            if (dbProduct.hasFramerAccess && dbProduct.framerTemplateId) {
              const existingFramerGrant = await this.prisma.entitlementGrant.findFirst({
                where: {
                  paymentId: finalPayment.id,
                  productId: dbProduct.id,
                  type: 'FRAMER',
                },
              });

              if (!existingFramerGrant) {
                const grantId = crypto.randomUUID();
                const backendUrl = process.env.BACKEND_URL || 'https://api.solifyn.com';
                const framerRemixLink = `${backendUrl}/v1/framer/remix/${grantId}`;

                const grant = await this.prisma.entitlementGrant.create({
                  data: {
                    id: grantId,
                    businessId,
                    customerId: dbCustomer.id,
                    paymentId: finalPayment.id,
                    productId: dbProduct.id,
                    type: 'FRAMER',
                    status: 'delivered',
                    framerTemplateId: dbProduct.framerTemplateId,
                    framerRemixLink,
                    metadata: {
                      framerTemplateId: dbProduct.framerTemplateId,
                      framerRemixLink,
                    },
                  },
                });

                console.log(`[Webhook Service] Generated Framer Entitlement Grant ${grant.id} for payment ${finalPayment.id}`);

                // Trigger entitlement_grant.created event via Svix
                await this.svixService
                  .sendMessage(businessId, 'entitlement_grant.created', {
                    id: grant.id,
                    type: grant.type,
                    status: grant.status,
                    framerTemplateId: grant.framerTemplateId,
                    framerRemixLink: grant.framerRemixLink,
                    customerId: dbCustomer.id,
                    paymentId: finalPayment.id,
                    createdAt: grant.createdAt,
                  })
                  .catch((svixErr) => {
                    console.error(
                      `[Webhook Service] Failed to send entitlement_grant.created (FRAMER) webhook via Svix:`,
                      svixErr.message,
                    );
                  });

                // Trigger entitlement_grant.delivered event via Svix
                await this.svixService
                  .sendMessage(businessId, 'entitlement_grant.delivered', {
                    id: grant.id,
                    type: grant.type,
                    status: grant.status,
                    framerTemplateId: grant.framerTemplateId,
                    framerRemixLink: grant.framerRemixLink,
                    customerId: dbCustomer.id,
                    paymentId: finalPayment.id,
                    createdAt: grant.createdAt,
                  })
                  .catch((svixErr) => {
                    console.error(
                      `[Webhook Service] Failed to send entitlement_grant.delivered (FRAMER) webhook via Svix:`,
                      svixErr.message,
                    );
                  });
              }
            }

            // ─── INDEPENDENT ENTITLEMENTS PROVISIONING ──────────────────────
            const productEntitlements = await this.prisma.productEntitlement.findMany({
              where: { productId: dbProduct.id },
              include: { entitlement: true },
            });

            for (const pe of productEntitlements) {
              const ent = pe.entitlement;
              if (ent.status !== 'ACTIVE') continue;

              if (ent.type === 'GITHUB') {
                const existingGrant = await this.prisma.entitlementGrant.findFirst({
                  where: {
                    paymentId: finalPayment.id,
                    productId: dbProduct.id,
                    entitlementId: ent.id,
                    type: 'GITHUB',
                  },
                });

                if (!existingGrant) {
                  const grantId = crypto.randomUUID();
                  const clientId = process.env.GITHUB_CLIENT_ID;
                  const redirectUri = process.env.GITHUB_CALLBACK_URL || 'https://api.solifyn.com/v1/github/oauth/callback';
                  const oauthUrl = clientId 
                    ? `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${grantId}&scope=user:email`
                    : null;

                  const grant = await this.prisma.entitlementGrant.create({
                    data: {
                      id: grantId,
                      businessId,
                      customerId: dbCustomer.id,
                      paymentId: finalPayment.id,
                      productId: dbProduct.id,
                      entitlementId: ent.id,
                      type: 'GITHUB',
                      status: 'pending',
                      oauthUrl,
                      githubRepo: ent.githubRepo,
                      githubPermission: ent.githubPermission || 'pull',
                      metadata: {
                        githubRepo: ent.githubRepo,
                        githubPermission: ent.githubPermission || 'pull',
                      },
                    },
                  });

                  console.log(`[Webhook Service] Generated Independent GitHub Entitlement Grant ${grant.id} for payment ${finalPayment.id}`);

                  await this.svixService
                    .sendMessage(businessId, 'entitlement_grant.created', {
                      id: grant.id,
                      type: grant.type,
                      status: grant.status,
                      oauthUrl: grant.oauthUrl,
                      githubRepo: grant.githubRepo,
                      githubPermission: grant.githubPermission,
                      customerId: dbCustomer.id,
                      paymentId: finalPayment.id,
                      createdAt: grant.createdAt,
                    })
                    .catch((svixErr) => {
                      console.error(`[Webhook Service] Failed to send independent GITHUB entitlement_grant.created webhook via Svix:`, svixErr.message);
                    });
                }
              }

              if (ent.type === 'DISCORD') {
                const existingDiscordGrant = await this.prisma.entitlementGrant.findFirst({
                  where: {
                    paymentId: finalPayment.id,
                    productId: dbProduct.id,
                    entitlementId: ent.id,
                    type: 'DISCORD',
                  },
                });

                if (!existingDiscordGrant) {
                  const grantId = crypto.randomUUID();
                  const oauthUrl = await this.discordService.getCustomerOauthUrl(grantId);

                  const grant = await this.prisma.entitlementGrant.create({
                    data: {
                      id: grantId,
                      businessId,
                      customerId: dbCustomer.id,
                      paymentId: finalPayment.id,
                      productId: dbProduct.id,
                      entitlementId: ent.id,
                      type: 'DISCORD',
                      status: 'pending',
                      oauthUrl,
                      discordGuildId: ent.discordGuildId,
                      discordRoleId: ent.discordRoleId,
                      metadata: {
                        discordGuildId: ent.discordGuildId,
                        discordRoleId: ent.discordRoleId,
                      },
                    },
                  });

                  console.log(`[Webhook Service] Generated Independent Discord Entitlement Grant ${grant.id} for payment ${finalPayment.id}`);

                  await this.svixService
                    .sendMessage(businessId, 'entitlement_grant.created', {
                      id: grant.id,
                      type: grant.type,
                      status: grant.status,
                      oauthUrl: grant.oauthUrl,
                      discordGuildId: grant.discordGuildId,
                      discordRoleId: grant.discordRoleId,
                      customerId: dbCustomer.id,
                      paymentId: finalPayment.id,
                      createdAt: grant.createdAt,
                    })
                    .catch((svixErr) => {
                      console.error(`[Webhook Service] Failed to send independent DISCORD entitlement_grant.created webhook via Svix:`, svixErr.message);
                    });
                }
              }

              if (ent.type === 'FRAMER') {
                const existingFramerGrant = await this.prisma.entitlementGrant.findFirst({
                  where: {
                    paymentId: finalPayment.id,
                    productId: dbProduct.id,
                    entitlementId: ent.id,
                    type: 'FRAMER',
                  },
                });

                if (!existingFramerGrant) {
                  const grantId = crypto.randomUUID();
                  const backendUrl = process.env.BACKEND_URL || 'https://api.solifyn.com';
                  const framerRemixLink = `${backendUrl}/v1/framer/remix/${grantId}`;

                  const grant = await this.prisma.entitlementGrant.create({
                    data: {
                      id: grantId,
                      businessId,
                      customerId: dbCustomer.id,
                      paymentId: finalPayment.id,
                      productId: dbProduct.id,
                      entitlementId: ent.id,
                      type: 'FRAMER',
                      status: 'delivered',
                      framerTemplateId: ent.framerTemplateId,
                      framerRemixLink,
                      metadata: {
                        framerTemplateId: ent.framerTemplateId,
                        framerRemixLink,
                      },
                    },
                  });

                  console.log(`[Webhook Service] Generated Independent Framer Entitlement Grant ${grant.id} for payment ${finalPayment.id}`);

                  // Trigger events
                  await this.svixService
                    .sendMessage(businessId, 'entitlement_grant.created', {
                      id: grant.id,
                      type: grant.type,
                      status: grant.status,
                      framerTemplateId: grant.framerTemplateId,
                      framerRemixLink: grant.framerRemixLink,
                      customerId: dbCustomer.id,
                      paymentId: finalPayment.id,
                      createdAt: grant.createdAt,
                    })
                    .catch(() => {});

                  await this.svixService
                    .sendMessage(businessId, 'entitlement_grant.delivered', {
                      id: grant.id,
                      type: grant.type,
                      status: grant.status,
                      framerTemplateId: grant.framerTemplateId,
                      framerRemixLink: grant.framerRemixLink,
                      customerId: dbCustomer.id,
                      paymentId: finalPayment.id,
                      createdAt: grant.createdAt,
                    })
                    .catch(() => {});
                }
              }

              if (ent.type === 'LICENSE') {
                const existingLicense = await this.prisma.license.findFirst({
                  where: {
                    paymentId: finalPayment.whopId,
                    productId: dbProduct.id,
                    businessId: businessId,
                  },
                });

                if (!existingLicense) {
                  const newLicense = await this.licenseService.createLicense({
                    productId: dbProduct.id,
                    paymentId: finalPayment.whopId,
                    customerEmail: paymentData.user?.email,
                    customerName: paymentData.user?.name,
                    activationLimit: ent.activationLimit || undefined,
                    activationMessage: ent.activationMessage || undefined,
                    expiryHours: ent.expiryHours || undefined,
                    manualKey: ent.licenseKey || undefined,
                  });

                  await this.prisma.license.update({
                    where: { id: newLicense.id },
                    data: { status: 'SOLD' },
                  });

                  console.log(`[Webhook Service] Generated Independent License Key ${newLicense.key} for payment ${finalPayment.id}`);

                  await this.svixService
                    .sendMessage(businessId, 'license.created', {
                      id: newLicense.id,
                      key: newLicense.key,
                      status: newLicense.status,
                      businessId: newLicense.businessId,
                      productId: newLicense.productId,
                      paymentId: finalPayment.id,
                      customerId: finalPayment.customerWhopId || null,
                      activationLimit: newLicense.activationLimit,
                      activationMessage: newLicense.activationMessage,
                      expiryHours: newLicense.expiryHours,
                      expiresAt: newLicense.expiresAt,
                      createdAt: newLicense.createdAt,
                      updatedAt: newLicense.updatedAt,
                    })
                    .catch(() => {});
                }
              }

              if (ent.type === 'DIGITAL') {
                const existingDigitalGrant = await this.prisma.entitlementGrant.findFirst({
                  where: {
                    paymentId: finalPayment.id,
                    productId: dbProduct.id,
                    entitlementId: ent.id,
                    type: 'DIGITAL',
                  },
                });

                if (!existingDigitalGrant) {
                  const grantId = crypto.randomUUID();
                  const grant = await this.prisma.entitlementGrant.create({
                    data: {
                      id: grantId,
                      businessId,
                      customerId: dbCustomer.id,
                      paymentId: finalPayment.id,
                      productId: dbProduct.id,
                      entitlementId: ent.id,
                      type: 'DIGITAL',
                      status: 'delivered',
                      metadata: {
                        digitalLink: ent.digitalLink,
                        instructions: ent.instructions,
                      },
                    },
                  });

                  console.log(`[Webhook Service] Generated Independent Digital Entitlement Grant ${grant.id} for payment ${finalPayment.id}`);

                  await this.svixService
                    .sendMessage(businessId, 'entitlement_grant.delivered', {
                      id: grant.id,
                      type: grant.type,
                      status: grant.status,
                      digitalLink: ent.digitalLink,
                      instructions: ent.instructions,
                      customerId: dbCustomer.id,
                      paymentId: finalPayment.id,
                      createdAt: grant.createdAt,
                    })
                    .catch(() => {});
                }
              }
            }
          }
        }
      }

      // 3.2.1 Handle Platform Subscription Plan Upgrades
      if (eventType === 'payment.succeeded') {
        const dbProduct = whopProductId
          ? await this.prisma.product.findFirst({
              where: {
                OR: [{ id: whopProductId }, { whopId: whopProductId }],
              },
            })
          : null;

        const isPlatform = whopProductId && (
          PLATFORM_PRODUCT_IDS.has(whopProductId) ||
          (dbProduct && (PLATFORM_PRODUCT_IDS.has(dbProduct.id) || (dbProduct.whopId && PLATFORM_PRODUCT_IDS.has(dbProduct.whopId))))
        );

        if (isPlatform) {
          // Look up fee config directly from the plans config
          const matchedPlan = PLATFORM_PLANS.find((p) => {
            return (
              p.whopProductId === whopProductId ||
              (dbProduct && (p.whopProductId === dbProduct.id || p.whopProductId === dbProduct.whopId))
            );
          });

          if (!matchedPlan || matchedPlan.id === 'BUSINESS') {
            console.warn(`[Webhook Service] Platform product ${whopProductId} not found in plans config or is disabled (Business)`);
          } else {
          let upgradingBusinessId: string | null = null;

          if (matchedCheckout && matchedCheckout.customFields) {
            const customFieldsObj = typeof matchedCheckout.customFields === 'string'
              ? JSON.parse(matchedCheckout.customFields)
              : matchedCheckout.customFields;
            upgradingBusinessId = customFieldsObj?.upgradingBusinessId || null;
          }

          if (!upgradingBusinessId && paymentData.metadata) {
            upgradingBusinessId = paymentData.metadata.upgradingBusinessId || null;
          }

          if (upgradingBusinessId) {
            await this.prisma.business.update({
              where: { id: upgradingBusinessId },
              data: {
                plan: matchedPlan.id,
                applicationFeePercent: matchedPlan.feePercent,
                applicationFeeFlat: Math.round(matchedPlan.feeFlat * 100),
              },
            });
            console.log(`[Webhook Service] Upgraded business ${upgradingBusinessId} to ${matchedPlan.id} (fees: ${matchedPlan.feePercent * 100}% + $${matchedPlan.feeFlat})`);
          } else {
            console.warn(`[Webhook Service] Platform payment ${whopId} for ${whopProductId} — could not resolve upgradingBusinessId`);
          }
        }
      }
    }

      // 3.3 Upsert Customer
      if (paymentData.user?.email) {
        try {
          await this.prisma.customer.upsert({
            where: {
              businessId_email: {
                businessId: businessId,
                email: paymentData.user.email,
              },
            },
            create: {
              whopId: paymentData.user.id,
              memberId: paymentData.member?.id || null,
              email: paymentData.user.email,
              name: paymentData.user.name,
              username: paymentData.user.username,
              phone:
                paymentData.user.phone_number ||
                paymentData.billing_address?.phone ||
                null,
              businessId: businessId,
            },
            update: {
              whopId: paymentData.user.id,
              memberId: paymentData.member?.id || undefined,
              name: paymentData.user.name,
              username: paymentData.user.username,
              phone:
                paymentData.user.phone_number ||
                paymentData.billing_address?.phone ||
                undefined,
            },
          });
        } catch (e) {
          console.error(`[Webhook Service] Error upserting customer:`, e);
        }
      }

      // 3.5 Create Balance Transactions if succeeded (split records for transparency)
      if (eventType === 'payment.succeeded') {
        const currency = paymentData.currency?.toUpperCase() || 'USD';

        // Derive USD-normalised amounts for cross-currency aggregation.
        // usdTotalCents comes from paymentData.usd_total (Whop provides this).
        // For USD transactions it equals totalAmountCents; for others it is the
        // exchange-rate-converted value locked at payment creation time.
        const isUsd = currency === 'USD';
        // usdFeeAmountCents: fee is a platform %-based cut — scale proportionally.
        // If original total is 0 avoid divide-by-zero; default to same cents value.
        const usdFeeAmountCents =
          usdTotalCents !== null && totalAmountCents > 0
            ? Math.round((usdTotalCents * feeAmountCents) / totalAmountCents)
            : isUsd ? feeAmountCents : null;

        const existingTxn = await (
          this.prisma as any
        ).balanceTransaction.findFirst({
          where: {
            sourceId: finalPayment.id,
            type: 'payment',
            eventType: 'payment',
          },
        });

        if (!existingTxn) {
          // Record 1: Gross amount merchant receives (before platform fee)
          await this.prisma.balanceTransaction.create({
            data: {
              businessId,
              amount: BigInt(totalAmountCents),
              currency,
              // Normalised USD equivalent for cross-currency balance totals
              usdAmount: usdTotalCents !== null ? BigInt(usdTotalCents) : isUsd ? BigInt(totalAmountCents) : undefined,
              type: 'payment',
              eventType: 'payment',
              isCredit: true,
              sourceId: finalPayment.id,
              sourceWhopId: whopId,
              sourceType: 'PAYMENT',
              status: 'AVAILABLE',
            },
          });

          // Record 2: Platform fee deducted (only if fee > 0)
          if (feeAmountCents > 0) {
            await this.prisma.balanceTransaction.create({
              data: {
                businessId,
                amount: BigInt(feeAmountCents),
                currency,
                usdAmount: usdFeeAmountCents !== null ? BigInt(usdFeeAmountCents) : undefined,
                type: 'payment',
                eventType: 'payment_fees',
                isCredit: false,
                sourceId: finalPayment.id,
                sourceWhopId: whopId,
                sourceType: 'PAYMENT',
                status: 'AVAILABLE',
                description: 'Platform fee',
              },
            });
          }
        }

        // Calculate and create affiliate commission if referred by an affiliate promoter
        if (matchedCheckout && matchedCheckout.affiliateBusinessId) {
          const existingAffLedger = await this.prisma.affiliateLedger.findUnique({
            where: { whopOrderId: whopId },
          });

          if (!existingAffLedger) {
            // Find active program configuration
            let program = await this.prisma.affiliateProgram.findFirst({
              where: {
                businessId: businessId,
                productId: matchedCheckout.productId || null,
                collectionId: null,
                isActive: true,
              },
            });

            if (!program && matchedCheckout.collectionId) {
              program = await this.prisma.affiliateProgram.findFirst({
                where: {
                  businessId: businessId,
                  productId: null,
                  collectionId: matchedCheckout.collectionId,
                  isActive: true,
                },
              });
            }

            if (!program) {
              program = await this.prisma.affiliateProgram.findFirst({
                where: {
                  businessId: businessId,
                  productId: null,
                  collectionId: null,
                  isActive: true,
                },
              });
            }

            if (program) {
              const rate = Number(program.commissionRate) / 100;
              let commissionAmountCents = 0;
              if (program.calculationMode === 'BEFORE_FEES') {
                commissionAmountCents = Math.round(totalAmountCents * rate);
              } else {
                commissionAmountCents = Math.round(netReceivedCents * rate);
              }

              if (commissionAmountCents > 0) {
                // Proportionally derive USD commission from usdTotalCents
                const usdCommissionCents =
                  usdTotalCents !== null && totalAmountCents > 0
                    ? Math.round((usdTotalCents * commissionAmountCents) / totalAmountCents)
                    : isUsd ? commissionAmountCents : null;

                // Record 1: Create Ledger Entry
                await this.prisma.affiliateLedger.create({
                  data: {
                    businessId: businessId,
                    affiliateBusinessId: matchedCheckout.affiliateBusinessId,
                    whopOrderId: whopId,
                    grossAmount: BigInt(totalAmountCents),
                    netAmount: BigInt(netReceivedCents),
                    commissionAmount: BigInt(commissionAmountCents),
                    calculationMode: program.calculationMode,
                    commissionRate: program.commissionRate,
                    currency,
                    grossUsdAmount: usdTotalCents !== null ? BigInt(usdTotalCents) : isUsd ? BigInt(totalAmountCents) : undefined,
                    commissionUsdAmount: usdCommissionCents !== null ? BigInt(usdCommissionCents) : undefined,
                    status: 'PENDING',
                    availableAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30-day waiting period
                  },
                });

                // Increment signupsCount on AffiliateConnection
                await this.prisma.affiliateConnection.update({
                  where: {
                    businessId_affiliateBusinessId: {
                      businessId: businessId,
                      affiliateBusinessId: matchedCheckout.affiliateBusinessId,
                    },
                  },
                  data: {
                    signupsCount: { increment: 1 },
                  },
                });

                // Record 2: Create Debit Balance Transaction for Vendor Store
                await this.prisma.balanceTransaction.create({
                  data: {
                    businessId,
                    amount: BigInt(commissionAmountCents),
                    currency,
                    usdAmount: usdCommissionCents !== null ? BigInt(usdCommissionCents) : undefined,
                    type: 'affiliate_fee',
                    eventType: 'affiliate_commission',
                    isCredit: false,
                    sourceId: finalPayment.id,
                    sourceWhopId: whopId,
                    sourceType: 'PAYMENT',
                    status: 'AVAILABLE',
                    description: 'Affiliate commission paid to promoter',
                  },
                });
              }
            }
          }
        }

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
            // Commission is taken from the platform fee, which is always settled in USD by Whop
            const usdPartnerCommissionCents =
              usdFeeAmountCents !== null
                ? Math.round(usdFeeAmountCents * partnerRate)
                : isUsd ? commissionAmountCents : null;

            const idempotencyKey = `partner_payout_commission_${whopId}`;
            const existingCommission = await this.prisma.commissionLedger.findUnique({
              where: { idempotencyKey },
            });
            if (!existingCommission) {
              await this.prisma.commissionLedger.create({
                data: {
                  partnerBusinessId: biz.referredByBusinessId,
                  businessId: businessId,
                  whopOrderId: whopId,
                  grossAmount: BigInt(totalAmountCents),
                  applicationFee: BigInt(feeAmountCents),
                  commissionAmount: BigInt(commissionAmountCents),
                  currency,
                  grossUsdAmount: usdTotalCents !== null ? BigInt(usdTotalCents) : isUsd ? BigInt(totalAmountCents) : undefined,
                  commissionUsdAmount: usdPartnerCommissionCents !== null ? BigInt(usdPartnerCommissionCents) : undefined,
                  status: 'PENDING',
                  sourceType: 'PAYMENT',
                  idempotencyKey,
                  availableAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days lock
                },
              });
            }
          }
        }
      }


      // 4. Email Notification
      if (
        eventType === 'payment.succeeded' &&
        business?.notifyOnSuccess
      ) {
        const userEmail = paymentData.user?.email;
        if (
          userEmail &&
          typeof userEmail === 'string' &&
          userEmail.trim() !== '' &&
          userEmail.toLowerCase() !== 'n/a' &&
          userEmail.includes('@')
        ) {
          this.mailService.sendOrderConfirmation(userEmail, {
            orderId: finalPayment.id,
            paymentId: whopId,
            amount: (Number(finalPayment.amount || 0) / divisor).toFixed(divisor === 1 ? 0 : divisor === 1000 ? 3 : 2),
            currency: paymentData.currency?.toUpperCase() || 'USD',
            customerName: paymentData.user?.name || 'Customer',
            items: [
              {
                name: paymentData.product?.title || 'Digital Product',
                price: Number(finalPayment.amount || 0),
                quantity: 1,
              },
            ],
            subtotal: Number(finalPayment.subtotal || finalPayment.amount || 0).toFixed(2),
            tax: finalPayment.taxAmount
              ? Number(finalPayment.taxAmount).toFixed(2)
              : undefined,
            billingAddress: paymentData.billing_address,
            paymentMethod: paymentData.payment_method_type,
            cardBrand: paymentData.card_brand,
            cardLast4: paymentData.card_last4,
            licenseKey: business?.user?.sendLicenseKeyEmail
              ? assignedLicenseKey
              : null,
            downloadUrl:
              business?.user?.sendDigitalFileEmail && filesSnapshot.length > 0
                ? `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/download/${finalPayment.id}`
                : null,
          });
        }
      }
      // 5. Reset Usage Plan if it's a usage-based payment success
      if (eventType === 'payment.succeeded') {
        const localProduct = await this.prisma.product.findFirst({
          where: { OR: [{ id: whopProductId }, { whopId: whopProductId }] },
        });
        const isUsageBased = localProduct?.pricingType === 'usage_based';
        if (isUsageBased) {
          const planId = paymentData.plan?.id || paymentData.plan_id || (typeof paymentData.plan === 'string' ? paymentData.plan : null);
          await this.whopUsageBillingService.resetPlanToFixedPrice({
            planId,
            productId: paymentData.product?.id,
            isUsageBased: true,
          });
        }
      }

      // 5.5 Charge subscription addons on renewal
      if (eventType === 'payment.succeeded') {
        const isRenewal = paymentData.billing_reason === 'subscription_cycle' ||
          paymentData.billing_reason?.includes('renewal');
        const isAddonCharge = paymentData.metadata?.isAddonCharge === 'true';

        if (isRenewal && !isAddonCharge && matchedCheckout) {
          try {
            const customFieldsObj = typeof matchedCheckout.customFields === 'string'
              ? JSON.parse(matchedCheckout.customFields)
              : matchedCheckout.customFields;
            const selectedAddons = (customFieldsObj?.selectedAddons || []) as {
              productId: string;
              quantity: number;
            }[];

            if (selectedAddons.length > 0) {
              const product = await this.prisma.product.findFirst({
                where: { whopId: whopProductId },
              });

              let totalAddonsPrice = 0;
              const addonsFromDb = product ? await this.prisma.productAddon.findMany({
                where: { parentProductId: product.id },
                include: { addonProduct: true },
              }) : [];
              const addonsConfig = addonsFromDb.map((a: any) => ({
                productId: a.addonProduct.whopId || a.addonProduct.id,
                priceOverride: a.priceOverride !== null ? Number(a.priceOverride) : null,
                minQuantity: a.minQuantity,
                maxQuantity: a.maxQuantity,
                isSeatAddon: a.isSeatAddon,
              }));

              for (const selected of selectedAddons) {
                const addonProduct = await this.prisma.product.findFirst({
                  where: {
                    businessId,
                    OR: [{ id: selected.productId }, { whopId: selected.productId }],
                    isPermanentlyDeleted: false,
                  },
                });
                if (addonProduct) {
                  const config = addonsConfig.find((a: any) => a.productId === selected.productId);
                  const addonCurrDivisor = getCurrencyDivisor(addonProduct.currency || paymentData.currency);
                  const addonPrice = config && config.priceOverride !== undefined && config.priceOverride !== null
                    ? Number(config.priceOverride) / addonCurrDivisor
                    : Number(addonProduct.price) / addonCurrDivisor;
                  totalAddonsPrice += addonPrice * selected.quantity;
                }
              }

              if (totalAddonsPrice > 0) {
                const customer = await this.prisma.customer.findFirst({
                  where: { businessId, email: paymentData.user?.email },
                });
                const memberId = customer?.memberId || paymentData.member?.id;

                if (memberId && business?.whopApiKey) {
                  const isLive = process.env.NODE_ENV === 'production';
                  const sdkClient = this.whopService.getWhopSdkClient(business.whopApiKey, isLive, business.whopId);

                  // 1. List saved payment methods
                  const paymentMethods = await sdkClient.paymentMethods.list({ member_id: memberId });
                  const defaultPaymentMethodId = paymentMethods.data?.[0]?.id;

                  if (defaultPaymentMethodId) {
                    // 2. Create off-session payment
                    const paymentResult = await sdkClient.payments.create({
                      company_id: business.whopId,
                      member_id: memberId,
                      payment_method_id: defaultPaymentMethodId,
                      plan: {
                        initial_price: totalAddonsPrice,
                        currency: paymentData.currency.toLowerCase(),
                        plan_type: 'one_time',
                        title: `${paymentData.product?.title || 'Subscription'} - Addons Renewal`,
                        product_id: whopProductId,
                      },
                      metadata: {
                        isAddonCharge: 'true',
                        membershipId: paymentData.membership?.id,
                        mainPaymentId: whopId,
                      }
                    });
                    console.log(`[Webhook Service] Programmatically charged renewal addons for membership ${paymentData.membership?.id}: $${totalAddonsPrice} (Payment ID: ${paymentResult.id})`);
                  } else {
                    console.warn(`[Webhook Service] No payment method found on file for member ${memberId}. Generating custom payment link instead.`);
                    // 3. Fallback: Generate custom checkout session
                    if (product) {
                      const session = await this.checkoutService.createSession(
                        product.id,
                        1,
                        undefined,
                        totalAddonsPrice, // customPrice override representing the addon renewal fee
                        paymentData.user?.email || undefined,
                        undefined,
                        {
                          isAddonRenewalCharge: 'true',
                          subscriptionId: paymentData.membership?.id,
                          mainPaymentId: whopId,
                        }
                      );

                      if (session.checkout_url && paymentData.user?.email) {
                        await this.mailService.sendPaymentRequestEmail(paymentData.user.email, {
                          subject: `Action Required: Pay for your addon renewals on ${business.title}`,
                          title: 'Payment Required: Addon Renewals',
                          description: `Your subscription addon seats for ${paymentData.product?.title || 'Subscription'} on ${business.title} have renewed. Please click the button below to complete the secure payment of ${totalAddonsPrice.toFixed(2)} ${paymentData.currency.toUpperCase()} for your addon renewal fees.`,
                          amount: totalAddonsPrice,
                          currency: paymentData.currency,
                          checkoutUrl: session.checkout_url,
                          customerName: paymentData.user?.name || 'Subscriber',
                          storeName: business.title,
                        });
                        console.log(`[Webhook Service] Sent addon renewal payment request email with link: ${session.checkout_url}`);
                      }
                    }
                  }
                }
              }
            }
          } catch (addonsErr: any) {
            console.error(`[Webhook Service] Failed to process renewal addons charge for ${paymentData.membership?.id}:`, addonsErr.message || addonsErr);
          }
        }
      }

      // 6. Trigger Internal Notification Email Dispatcher
      if (eventType === 'payment.succeeded' || eventType === 'payment.failed') {
        const eventKey = eventType === 'payment.succeeded'
          ? 'payments.payment_received'
          : 'payments.payment_failed';

        await this.notificationDispatcher.dispatch(businessId, eventKey, {
          paymentId: finalPayment?.id || whopId,
          customerName: paymentData.user?.name || 'Customer',
          customerEmail: paymentData.user?.email || 'N/A',
          amount: paymentData.total,
          currency: paymentData.currency?.toUpperCase() || 'USD',
          productTitle: paymentData.product?.title || 'Product',
        });
      }

      // 7. Trigger / Cancel Recovery Emails
      if (eventType === 'payment.succeeded' && paymentData.user?.email) {
        await this.recoveryService.cancelPendingRecoveryEmails(businessId, paymentData.user.email);
      } else if (eventType === 'payment.failed' && paymentData.user?.email) {
        await this.recoveryService.handlePaymentFailed(
          businessId,
          paymentData.user.email,
          paymentData.user.name || undefined,
        );

        // Send payment failure / renewal failure email
        const isRenewal = paymentData.billing_reason?.includes('subscription') || false;
        if (isRenewal) {
          if (business?.notifyOnSubscriptionRenewalFailed) {
            this.mailService.sendSubscriptionRenewalFailed(paymentData.user.email, {
              customerName: paymentData.user.name || 'Customer',
              storeName: business.title || 'Our Store',
              amount: Number(paymentData.total || 0).toFixed(2),
              currency: paymentData.currency?.toUpperCase() || 'USD',
              productName: paymentData.product?.title || 'Subscription Plan',
            }).catch(err => console.error('Failed to send subscription renewal failed email:', err));
          }
        } else {
          if (business?.notifyOnPaymentFailed) {
            this.mailService.sendPaymentFailed(paymentData.user.email, {
              customerName: paymentData.user.name || 'Customer',
              storeName: business.title || 'Our Store',
              amount: Number(paymentData.total || 0).toFixed(2),
              currency: paymentData.currency?.toUpperCase() || 'USD',
              productName: paymentData.product?.title || 'Product',
            }).catch(err => console.error('Failed to send payment failed email:', err));
          }
        }
      }

      // 8. Forward payment event to merchant via Svix
      if (finalPayment) {
        let webhookPayload;
        if (eventType === 'payment.succeeded' || eventType === 'payment.failed') {
          // Resolve addons for product_cart if needed
          const addonItems: any[] = [];
          let totalAddonsCost = 0;
          if (matchedCheckout && matchedCheckout.customFields) {
            try {
              const customFieldsObj = typeof matchedCheckout.customFields === 'string'
                ? JSON.parse(matchedCheckout.customFields)
                : matchedCheckout.customFields;
              const selectedAddons = customFieldsObj?.selectedAddons || [];
              for (const selected of selectedAddons) {
                const addonProduct = await this.prisma.product.findUnique({
                  where: { id: selected.productId },
                });
                if (addonProduct) {
                  let addonPrice = Number(addonProduct.price);
                  if (finalPayment.whopProductId) {
                    const parentProd = await this.prisma.product.findFirst({
                      where: { OR: [{ id: finalPayment.whopProductId }, { whopId: finalPayment.whopProductId }] }
                    });
                    const addonsFromDb = parentProd ? await this.prisma.productAddon.findMany({
                      where: { parentProductId: parentProd.id },
                      include: { addonProduct: true },
                    }) : [];
                    const addonsConfig = addonsFromDb.map((a: any) => ({
                      productId: a.addonProduct.whopId || a.addonProduct.id,
                      priceOverride: a.priceOverride !== null ? Number(a.priceOverride) : null,
                      minQuantity: a.minQuantity,
                      maxQuantity: a.maxQuantity,
                      isSeatAddon: a.isSeatAddon,
                    }));
                    const config = addonsConfig.find((a: any) => a.productId === selected.productId);
                    if (config && config.priceOverride !== undefined && config.priceOverride !== null) {
                      addonPrice = Number(config.priceOverride);
                    }
                  }
                  totalAddonsCost += addonPrice * selected.quantity;
                  addonItems.push({
                    id: addonProduct.id,
                    name: addonProduct.name,
                    quantity: selected.quantity,
                    // addonPrice is already stored in subunit-cents — do NOT multiply by 100
                    price: addonPrice,
                    pricingType: addonProduct.pricingType === 'renewal' ? 'renewal' : 'one_time',
                  });
                }
              }
            } catch (e) {
              console.error('[Webhook Payment] Error resolving addons for webhook payload:', e);
            }
          }

          webhookPayload = buildPaymentSucceededWebhookPayload(finalPayment, business, addonItems);
        } else {
          webhookPayload = buildPaymentWebhookPayload(finalPayment);
        }

        await this.svixService
          .sendMessage(businessId, eventType, webhookPayload)
          .catch((svixErr) => {
            console.error(
              `[Webhook Service] Failed to send payment webhook via Svix:`,
              svixErr.message,
            );
          });
      }
    } catch (err) {
      console.error(`[Webhook Service] Payment Error:`, err);
    }
  }

  async handleCheckoutIncomplete(
    body: any,
    eventType: string,
    checkoutData: any,
    businessId: string,
    business: any,
  ) {
    try {
      console.log(
        `[Webhook Service] Processing Checkout Incomplete: ${eventType} for ${checkoutData.id}`,
      );
      const email = checkoutData.email || checkoutData.user?.email;
      const name = checkoutData.name || checkoutData.user?.name;
      if (email) {
        await this.recoveryService.handleCheckoutIncomplete(businessId, email, name);
      }
    } catch (err) {
      console.error(`[Webhook Service] Checkout Incomplete Error:`, err);
    }
  }

  async handleSetupIntentSucceeded(
    body: any,
    eventData: any,
    businessId: string,
    business: any,
  ) {
    const paymentMethodId = eventData.payment_method_id || eventData.payment_method?.id || eventData.payment_method;
    const companyId = eventData.company_id || eventData.company?.id || business?.whopId;
    const metadata = eventData.metadata || body.metadata || {};

    console.log(
      `[Webhook Service] Processing setup_intent.succeeded: paymentMethod=${paymentMethodId}, companyId=${companyId}`,
      metadata
    );

    if (!paymentMethodId || !companyId) {
      console.warn('[Webhook Service] setup_intent.succeeded missing paymentMethodId or companyId');
      return;
    }

    const isLive = process.env.NODE_ENV === 'production';
    const whopApiKey = business?.whopApiKey;
    if (!whopApiKey) {
      console.error('[Webhook Service] Business Whop API key not found');
      return;
    }

    const retryPaymentId = metadata.retry_payment_id;
    if (retryPaymentId) {
      console.log(`[Webhook Service] Retrying payment ${retryPaymentId} with new payment method ${paymentMethodId}`);
      const failedPayment = await this.prisma.payment.findFirst({
        where: {
          OR: [{ id: retryPaymentId }, { whopId: retryPaymentId }],
          businessId,
        },
      });

      if (failedPayment) {
        const planId = metadata.plan_id || failedPayment.planId;
        const memberId = metadata.member_id || failedPayment.customerWhopId;

        if (memberId && planId) {
          try {
            const whop = this.whopService.getWhopSdkClient(whopApiKey, isLive);
            console.log(`[Webhook Service] Creating new payment on Whop for member ${memberId}, plan ${planId}`);
            const payment = await whop.payments.create({
              company_id: companyId,
              member_id: memberId,
              payment_method_id: paymentMethodId,
              plan_id: planId,
            });
            console.log('[Webhook Service] Retry payment successfully created on Whop:', payment.id);
          } catch (err: any) {
            console.error('[Webhook Service] Failed to create retry payment on Whop:', err.message || err);
          }
        } else {
          console.warn('[Webhook Service] Retry payment failed: missing memberId or planId');
        }
      } else {
        console.warn(`[Webhook Service] Failed to locate retry payment record in DB: ${retryPaymentId}`);
      }
    }

    const membershipId = metadata.membership_id;
    if (membershipId) {
      console.log(`[Webhook Service] Scheduling card update & cancel-at-period-end for membership ${membershipId}`);

      await this.prisma.membership.updateMany({
        where: { id: membershipId, businessId },
        data: {
          pendingPaymentMethodId: paymentMethodId,
        },
      });

      try {
        console.log(`[Webhook Service] Canceling subscription ${membershipId} at renewal...`);
        const whopClient = this.whopService.getWhopSdkClient(whopApiKey, isLive);
        await whopClient.memberships.cancel(membershipId, {
          cancellation_mode: 'at_period_end',
        });
        console.log(`[Webhook Service] Subscription ${membershipId} successfully set to cancel at period end.`);
      } catch (err: any) {
        console.error(`[Webhook Service] Failed to cancel subscription ${membershipId} on Whop:`, err.message || err);
      }
    }
  }
}
