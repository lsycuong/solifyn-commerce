import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { WhopClientService } from './whop-client.service';
import { MetersService } from '../../meters/meters.service';
import { CheckoutService } from '../../checkout/checkout.service';
import { MailService } from '../../mail/mail.service';

@Injectable()
export class WhopUsageBillingService extends WhopClientService {
  private readonly usageLogger = new Logger(WhopUsageBillingService.name);

  constructor(
    private metersService: MetersService,
    @Inject(forwardRef(() => CheckoutService))
    private checkoutService: CheckoutService,
    private mailService: MailService,
  ) {
    super();
  }

  /**
   * Main task to sync and update all usage-based plans
   * This should be called by a Cron job (e.g., every 12-24 hours)
   */
  async syncUsageBasedPricing(businessId: string) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });

    if (!business || !business.whopApiKey || !business.whopId) {
      this.usageLogger.warn(
        `Business ${businessId} missing Whop credentials. Skipping usage sync.`,
      );
      return;
    }

    const client = this.getWhopSdkClient(
      business.whopApiKey,
      process.env.NODE_ENV === 'production',
      business.whopId,
    );

    try {
      // Fetch local usage based products to check their whop product IDs
      const usageBasedProducts = await this.prisma.product.findMany({
        where: {
          businessId,
          pricingType: 'usage_based',
          isPermanentlyDeleted: false,
        },
        select: { whopId: true },
      });
      const usageWhopIds = new Set(usageBasedProducts.map((p) => p.whopId).filter(Boolean));

      // 1. Fetch active memberships for this company
      // Using async iterator to automatically fetch all pages
      const membershipsIterator = (client as any).memberships.list({
        company_id: business.whopId,
        statuses: ['active'],
      });

      for await (const membership of membershipsIterator) {
        // 2. Check if it's a usage-based membership
        const productId = membership.product?.id || membership.product_id;
        const isUsageBased = usageWhopIds.has(productId);

        if (!isUsageBased) continue;

        try {
          await this.processMembershipUsage(business, membership);
        } catch (err: any) {
          this.usageLogger.error(
            `Failed to process usage for membership ${membership.id}: ${err.message}`,
          );
        }
      }
    } catch (error: any) {
      this.usageLogger.error(
        `Failed to sync usage based pricing for business ${businessId}: ${error.message}`,
      );
    }
  }

  private async processMembershipUsage(business: any, membership: any) {
    // 0. Only process active and unpaused memberships to match Solifyn/Whop standards
    const isPaused =
      membership.payment_collection_paused === true ||
      membership.paymentCollectionPaused === true ||
      membership.metadata?.payment_collection_paused === 'true' ||
      membership.metadata?.paymentCollectionPaused === 'true';

    if (membership.status !== 'active' || isPaused) {
      this.usageLogger.debug(
        `Membership ${membership.id} is ${membership.status} (paused: ${isPaused}). Skipping usage calculation.`,
      );
      return;
    }

    const planId = membership.plan?.id || membership.plan_id;
    const productId = membership.product?.id || membership.product_id;
    if (!planId || !productId) return;

    // 3. Find the customer in our DB to get their usage events
    // Whop membership.user.id is our customer.whopId
    const customer = await this.prisma.customer.findFirst({
      where: {
        businessId: business.id,
        whopId: membership.user?.id,
      },
    });

    if (!customer) {
      this.usageLogger.warn(
        `Customer not found for Whop user ${membership.user?.id}. Cannot calculate usage.`,
      );
      return;
    }

    // 4. Calculate usage for the current period
    // Current period start is usually membership.current_period_start
    const startDate = new Date(membership.current_period_start * 1000);
    const endDate = new Date(); // To date (now)

    // Find all products/meters associated with this plan
    // We can link them by product id or looking at productMeters
    const product = await this.prisma.product.findFirst({
      where: { whopId: membership.product?.id || membership.product_id },
    });

    if (!product) return;

    const planMeters = await this.prisma.planMeter.findMany({
      where: { planId: planId },
      include: { meter: true },
    });

    let metersToUse = planMeters;
    if (metersToUse.length === 0) {
      const productMeters = await this.prisma.productMeter.findMany({
        where: { productId: product.id },
        include: { meter: true },
      });
      metersToUse = productMeters as any;
    }

    let totalUsageFee = 0;
    const basePrice = Number(product.price);

    for (const pm of metersToUse) {
      const usageResult = await this.metersService.calculateUsage(
        customer.id,
        pm.meterId,
        startDate,
        endDate,
        planId,
      );

      // Find the cost for this specific product
      const productCost = usageResult.costs.find(
        (c) => c.productId === product.id,
      );
      if (productCost) {
        totalUsageFee += productCost.cost;
      }
    }

    const newRenewalPrice = basePrice + totalUsageFee;

    this.usageLogger.log(
      `Calculated usage for Plan ${planId} (Customer ${customer.email}): $${totalUsageFee.toFixed(2)} (Base: $${basePrice})`,
    );

    // If there is a usage fee, charge the customer for this billing period
    if (totalUsageFee > 0) {
      const startDate = new Date(membership.current_period_start * 1000);
      const endDate = new Date();
      await this.chargeUsageForRenewal(business, membership, startDate, endDate);
    }
  }

  /**
   * Calculates usage for the period and charges the customer off-session.
   */
  async chargeUsageForRenewal(business: any, membership: any, startDate: Date, endDate: Date) {
    const planId = membership.plan?.id || membership.plan_id;
    const productId = membership.product?.id || membership.product_id;
    if (!planId || !productId) return;

    // Find customer
    const customer = await this.prisma.customer.findFirst({
      where: {
        businessId: business.id,
        whopId: membership.user?.id,
      },
    });

    if (!customer) {
      this.usageLogger.warn(
        `Customer not found for Whop user ${membership.user?.id}. Cannot charge usage.`,
      );
      return;
    }

    const product = await this.prisma.product.findFirst({
      where: { whopId: productId },
    });

    if (!product) return;

    const planMeters = await this.prisma.planMeter.findMany({
      where: { planId: planId },
      include: { meter: true },
    });

    let metersToUse = planMeters;
    if (metersToUse.length === 0) {
      const productMeters = await this.prisma.productMeter.findMany({
        where: { productId: product.id },
        include: { meter: true },
      });
      metersToUse = productMeters as any;
    }

    let totalUsageFee = 0;

    for (const pm of metersToUse) {
      const usageResult = await this.metersService.calculateUsage(
        customer.id,
        pm.meterId,
        startDate,
        endDate,
        planId,
      );

      const productCost = usageResult.costs.find(
        (c) => c.productId === product.id,
      );
      if (productCost) {
        totalUsageFee += productCost.cost;
      }
    }

    if (totalUsageFee > 0) {
      if (!customer.memberId) {
        this.usageLogger.error(
          `Cannot charge usage fee for membership ${membership.id}: customer has no memberId registered.`
        );
        return;
      }

      const memberId = customer.memberId;
      const client = this.getWhopSdkClient(
        business.whopApiKey,
        process.env.NODE_ENV === 'production',
        business.whopId,
      );

      try {
        const paymentMethods = await client.paymentMethods.list({ member_id: memberId });
        const defaultPaymentMethodId = paymentMethods.data?.[0]?.id;

        if (defaultPaymentMethodId) {
          const paymentResult = await client.payments.create({
            company_id: business.whopId,
            member_id: memberId,
            payment_method_id: defaultPaymentMethodId,
            plan: {
              initial_price: totalUsageFee,
              currency: product.currency.toLowerCase() as any,
              plan_type: 'one_time',
              title: `${product.name} - Usage Charges`,
              product_id: product.whopId || product.id,
            },
            metadata: {
              isUsageCharge: 'true',
              membershipId: membership.id,
            }
          });
          this.usageLogger.log(
            `Successfully charged usage fee of $${totalUsageFee} for membership ${membership.id} (Payment ID: ${paymentResult.id})`
          );
        } else {
          this.usageLogger.warn(
            `No saved payment method found for member ${memberId}. Generating custom payment link instead.`
          );
          // Generate custom checkout session
          const session = await this.checkoutService.createSession(
            product.id,
            1,
            undefined,
            totalUsageFee, // customPrice override representing the usage fee
            customer.email || undefined,
            undefined,
            {
              isUsageCharge: 'true',
              subscriptionId: membership.id,
            }
          );

          if (session.checkout_url && customer.email) {
            await this.mailService.sendPaymentRequestEmail(customer.email, {
              subject: `Action Required: Pay for your usage charges on ${business.title}`,
              title: 'Payment Required: Usage Charges',
              description: `You have usage charges accumulated for ${product.name} on ${business.title}. Please click the button below to complete the secure payment of ${totalUsageFee.toFixed(2)} ${product.currency.toUpperCase()} for your usage fees.`,
              amount: totalUsageFee,
              currency: product.currency,
              checkoutUrl: session.checkout_url,
              customerName: customer.name || 'Subscriber',
              storeName: business.title,
            });
            this.usageLogger.log(`Sent usage payment request email with link: ${session.checkout_url}`);
          }
        }
      } catch (err: any) {
        this.usageLogger.error(
          `Failed to charge usage fee for membership ${membership.id}: ${err.message}`
        );
      }
    }
  }

  /**
   * Resets a plan's renewal price back to its base product price.
   * Can be called with a membership object or specific IDs.
   */
  async resetPlanToFixedPrice(data: {
    planId: string;
    productId: string;
    isUsageBased: boolean;
  }) {
    // No-op: plan prices are immutable in Whop once memberships have sold.
    // Base plan price remains fixed, and usage is charged dynamically via invoices/payments.
    return;
  }
}
