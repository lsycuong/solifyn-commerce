import {
  Injectable,
  NotFoundException,
  BadRequestException,
  HttpException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { WhopBusinessService } from '../whop/services/whop-business.service';
import { LicenseService } from '../license/license.service';
import { RedisService } from '../redis/redis.service';
import { CheckoutService } from '../checkout/checkout.service';
import { MailService } from '../mail/mail.service';
import { upsertMembership } from './utils/membership-sync';
import { getCurrencyDivisor } from '../utils/currencies';

export interface ResolvedAddon {
  productId: string;
  name: string;
  imageUrl: string | null;
  quantity: number;
}

@Injectable()
export class SubscriptionService {
  constructor(
    private prisma: PrismaService,
    private whopBusinessService: WhopBusinessService,
    private licenseService: LicenseService,
    private redis: RedisService,
    private checkoutService: CheckoutService,
    private mailService: MailService,
  ) { }

  private mapSubscription(m: any, planPriceMap?: Map<string, number>) {
    if (!m) return null;
    const planId = m.plan?.id || m.plan_id || m.plan;
    let amount = m.amount;
    const divisor = getCurrencyDivisor(m.currency || 'USD');
    if (planPriceMap && planId && planPriceMap.has(planId)) {
      amount = planPriceMap.get(planId);
    } else if (amount === undefined) {
      amount = m.price !== undefined && m.price !== null ? Number(m.price) / divisor : 0;
    }
    return {
      id: m.id,
      status: m.status,
      amount: amount,
      created_at: m.created_at || m.createdAt || null,
      joined_at: m.joined_at || m.joinedAt || null,
      updated_at: m.updated_at || m.updatedAt || null,
      manage_url: m.manage_url || m.manageUrl || null,
      member: m.member ? { id: m.member.id || m.member } : null,
      user: m.user
        ? {
          id: m.user.id || m.user,
          username: m.user.username || null,
          name: m.user.name || null,
          email: m.user.email || null,
        }
        : null,
      renewal_period_start:
        m.renewal_period_start || m.renewalPeriodStart || null,
      renewal_period_end: m.renewal_period_end || m.renewalPeriodEnd || null,
      cancel_at_period_end:
        m.cancel_at_period_end ?? m.cancelAtPeriodEnd ?? false,
      cancel_option: m.cancel_option || m.cancelOption || null,
      cancellation_reason:
        m.cancellation_reason || m.cancellationReason || null,
      canceled_at: m.canceled_at || m.canceledAt || null,
      currency: m.currency || null,
      company: m.company
        ? {
          id: m.company.id || m.company,
          title: m.company.title || null,
        }
        : null,
      plan: m.plan
        ? {
          id: m.plan.id || m.plan,
          metadata: m.plan.metadata || {},
        }
        : null,
      promo_code: m.promo_code || m.promoCode || null,
      product: m.product
        ? {
          id: m.product.id || m.product,
          title: m.product.title || null,
          metadata: m.product.metadata || {},
        }
        : null,
      license_key: m.license_key || m.licenseKey || null,
      metadata: m.metadata || {},
      payment_collection_paused:
        m.payment_collection_paused ?? m.paymentCollectionPaused ?? false,
      checkout_configuration_id:
        m.checkout_configuration_id || m.checkoutConfigurationId || null,
      price: m.price !== undefined && m.price !== null ? Number(m.price) / divisor : null,
      type: m.type || null,
      customerId: m.customerId || m.customer_id || null,
    };
  }

  private formatPrismaMembershipToWhop(m: any) {
    if (!m) return null;
    return {
      id: m.id,
      status: m.status,
      created_at: m.createdAt,
      joined_at: m.joinedAt,
      updated_at: m.updatedAt,
      manage_url: m.manageUrl,
      member: m.memberId ? { id: m.memberId } : null,
      user: m.userId ? {
        id: m.userId,
        username: m.username,
        name: m.name,
        email: m.email
      } : null,
      renewal_period_start: m.renewalPeriodStart,
      renewal_period_end: m.renewalPeriodEnd,
      cancel_at_period_end: m.cancelAtPeriodEnd,
      cancel_option: m.cancelOption,
      cancellation_reason: m.cancellationReason,
      canceled_at: m.canceledAt,
      currency: m.currency,
      company: m.companyId ? { id: m.companyId, title: m.companyTitle } : null,
      plan: m.planId ? { id: m.planId, metadata: m.planMetadata || {} } : null,
      promo_code: m.promoCodeId ? { id: m.promoCodeId } : null,
      product: m.productId ? { id: m.productId, title: m.productTitle, metadata: m.productMetadata || {} } : null,
      license_key: m.licenseKey,
      metadata: m.metadata || {},
      payment_collection_paused: m.paymentCollectionPaused,
      checkout_configuration_id: m.checkoutConfigurationId,
      price: m.price,
      type: m.type,
      customerId: m.customerId,
    };
  }

  async getSubscriptions(
    userId: string,
    businessId: string,
    customerId: string,
    query: any = {},
  ) {
    const customer = await this.prisma.customer.findFirst({
      where: {
        OR: [{ id: customerId }, { whopId: customerId }],
        businessId,
      },
    });
    if (!customer || !customer.whopId) return { items: [], total_count: 0 };

    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });

    if (!business || (business.userId !== userId && business.ownerUserId !== userId)) {
      return { items: [], total_count: 0 };
    }

    if (!business.whopApiKey) return { items: [], total_count: 0 };

    const isLive = process.env.NODE_ENV === 'production';

    try {
      const { statuses, page, limit, search = '' } = query;
      const defaultStatuses = [
        'trialing',
        'active',
        'past_due',
        'canceled',
        'expired',
        'unresolved',
        'drafted',
        'canceling',
      ];

      const where: any = {
        businessId,
        customerId: customer.id,
      };

      if (statuses) {
        where.status = { in: statuses.split(',') };
      } else {
        where.status = { in: defaultStatuses };
      }

      if (search) {
        const s = search.toLowerCase();
        where.OR = [
          { id: { contains: s, mode: 'insensitive' } },
          { productTitle: { contains: s, mode: 'insensitive' } },
        ];
      }

      const totalCount = await this.prisma.membership.count({ where });

      const items = await this.prisma.membership.findMany({
        where,
        orderBy: { joinedAt: 'desc' },
        skip: page && limit ? (parseInt(page) - 1) * parseInt(limit) : undefined,
        take: limit ? parseInt(limit) : undefined,
      });

      const plans = await this.prisma.plan.findMany({
        where: { product: { businessId } },
        select: { id: true, price: true, currency: true },
      });
      // plan.price is BigInt subunit-cents in DB. Divide by divisor for float dollar (I-4).
      const planPriceMap = new Map(plans.map((p: any) => {
        const divisor = getCurrencyDivisor(p.currency || 'USD');
        return [p.id, Number(p.price) / divisor];
      }));

      return {
        items: items.map((item) => this.mapSubscription(this.formatPrismaMembershipToWhop(item), planPriceMap)),
        total_count: totalCount,
      };
    } catch (error) {
      console.error('Failed to get subscriptions:', error);
      return { items: [], total_count: 0 };
    }
  }

  async getAllSubscriptions(
    userId: string,
    businessId: string,
    query: any = {},
  ) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });

    if (!business || (business.userId !== userId && business.ownerUserId !== userId)) {
      return { items: [], total_count: 0 };
    }

    if (!business.whopApiKey) return { items: [], total_count: 0 };

    try {
      const { statuses, page, limit, search = '' } = query;
      const defaultStatuses = [
        'trialing',
        'active',
        'past_due',
        'canceled',
        'expired',
        'unresolved',
        'drafted',
        'canceling',
      ];

      const where: any = {
        businessId,
      };

      if (statuses) {
        where.status = { in: statuses.split(',') };
      } else {
        where.status = { in: defaultStatuses };
      }

      if (search) {
        const s = search.toLowerCase();
        where.OR = [
          { id: { contains: s, mode: 'insensitive' } },
          { productTitle: { contains: s, mode: 'insensitive' } },
          { username: { contains: s, mode: 'insensitive' } },
          { email: { contains: s, mode: 'insensitive' } },
        ];
      }

      const totalCount = await this.prisma.membership.count({ where });

      const items = await this.prisma.membership.findMany({
        where,
        orderBy: { joinedAt: 'desc' },
        skip: page && limit ? (parseInt(page) - 1) * parseInt(limit) : undefined,
        take: limit ? parseInt(limit) : undefined,
      });

      const plans = await this.prisma.plan.findMany({
        where: { product: { businessId } },
        select: { id: true, price: true, currency: true },
      });
      // plan.price is BigInt subunit-cents in DB. Divide by divisor for float dollar (I-4).
      const planPriceMap = new Map(plans.map((p: any) => {
        const divisor = getCurrencyDivisor(p.currency || 'USD');
        return [p.id, Number(p.price) / divisor];
      }));

      return {
        items: items.map((item) => this.mapSubscription(this.formatPrismaMembershipToWhop(item), planPriceMap)),
        total_count: totalCount,
      };
    } catch (error) {
      console.error('Failed to get all subscriptions:', error);
      return { items: [], total_count: 0 };
    }
  }

  async subscriptionAction(
    userId: string,
    businessId: string,
    subscriptionId: string,
    action: string,
    data?: any,
  ) {
    // ── Idempotency and distributed locking checks ──
    let cacheKey = '';
    let lockKey = '';

    if (data?.idempotencyKey) {
      cacheKey = `idempotency:sub_action:${data.idempotencyKey}`;
      lockKey = `lock:sub_action:${data.idempotencyKey}`;

      // Check for cached response first to deduplicate execution
      const cachedResponse = await this.redis.get<any>(cacheKey);
      if (cachedResponse) {
        return cachedResponse;
      }

      // Concurrency lock: set a 10s timeout to prevent double-clicks
      const lockAcquired = await this.redis.incr(lockKey, 10);
      if (lockAcquired > 1) {
        throw new BadRequestException('Another request with this idempotency key is already being processed');
      }
    }

    try {
      const business = await this.prisma.business.findUnique({
        where: { id: businessId },
      });

      if (!business || (business.userId !== userId && business.ownerUserId !== userId)) {
        throw new NotFoundException('Business not found or access denied');
      }

      if (!business.whopApiKey)
        throw new NotFoundException('Whop API Key not found');

      const isLive = process.env.NODE_ENV === 'production';
      const apiKey = business.whopApiKey;

      // ── IDOR Scope Guard: Validate that subscription belongs to this business ──
      const localPayment = await this.prisma.payment.findFirst({
        where: { businessId, membershipId: subscriptionId },
      });

      if (!localPayment) {
        try {
          const membership = await this.whopBusinessService.retrieveMembership(
            subscriptionId,
            business.whopApiKey,
            isLive,
          );
          const productWhopId = membership?.product?.id || membership?.product_id;
          const productExists = await this.prisma.product.findFirst({
            where: {
              businessId,
              OR: [{ id: productWhopId || '' }, { whopId: productWhopId || '' }],
            },
          });
          if (!productExists) {
            throw new ForbiddenException('Access denied: Subscription belongs to a different business');
          }
        } catch (err: any) {
          if (err instanceof ForbiddenException) throw err;
          throw new ForbiddenException('Access denied: Subscription verification failed');
        }
      }

      let result: any;
      switch (action) {
        case 'add_free_days':
          result = await this.whopBusinessService.addFreeDays(
            subscriptionId,
            data.free_days,
            apiKey,
            isLive,
          );
          break;
        case 'cancel':
          result = await this.whopBusinessService.cancelMembership(
            subscriptionId,
            apiKey,
            isLive,
            data.cancellation_mode,
          );
          break;
        case 'pause':
          result = await this.whopBusinessService.pauseMembership(
            subscriptionId,
            apiKey,
            isLive,
            data.void_payments,
          );
          await this.licenseService.suspendByMembershipId(subscriptionId).catch((err) => {
            console.error(`[SubscriptionService] Failed to suspend license for ${subscriptionId} manually:`, err);
          });
          break;
        case 'resume':
          result = await this.whopBusinessService.resumeMembership(
            subscriptionId,
            apiKey,
            isLive,
          );
          await this.licenseService.resumeByMembershipId(subscriptionId).catch((err) => {
            console.error(`[SubscriptionService] Failed to resume license for ${subscriptionId} manually:`, err);
          });
          break;
        case 'uncancel':
          result = await this.whopBusinessService.uncancelMembership(
            subscriptionId,
            apiKey,
            isLive,
          );
          await this.licenseService.resumeByMembershipId(subscriptionId).catch((err) => {
            console.error(`[SubscriptionService] Failed to resume license for ${subscriptionId} on uncancel manually:`, err);
          });
          break;
        case 'adjust_seats':
          const seatResult = await this.adjustSeats(
            businessId,
            subscriptionId,
            data.addonProductId,
            data.newQuantity,
            data.prorationType ?? 'do_not_bill',
          );

          if (cacheKey) {
            await this.redis.set(cacheKey, seatResult, 86400); // cache for 24h
          }
          return seatResult;
        default:
          throw new BadRequestException('Invalid action');
      }

      if (result) {
        await upsertMembership(this.prisma, result, businessId).catch((err) => {
          console.error(`[SubscriptionService] Failed to sync updated membership ${subscriptionId} after action:`, err);
        });
      }

      const mappedResult = this.mapSubscription(result);
      if (cacheKey && mappedResult) {
        await this.redis.set(cacheKey, mappedResult, 86400); // cache for 24h
      }
      return mappedResult;
    } catch (err: any) {
      if (err.status && err.error?.error) {
        const whopError = err.error.error;
        const message = whopError.message || 'An error occurred with Whop API';

        if (err.status === 400) {
          throw new BadRequestException(message);
        } else if (err.status === 401) {
          throw new UnauthorizedException(message);
        } else if (err.status === 403) {
          throw new ForbiddenException(message);
        } else if (err.status === 404) {
          throw new NotFoundException(message);
        } else {
          throw new HttpException(message, err.status);
        }
      }
      if (err.status) {
        const message = err.message || 'An error occurred with Whop API';
        throw new HttpException(message, err.status);
      }
      throw err;
    } finally {
      if (lockKey) {
        await this.redis.del(lockKey);
      }
    }
  }

  async getSubscriptionDetails(
    userId: string,
    businessId: string,
    subscriptionId: string,
  ) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });

    if (!business || (business.userId !== userId && business.ownerUserId !== userId)) {
      throw new NotFoundException('Business not found or access denied');
    }

    if (!business.whopApiKey) {
      throw new NotFoundException('Whop API Key not found');
    }

    const isLive = process.env.NODE_ENV === 'production';
    try {
      let membership = await this.prisma.membership.findFirst({
        where: { id: subscriptionId, businessId },
      });

      if (!membership) {
        console.log(`[SubscriptionService] Membership ${subscriptionId} not found locally. Fetching from Whop as fallback.`);
        const whopMembership = await this.whopBusinessService.retrieveMembership(
          subscriptionId,
          business.whopApiKey,
          isLive,
        );
        membership = await upsertMembership(this.prisma, whopMembership, businessId);
      }

      const whopFormatted: any = this.formatPrismaMembershipToWhop(membership);

      const plans = await this.prisma.plan.findMany({
        where: { product: { businessId } },
        select: { id: true, price: true, currency: true },
      });
      // plan.price is BigInt subunit-cents in DB. Divide by divisor for float dollar (I-4).
      const planPriceMap = new Map(plans.map((p: any) => {
        const divisor = getCurrencyDivisor(p.currency || 'USD');
        return [p.id, Number(p.price) / divisor];
      }));
      const mapped = this.mapSubscription(whopFormatted, planPriceMap);

      // Fetch related payments from local database where membershipId matches
      const payments = await this.prisma.payment.findMany({
        where: {
          businessId,
          membershipId: subscriptionId,
        },
        include: {
          checkout: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      // Find the product related to this subscription to extract its metadata (addons, meters, etc.)
      const productWhopId = whopFormatted.product?.id || whopFormatted.product_id;
      const product = await this.prisma.product.findFirst({
        where: {
          businessId,
          OR: [{ id: productWhopId }, { whopId: productWhopId }],
        },
        include: {
          productMeters: {
            include: {
              meter: true,
            },
          },
        },
      });

      if (!product) {
        throw new ForbiddenException('Access denied: Subscription belongs to a different business');
      }

      // Resolve plan type based on plan associated with membership
      const planId = whopFormatted.plan?.id || whopFormatted.plan_id;
      let planType = 'renewal';
      if (product && product.pricingType === 'usage_based') {
        planType = 'usage_based';
      } else if (planId) {
        const planFromDb = await this.prisma.plan.findUnique({
          where: { id: planId },
        });
        if (planFromDb) {
          planType = planFromDb.planType;
        } else if (product && product.pricingType) {
          planType = product.pricingType;
        } else {
          planType = whopFormatted.renewal_period_end || whopFormatted.renewalPeriodEnd ? 'renewal' : 'one_time';
        }
      }

      if (mapped) {
        (mapped as any).planType = planType;
        if (!mapped.plan) {
          mapped.plan = {
            id: planId || '',
            metadata: {},
          };
        }
        (mapped.plan as any).planType = planType;
      }

      // Resolve purchased addons details (names and images) from the latest payment checkout custom fields
      const purchasedAddons: ResolvedAddon[] = [];
      const latestPayment = payments[0];
      if (latestPayment?.checkout?.customFields) {
        const customFields = (typeof latestPayment.checkout.customFields === 'string'
          ? JSON.parse(latestPayment.checkout.customFields)
          : latestPayment.checkout.customFields) as Record<string, unknown> | null;
        const selectedAddons = (customFields?.selectedAddons || []) as {
          productId: string;
          name?: string;
          quantity: number;
        }[];
        if (selectedAddons.length > 0) {
          const addonProductIds = selectedAddons.map((a) => a.productId);
          const addonProducts = await this.prisma.product.findMany({
            where: {
              businessId,
              OR: [
                { id: { in: addonProductIds } },
                { whopId: { in: addonProductIds } },
              ],
            },
            select: {
              id: true,
              whopId: true,
              name: true,
              imageUrl: true,
            },
          });
          const addonProductMap = new Map<string, { id: string; whopId: string | null; name: string; imageUrl: string | null }>();
          for (const ap of addonProducts) {
            if (ap.id) addonProductMap.set(ap.id, ap);
            if (ap.whopId) addonProductMap.set(ap.whopId, ap);
          }
          for (const selected of selectedAddons) {
            const ap = addonProductMap.get(selected.productId);
            purchasedAddons.push({
              productId: selected.productId,
              name: ap?.name || selected.name || 'Add-on',
              imageUrl: ap?.imageUrl || null,
              quantity: selected.quantity,
            });
          }
        }
      }

      const cleanMetadata = { ...(product?.metadata as any || {}) };
      if (cleanMetadata.addons) delete cleanMetadata.addons;

      return {
        subscription: mapped,
        payments,
        purchasedAddons,
        product: product
          ? {
            id: product.id,
            name: product.name,
            // product.price is BigInt subunit-cents in DB. Divide by divisor for outbound float dollar (I-4).
            price: Number(product.price) / getCurrencyDivisor(product.currency || 'USD'),
            currency: product.currency,
            metadata: cleanMetadata,
            pricingType: product.pricingType,
            productMeters: product.productMeters,
          }
          : null,
      };
    } catch (error: any) {
      console.error('Failed to get subscription details:', error);
      throw new NotFoundException(error.message || 'Subscription not found');
    }
  }

  private async adjustSeats(
    businessId: string,
    subscriptionId: string,
    addonProductId: string,
    newQuantity: number,
    prorationType: 'prorated_immediately' | 'full_immediately' | 'difference_immediately' | 'do_not_bill',
  ) {
    if (!addonProductId) {
      throw new BadRequestException('addonProductId is required');
    }
    if (typeof newQuantity !== 'number' || newQuantity < 0) {
      throw new BadRequestException('newQuantity must be a non-negative number');
    }

    return await this.prisma.$transaction(async (tx) => {
      // 1. Find the latest payment and checkout for this subscription
      const payment = await tx.payment.findFirst({
        where: { businessId, membershipId: subscriptionId },
        orderBy: { createdAt: 'desc' },
      });

      if (!payment) {
        throw new NotFoundException('No payment found for this subscription');
      }

      // Acquire pessimistic row lock on payment row to serialize operations on this subscription
      await tx.$queryRaw`SELECT id FROM payments WHERE id = ${payment.id} FOR UPDATE`;

      const paymentWithCheckout = await tx.payment.findUnique({
        where: { id: payment.id },
        include: { checkout: true },
      });

      if (!paymentWithCheckout?.checkout?.customFields) {
        throw new BadRequestException('No checkout data associated with this subscription');
      }

      // Acquire pessimistic row lock on checkout row to serialize customFields updates
      const checkoutId = paymentWithCheckout.checkout.id;
      await tx.$queryRaw`SELECT id FROM checkouts WHERE id = ${checkoutId} FOR UPDATE`;

      const customFields = (typeof paymentWithCheckout.checkout.customFields === 'string'
        ? JSON.parse(paymentWithCheckout.checkout.customFields)
        : paymentWithCheckout.checkout.customFields) as Record<string, unknown>;

      const selectedAddons = (customFields.selectedAddons ?? []) as {
        productId: string;
        name?: string;
        quantity: number;
        originalQuantity?: number;
        adjustedQuantity?: number;
        refundedQuantity?: number;
      }[];

      // 2. Find or create the addon entry in selectedAddons
      const existingEntry = selectedAddons.find((a) => a.productId === addonProductId);
      const oldQuantity = existingEntry?.quantity ?? 0;
      const quantityDelta = newQuantity - oldQuantity;

      // 3. Resolve addon product price (strict check: cannot be permanently deleted)
      const addonProduct = await tx.product.findFirst({
        where: {
          businessId,
          OR: [{ id: addonProductId }, { whopId: addonProductId }],
          isPermanentlyDeleted: false,
        },
      });
      if (!addonProduct) {
        throw new NotFoundException(`Addon product ${addonProductId} not found or has been deleted`);
      }
      // addonProduct.price is stored as BigInt subunit-cents in DB.
      // Whop API expects float dollar values (e.g. 23.56 for $23.56 USD).
      // Convert to float dollar by dividing by currency divisor.
      const addonCurrDivisor = getCurrencyDivisor(addonProduct.currency || 'usd');
      const seatUnitPrice = Number(addonProduct.price ?? 0) / addonCurrDivisor;

      // 4. Compute cost impact based on prorationType
      let costImpact = 0;

      if (prorationType !== 'do_not_bill' && quantityDelta !== 0) {
        // Helper to extract nested value by path
        const findNestedValue = (obj: any, keys: string[]): any => {
          if (!obj || typeof obj !== 'object') return undefined;
          let current = obj;
          for (const key of keys) {
            if (current && typeof current === 'object' && key in current) {
              current = current[key];
            } else {
              return undefined;
            }
          }
          return current;
        };

        // Helper to parse Whop date (handles numbers and strings)
        const parseWhopDate = (val: any): Date | null => {
          if (!val) return null;
          if (typeof val === 'number') {
            return new Date(val * 1000);
          }
          if (typeof val === 'string') {
            if (/^\d+$/.test(val)) {
              return new Date(parseInt(val, 10) * 1000);
            }
            const d = new Date(val);
            if (!isNaN(d.getTime())) return d;
          }
          return null;
        };

        // Helper to try paths for start and end dates
        const getNestedWhopDate = (raw: any, startOrEnd: 'start' | 'end'): Date | null => {
          if (!raw) return null;

          const startPaths = [
            ['renewal_period_start'],
            ['renewalPeriodStart'],
            ['membership', 'renewal_period_start'],
            ['membership', 'renewalPeriodStart'],
            ['data', 'renewal_period_start'],
            ['data', 'membership', 'renewal_period_start'],
            ['current_period_start'],
            ['membership', 'current_period_start'],
            ['data', 'membership', 'current_period_start'],
          ];

          const endPaths = [
            ['renewal_period_end'],
            ['renewalPeriodEnd'],
            ['membership', 'renewal_period_end'],
            ['membership', 'renewalPeriodEnd'],
            ['data', 'renewal_period_end'],
            ['data', 'membership', 'renewal_period_end'],
            ['current_period_end'],
            ['membership', 'current_period_end'],
            ['data', 'membership', 'current_period_end'],
          ];

          const paths = startOrEnd === 'start' ? startPaths : endPaths;
          for (const path of paths) {
            const val = findNestedValue(raw, path);
            if (val !== undefined && val !== null) {
              const parsed = parseWhopDate(val);
              if (parsed) return parsed;
            }
          }
          return null;
        };

        // Attempt to read cycle info from the payment's rawWhopData or fallback to 30-day month
        const billingPeriodDays: number = (() => {
          try {
            const raw = payment?.rawWhopData;
            const start = getNestedWhopDate(raw, 'start');
            const end = getNestedWhopDate(raw, 'end');
            if (start && end) {
              const ms = end.getTime() - start.getTime();
              return Math.ceil(ms / (1000 * 60 * 60 * 24));
            }
          } catch { /* ignore */ }
          return 30;
        })();

        const remainingDays: number = (() => {
          try {
            const raw = payment?.rawWhopData;
            const end = getNestedWhopDate(raw, 'end');
            if (end) {
              const ms = end.getTime() - Date.now();
              return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
            }
          } catch { /* ignore */ }
          return billingPeriodDays;
        })();

        // Robust temporal and float division safeguards
        const finalDays = Math.max(1, billingPeriodDays);
        const pricePerDay = seatUnitPrice / finalDays;
        const cappedRemainingDays = Math.min(finalDays, remainingDays);

        switch (prorationType) {
          case 'prorated_immediately':
            // Charge/credit only for remaining days in current cycle
            costImpact = pricePerDay * cappedRemainingDays * quantityDelta;
            break;
          case 'full_immediately':
            // Charge the full period price regardless of where we are in cycle
            costImpact = seatUnitPrice * quantityDelta;
            break;
          case 'difference_immediately':
            // Same as prorated for simplicity (closest match for our system)
            costImpact = pricePerDay * cappedRemainingDays * quantityDelta;
            break;
          default:
            costImpact = 0;
        }
      }

      // 5. Update the selectedAddons array
      if (existingEntry) {
        existingEntry.adjustedQuantity = (existingEntry.adjustedQuantity ?? 0) + quantityDelta;
        existingEntry.quantity = newQuantity;
        // Clear temporary restoration fields so that mid-cycle adjustments set the new paid renewal baseline
        delete existingEntry.originalQuantity;
        delete existingEntry.refundedQuantity;
      } else {
        selectedAddons.push({
          productId: addonProductId,
          name: addonProduct.name,
          quantity: newQuantity,
          adjustedQuantity: newQuantity,
        });
      }

      // Remove the addon entry if newQuantity === 0
      const updatedAddons = newQuantity === 0
        ? selectedAddons.filter((a) => a.productId !== addonProductId)
        : selectedAddons;

      // 6. Save updated snapshot
      await tx.checkout.update({
        where: { id: paymentWithCheckout.checkout.id },
        data: {
          customFields: {
            ...customFields,
            selectedAddons: updatedAddons,
          } as Parameters<typeof tx.checkout.update>[0]['data']['customFields'],
        },
      });

      // 7. Update License activationLimit
      const license = await tx.license.findFirst({
        where: {
          productId: addonProduct.id,
          paymentId: payment.whopId,
          status: 'SOLD',
        },
      });

      // Also try finding license associated with the subscription's main product
      const mainProductLicense = await tx.license.findFirst({
        where: {
          paymentId: payment.whopId,
          status: 'SOLD',
        },
      });

      const targetLicense = license ?? mainProductLicense;

      if (targetLicense) {
        const currentLimit = targetLicense.activationLimit !== null ? targetLicense.activationLimit : 0;
        const newLimit = Math.max(0, currentLimit + quantityDelta);
        await tx.license.update({
          where: { id: targetLicense.id },
          data: { activationLimit: newLimit },
        });
      }

      // 8. Handle immediate billing/refund impact via Whop Payments/Refunds
      if (costImpact !== 0) {
        try {
          const business = await tx.business.findUnique({
            where: { id: businessId },
          });

          if (business && business.whopApiKey) {
            const isLive = process.env.NODE_ENV === 'production';
            const client = this.whopBusinessService.getWhopSdkClient(
              business.whopApiKey,
              isLive,
              business.whopId,
            );

            if (costImpact > 0) {
              // Upgrade: charge immediately
              const email = payment.customerEmail || '';
              const customer = email ? await tx.customer.findFirst({
                where: { businessId, email },
              }) : null;
              const memberId = customer?.memberId;

              if (memberId) {
                // List payment methods
                const paymentMethods = await client.paymentMethods.list({ member_id: memberId });
                const defaultPaymentMethodId = paymentMethods.data?.[0]?.id;

                if (defaultPaymentMethodId) {
                  // Charge automatically
                  const chargeRes = await client.payments.create({
                    company_id: business.whopId,
                    member_id: memberId,
                    payment_method_id: defaultPaymentMethodId,
                    plan: {
                      initial_price: costImpact,
                      currency: addonProduct.currency.toLowerCase() as any,
                      plan_type: 'one_time',
                      title: `${addonProduct.name} - Seat Upgrade Charge`,
                      product_id: addonProduct.whopId || addonProduct.id,
                    },
                    metadata: {
                      isAddonCharge: 'true',
                      membershipId: subscriptionId,
                      adjustmentType: 'upgrade',
                    }
                  });
                  console.log(`[SubscriptionService] Successfully charged $${costImpact} for upgrading seats on subscription ${subscriptionId} (Payment ID: ${chargeRes.id})`);
                } else {
                  console.warn(`[SubscriptionService] No saved payment method for member ${memberId}. Generating custom payment link instead.`);
                  // Generate custom checkout session
                  const session = await this.checkoutService.createSession(
                    addonProduct.id,
                    quantityDelta,
                    undefined,
                    undefined,
                    payment.customerEmail || undefined,
                    undefined,
                    {
                      isAddonCharge: 'true',
                      subscriptionId: subscriptionId,
                      newQuantity: newQuantity,
                    }
                  );

                  if (session.checkout_url && payment.customerEmail) {
                    await this.mailService.sendPaymentRequestEmail(payment.customerEmail, {
                      subject: `Action Required: Pay for your seat adjustment on ${business.title}`,
                      title: 'Payment Required: Seat Adjustment',
                      description: `You recently upgraded your seats for ${addonProduct.name} on ${business.title} to ${newQuantity} seats. Please click the button below to complete the secure payment of ${costImpact.toFixed(2)} ${addonProduct.currency.toUpperCase()} for the seat upgrade.`,
                      amount: costImpact,
                      currency: addonProduct.currency,
                      checkoutUrl: session.checkout_url,
                      customerName: payment.customerName || 'Subscriber',
                      storeName: business.title,
                    });
                    console.log(`[SubscriptionService] Sent payment request email with link: ${session.checkout_url}`);
                  }
                }
              }
            } else if (costImpact < 0) {
              // Downgrade: refund immediately
              const refundAmount = Math.abs(costImpact);
              if (payment.whopId) {
                const refundRes = await client.payments.refund(payment.whopId, {
                  partial_amount: refundAmount,
                });
                console.log(`[SubscriptionService] Successfully refunded $${refundAmount} for downgrading seats on subscription ${subscriptionId} (Refund ID: ${refundRes.id})`);
              }
            }
          }
        } catch (whopErr: any) {
          console.error(
            `[SubscriptionService] Failed to process seat adjustment charge/refund for subscription ${subscriptionId}:`,
            whopErr.message || whopErr
          );
        }
      }

      // 9. Send Subscription Plan Changed Email
      const business = await tx.business.findUnique({
        where: { id: businessId },
      });
      if (business && business.notifyOnSubscriptionPlanChanged && payment.customerEmail) {
        this.mailService.sendSubscriptionPlanChanged(payment.customerEmail, {
          customerName: payment.customerName || 'Subscriber',
          storeName: business.title || 'Our Store',
          productName: addonProduct.name || 'Subscription Addon',
          changes: `Seat quantity adjusted from ${oldQuantity} to ${newQuantity} seats.`,
        }).catch(err => console.error('Failed to send subscription plan changed email:', err));
      }

      return {
        success: true,
        subscriptionId,
        addonProductId,
        oldQuantity,
        newQuantity,
        quantityDelta,
        prorationType,
        costImpact: Math.round(costImpact * 100) / 100,
        currency: addonProduct.currency,
      };
    });
  }
}
