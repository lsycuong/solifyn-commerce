import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { CURRENCIES, getCurrencyDivisor } from '../utils/currencies';
import { PLATFORM_PRODUCT_IDS, PLATFORM_PLANS_MAP, PLATFORM_PLANS } from '../billing/plans.config';

import { ProductService } from '../product/product.service';
import { PrismaService } from '../prisma.service';
import { WhopService } from '../whop/whop.service';
import { CollectionService } from '../collection/collection.service';
import { DiscountService } from '../discount/discount.service';
import { generateId } from '../utils/crypto';
import { WebhookPaymentService } from '../webhook/services/webhook-payment.service';
import { FileLogger } from '../utils/file-logger';

export interface CustomerData {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  zipcode?: string;
}

@Injectable()
export class CheckoutService {
  private readonly logger = new FileLogger('Checkout');

  constructor(
    private productService: ProductService,
    private collectionService: CollectionService,
    private prisma: PrismaService,
    private whopService: WhopService,
    private discountService: DiscountService,
    @Inject(forwardRef(() => WebhookPaymentService))
    private webhookPaymentService: WebhookPaymentService,
  ) { }

  private async convertCurrency(
    amount: number,
    from: string,
    to: string,
  ): Promise<number> {
    const fromLower = from.toLowerCase();
    const toLower = to.toLowerCase();
    if (fromLower === toLower) return amount;

    try {
      const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
      const now = new Date();

      const cachedRate = await this.prisma.currencyRate.findUnique({
        where: {
          from_to: { from: fromLower.toUpperCase(), to: toLower.toUpperCase() },
        },
      });

      if (
        cachedRate &&
        now.getTime() - cachedRate.updatedAt.getTime() < SIX_HOURS_MS
      ) {
        return parseFloat((amount * cachedRate.rate).toFixed(2));
      }

      const res = await fetch(
        `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${fromLower}.json`,
      );
      if (!res.ok)
        return cachedRate
          ? parseFloat((amount * cachedRate.rate).toFixed(2))
          : amount;

      const data = await res.json();
      const rate = data?.[fromLower]?.[toLower];
      if (!rate)
        return cachedRate
          ? parseFloat((amount * cachedRate.rate).toFixed(2))
          : amount;

      await this.prisma.currencyRate.upsert({
        where: {
          from_to: { from: fromLower.toUpperCase(), to: toLower.toUpperCase() },
        },
        update: { rate: rate, updatedAt: new Date() },
        create: {
          from: fromLower.toUpperCase(),
          to: toLower.toUpperCase(),
          rate: rate,
        },
      });

      return parseFloat((amount * rate).toFixed(2));
    } catch (error) {
      console.error('[CurrencyConversion] Error:', error);
      return amount;
    }
  }

  async getSession(id: string) {
    let checkout = await (this.prisma as any).checkout.findUnique({
      where: { id: id },
      include: {
        product: true,
        collection: true,
        business: true,
        payment: {
          include: {
            entitlementGrants: true,
          },
        },
      },
    });

    if (!checkout) {
      checkout = await (this.prisma as any).checkout.findUnique({
        where: { whopSessionId: id },
        include: {
          product: true,
          collection: true,
          business: true,
          payment: {
            include: {
              entitlementGrants: true,
            },
          },
        },
      });
    }

    const mapProduct = (p: any) => {
      if (!p) return null;
      const divisor = getCurrencyDivisor(p.currency || 'USD');
      return {
        id: p.whopId || p.id,
        name: p.name,
        price: Number(p.price) / divisor,
        currency: p.currency,
        description: p.description || undefined,
        status: p.status,
        imageUrl: p.imageUrl || undefined,
        taxCategory: p.taxCategory || undefined,
        pricingType: p.pricingType,
        discount: p.discount ? Number(p.discount) / divisor : undefined,
        hasLicenseKey: p.hasLicenseKey,
        hasDigitalDelivery: p.hasDigitalDelivery,
        isTaxInclusive: p.isTaxInclusive,
        billingPeriod: p.billingPeriod ?? undefined,
        trialPeriodDays: p.trialPeriodDays ?? undefined,
        expirationDays: p.expirationDays ?? undefined,
        statementDescriptor: p.statementDescriptor || undefined,
        payWhatYouWant: p.payWhatYouWant,
        metadata: p.metadata || undefined,
        customFields: p.customFields || undefined,
        stock: p.stock ?? undefined,
        activationLimit: p.activationLimit ?? undefined,
        isListed: p.isListed,
        createdAt: p.createdAt?.toISOString(),
        updatedAt: p.updatedAt?.toISOString(),
        isPermanentlyDeleted: p.isPermanentlyDeleted,
        brandId: p.brandId || undefined,
        digitalLink: p.digitalLink || undefined,
        instructions: p.instructions || undefined,
        activationMessage: p.activationMessage || undefined,
        expiryHours: p.expiryHours ?? undefined,
        businessId: p.businessId,
        hasGithubAccess: p.hasGithubAccess,
        githubRepo: p.githubRepo || undefined,
        githubPermission: p.githubPermission || undefined,
      };
    };

    const getPlatformProduct = (productId: string) => {
      const plan = PLATFORM_PLANS.find(
        (p) =>
          (p.whopProductId && p.whopProductId === productId) ||
          p.id === productId ||
          p.id.toUpperCase() === productId.toUpperCase(),
      );
      if (!plan) return null;
      return {
        id: plan.whopProductId || plan.id,
        name: `${plan.name} Plan Upgrade`,
        price: plan.price,
        currency: 'USD',
        description: `Upgrade to Solifyn ${plan.name} Tier`,
        features: plan.features,
      };
    };

    if (checkout) {
      let status = checkout.status;
      if (status === 'pending' || status === 'PENDING') {
        const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
        if (new Date(checkout.createdAt) < fifteenMinutesAgo) {
          status = 'expired';
        }
      }

      // checkout.amount is stored as BigInt subunit-cents in DB.
      // Divide by getCurrencyDivisor to produce float dollar for outbound API/JSON (I-4).
      const checkoutDivisor = getCurrencyDivisor(checkout.currency || 'usd');

      return {
        id: checkout.id,
        price: Number(checkout.amount) / checkoutDivisor,
        currency: checkout.currency,
        storeName: checkout.business?.title || 'Merchant',
        status:
          status === 'completed' || status === 'COMPLETED'
            ? checkout.payment?.status || 'succeeded'
            : status.toLowerCase(),
        billingAddress: checkout.customerData,
        customFields: checkout.customFields,
        customerEmail: checkout.customerEmail,
        session_id: checkout.whopSessionId,
        paymentId: checkout.paymentId,
        product: checkout.product
          ? mapProduct(checkout.product)
          : (checkout.productId ? getPlatformProduct(checkout.productId) : null),
        entitlementGrants: checkout.payment?.entitlementGrants || [],
        environment: process.env.NODE_ENV === 'production' ? 'production' : 'sandbox',
        createdAt: checkout.createdAt.toISOString(),
      };
    }

    const payment = await (this.prisma as any).payment.findUnique({
      where: { id },
      include: {
        business: true,
        entitlementGrants: true,
      },
    });

    if (!payment) return { error: 'Session not found' };

    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    if (payment.status === 'pending' && payment.createdAt < fifteenMinutesAgo) {
      return { error: 'Checkout session has expired' };
    }

    let productDetails: ReturnType<typeof mapProduct> = null;
    if (payment.whopProductId) {
      const dbProduct = await this.prisma.product.findFirst({
        where: {
          OR: [{ id: payment.whopProductId }, { whopId: payment.whopProductId }],
        },
      });
      if (dbProduct) {
        productDetails = mapProduct(dbProduct);
      }
    }

    return {
      id: payment.id,
      // payment.amount is stored as BigInt subunit-cents in DB.
      // Divide by getCurrencyDivisor to produce float dollar for outbound API/JSON (I-4).
      price: Number(payment.amount) / getCurrencyDivisor(payment.currency || 'usd'),
      currency: payment.currency,
      storeName: payment.business?.title || 'Merchant',
      status: payment.status,
      checkoutUrl: payment.checkoutUrl,
      billingAddress: payment.billingAddress,
      customFields: payment.customFields,
      customerEmail: payment.customerEmail,
      paymentId: payment.id,
      session_id: (payment as any).items?.whopSessionId,
      product: productDetails || (payment.whopProductId ? getPlatformProduct(payment.whopProductId) : null),
      entitlementGrants: payment.entitlementGrants || [],
      environment: process.env.NODE_ENV === 'production' ? 'production' : 'sandbox',
      createdAt: payment.createdAt.toISOString(),
    };
  }

  async getPricePreview(
    productId: string,
    targetCurrency: string,
    discountPercent: number = 0,
    quantity: number = 1,
    customPrice?: number,
    addonsStr?: string,
  ) {
    const cleanId = productId.replace(/\s+/g, '');
    const product = await this.productService.findAnyById(cleanId);

    // product.price is stored as BigInt subunit-cents in DB — convert to float dollar
    const productCurrencyDivisor = getCurrencyDivisor(product.currency || 'usd');
    let basePricePerUnit = Number(product.price) / productCurrencyDivisor;
    if (
      product.payWhatYouWant &&
      customPrice &&
      customPrice >= basePricePerUnit
    ) {
      basePricePerUnit = customPrice;
    }

    let subtotal = basePricePerUnit * quantity;

    if (addonsStr) {
      const addonsFromDb = await this.prisma.productAddon.findMany({
        where: { parentProductId: product.id },
        include: { addonProduct: true }
      });
      const addonsConfig = addonsFromDb.map((a: any) => ({
        productId: a.addonProduct.whopId || a.addonProduct.id,
        // priceOverride is also stored as BigInt subunit-cents
        priceOverride: a.priceOverride !== null ? Number(a.priceOverride) / productCurrencyDivisor : null,
        minQuantity: a.minQuantity,
        maxQuantity: a.maxQuantity,
      }));
      const parts = addonsStr.split(',');
      for (const part of parts) {
        const [addonId, qtyStr] = part.split(':');
        if (addonId && qtyStr) {
          const addonQty = Math.max(0, parseInt(qtyStr) || 0);
          if (addonQty > 0) {
            const config = addonsConfig.find((a: any) => a.productId === addonId);
            if (config) {
              const addonProduct = await this.productService.findAnyById(addonId);
              if (addonProduct) {
                // addonProduct.price is also BigInt subunit-cents
                const addonDivisor = getCurrencyDivisor(addonProduct.currency || product.currency || 'usd');
                let addonPrice = config.priceOverride !== undefined && config.priceOverride !== null
                  ? config.priceOverride // already converted above
                  : Number(addonProduct.price) / addonDivisor;
                if (addonProduct.currency && product.currency && addonProduct.currency.toLowerCase() !== product.currency.toLowerCase()) {
                  addonPrice = await this.convertCurrency(addonPrice, addonProduct.currency, product.currency);
                }
                subtotal += addonPrice * addonQty;
              }
            }
          }
        }
      }
    }

    const discountAmount = subtotal * (discountPercent / 100);
    const baseAfterDiscount = subtotal - discountAmount;
    const convertedPrice = await this.convertCurrency(
      baseAfterDiscount,
      product.currency || 'usd',
      targetCurrency,
    );
    return {
      originalPrice: baseAfterDiscount,
      originalCurrency: (product.currency || 'usd').toUpperCase(),
      convertedPrice,
      convertedCurrency: targetCurrency.toUpperCase(),
    };
  }

  async createSession(
    productId: string,
    quantity: number = 1,
    discountCode?: string,
    customPrice?: number,
    customerEmail?: string,
    checkoutData?: any,
    customFields?: any,
    aff?: string,
    checkoutId?: string,
    _meta?: { ip?: string; userAgent?: string },
  ) {
    const requestSnapshot = {
      productId,
      quantity,
      discountCode: discountCode || null,
      customPrice: customPrice ?? null,
      customerEmail: customerEmail ? `${customerEmail.slice(0, 3)}***` : null,
      customFields: customFields ?? null,
      checkoutData: checkoutData ?? null,
      aff: aff || null,
      checkoutId: checkoutId || null,
      ip: _meta?.ip || null,
      userAgent: _meta?.userAgent || null,
    };
    if (checkoutId) {
      const existingCheckout = await (this.prisma as any).checkout.findUnique({
        where: { id: checkoutId },
      });
      if (existingCheckout) {
        const wasEmailLocked = (existingCheckout.customFields as any)?.isEmailLocked === true;
        if (wasEmailLocked && customerEmail && existingCheckout.customerEmail.toLowerCase() !== customerEmail.toLowerCase()) {
          throw new BadRequestException('Email modification is disabled for this session.');
        }
      }
    }

    const cleanId = productId.replace(/\s+/g, '');
    const product = await this.productService.findAnyById(cleanId);
    const platformApiKey = process.env.WHOP_API_KEY || '';
    const isLive = platformApiKey.startsWith('apik_o') || (process.env.NODE_ENV === 'production' && !platformApiKey.startsWith('apik_n'));
    const finalCurrency = product.currency || 'usd';
    // Divisor converts cents<->float for this currency (e.g. USD=100, JPY=1, KWD=1000)
    const currDivisor = getCurrencyDivisor(finalCurrency);

    let affiliateBusinessId: string | null = null;
    if (aff) {
      const affBiz = await this.prisma.business.findUnique({
        where: { partnerCode: aff },
      });
      if (affBiz && affBiz.id !== product.businessId) {
        if (customerEmail) {
          const promoterOwner = await this.prisma.user.findUnique({
            where: { id: affBiz.userId },
            select: { email: true },
          });
          if (promoterOwner && promoterOwner.email.toLowerCase() === customerEmail.toLowerCase()) {
            throw new BadRequestException('Self-referral is not allowed');
          }
        }

        const conn = await this.prisma.affiliateConnection.findFirst({
          where: {
            businessId: product.businessId,
            affiliateBusinessId: affBiz.id,
            status: 'ACTIVE',
          },
        });
        if (conn) {
          affiliateBusinessId = affBiz.id;
        }
      }
    }

    // product.price is stored as BigInt subunit-cents — convert to float dollar for Whop API
    let basePriceFromProduct = Number(product.price) / currDivisor;
    if (
      product.payWhatYouWant &&
      customPrice &&
      customPrice >= basePriceFromProduct
    ) {
      basePriceFromProduct = customPrice;
    }

    // subtotal is in float dollars (e.g. 23.56 for $23.56 USD)
    let subtotal = basePriceFromProduct * quantity;

    // Validate and process selected addons
    const addonsFromDb = await this.prisma.productAddon.findMany({
      where: { parentProductId: product.id },
      include: { addonProduct: true }
    });
    const addonsConfig = addonsFromDb.map((a: any) => ({
      productId: a.addonProduct.whopId || a.addonProduct.id,
      priceOverride: a.priceOverride !== null ? Number(a.priceOverride) : null,
      minQuantity: a.minQuantity,
      maxQuantity: a.maxQuantity,
    }));
    const selectedAddons = [...(customFields?.selectedAddons || [])];

    // Auto-prefill any addons with minQuantity > 0 if not explicitly selected/passed
    for (const config of addonsConfig) {
      if (config.minQuantity > 0) {
        const existing = selectedAddons.find(a => a.productId === config.productId);
        if (!existing) {
          selectedAddons.push({
            productId: config.productId,
            quantity: config.minQuantity
          });
        }
      }
    }

    for (const selected of selectedAddons) {
      const config = addonsConfig.find((a: any) => a.productId === selected.productId);
      if (!config) {
        throw new BadRequestException(`Product ${selected.productId} is not a valid addon for this subscription.`);
      }



      const minQty = config.minQuantity || 0;
      const maxQty = config.maxQuantity;
      if (selected.quantity < minQty) {
        throw new BadRequestException(`Quantity for addon ${selected.productId} is below the minimum limit of ${minQty}.`);
      }
      if (maxQty !== undefined && maxQty !== null && selected.quantity > maxQty) {
        throw new BadRequestException(`Quantity for addon ${selected.productId} exceeds the maximum limit of ${maxQty}.`);
      }

      const addonProduct = await this.productService.findAnyById(selected.productId);
      if (!addonProduct) {
        throw new NotFoundException(`Addon product ${selected.productId} not found.`);
      }

      // Check billing period matching
      if (addonProduct.pricingType === 'renewal' || addonProduct.pricingType === 'usage_based') {
        if (product.pricingType !== 'renewal') {
          throw new BadRequestException(`Cannot attach subscription addon to a non-renewal subscription product.`);
        }
        if (addonProduct.billingPeriod !== product.billingPeriod) {
          throw new BadRequestException(`Addon product ${selected.productId} billing period must match main subscription.`);
        }
      }

      let addonUnitPrice = 0;
      if (config.priceOverride !== undefined && config.priceOverride !== null) {
        addonUnitPrice = Number(config.priceOverride) / currDivisor;
      } else {
        const addonDivisor = getCurrencyDivisor(addonProduct.currency || finalCurrency);
        let baseAddonPrice = Number(addonProduct.price) / addonDivisor;
        if (addonProduct.currency && finalCurrency && addonProduct.currency.toLowerCase() !== finalCurrency.toLowerCase()) {
          baseAddonPrice = await this.convertCurrency(baseAddonPrice, addonProduct.currency, finalCurrency);
        }
        addonUnitPrice = baseAddonPrice;
      }

      subtotal += addonUnitPrice * selected.quantity;
    }

    if (product.discount && !product.payWhatYouWant) {
      const discountPercent = Number(product.discount) / currDivisor;
      subtotal = subtotal * (1 - discountPercent / 100);
    }

    if (discountCode) {
      const businessId = product.businessId;
      const validation = await this.discountService.validateDiscount(
        businessId,
        discountCode,
      );
      if (validation.valid && validation.discount) {
        const discount = validation.discount;
        if (discount.type === 'percentage') {
          // discount.amount is already divided by 100 on the backend, divide by 100 to get ratio (e.g. 10 / 100 = 0.1)
          subtotal = subtotal * (1 - discount.amount / 100);
        } else {
          // discount.amount is already a float dollar value from validation.
          // Convert exchange rate to finalCurrency directly.
          const discountFloatInOrigCurrency = Number(discount.amount);
          const discountFloat = await this.convertCurrency(
            discountFloatInOrigCurrency,
            discount.currency || 'USD',
            finalCurrency,
          );
          subtotal = Math.max(0, subtotal - discountFloat);
        }
        // Atomically increment usage counter to prevent overshooting usageLimit
        await this.discountService.incrementUsage(discount.id);
      }
    }

    // Ensure we save the resolved selectedAddons back into customFields
    if (customFields) {
      customFields.selectedAddons = selectedAddons;
    } else {
      customFields = { selectedAddons };
    }

    const finalPrice = subtotal; // float dollar (e.g. 23.56 for $23.56 USD)
    // Validate amount using currency-aware subunit (e.g. JPY: 1000 yen * 1 = 1000, USD: 23.56 * 100 = 2356)
    const amountInCents = Math.round(finalPrice * currDivisor);

    if (isNaN(amountInCents) || amountInCents < 0)
      throw new BadRequestException('Invalid product price configuration.');

    if ((product.isFree || amountInCents === 0) && (!customerEmail || !customerEmail.trim())) {
      throw new BadRequestException('Email is required for free checkouts.');
    }

    // Amount to store in DB as BigInt subunit-cents
    const amountBigInt = BigInt(amountInCents);

    const business = await this.prisma.business.findUnique({
      where: { id: product.businessId },
      include: { user: true },
    });
    const user = business?.user;
    if (!user)
      throw new NotFoundException('User not found for this product.');

    if (business?.status === 'deleted') {
      throw new ForbiddenException({
        error: 'BUSINESS_NOT_FOUND_ON_WHOP',
        message: 'The associated business was deleted on Whop.',
      });
    }

    const isPlatformProduct =
      (product.whopId ? PLATFORM_PRODUCT_IDS.has(product.whopId) : false) ||
      PLATFORM_PRODUCT_IDS.has(product.id);

    let appFeePercent = 0.026;
    if (isPlatformProduct) {
      appFeePercent = 0;
    } else {
      const planId = business?.plan || 'STARTER';
      const planConfig = PLATFORM_PLANS_MAP.get(planId);
      const percent = planConfig ? planConfig.feePercent : 0.026;
      const flat = planConfig ? planConfig.appFeeFlat : 0.15;

      const totalFee = (percent * finalPrice) + flat;
      appFeePercent = finalPrice > 0 ? totalFee / finalPrice : percent;
    }

    try {
      // Log full request context after product is resolved so businessId is available
      this.logger.log(
        `[CHECKOUT_CREATE] productId="${productId}" businessId="${product.businessId}" ` +
        `email="${customerEmail ? customerEmail.slice(0, 3) + '***' : 'n/a'}" qty=${quantity} ` +
        `ip="${_meta?.ip || 'n/a'}" userAgent="${_meta?.userAgent || 'n/a'}"`,
      );

      if (product.isFree || amountInCents === 0) {
        const checkoutSessionId = 'sess_free_' + generateId();
        const checkoutId = generateId('chk');
        const checkout = await (this.prisma as any).checkout.create({
          data: {
            id: checkoutId,
            whopSessionId: checkoutSessionId,
            businessId: product.businessId,
            productId: product.id,
            planId: product.whopPlanId || null,
            customerEmail: customerEmail || '',
            customerData: checkoutData || null,
            customFields: customFields || null,
            amount: 0n,
            currency: finalCurrency,
            discountCode: discountCode || null,
            status: 'PENDING',
            affiliateBusinessId,
          },
        });

        const mockWhopPaymentId = 'pay_free_' + generateId();
        const mockPaymentData = {
          id: mockWhopPaymentId,
          checkout_configuration_id: checkoutSessionId,
          product: {
            id: product.whopId || product.id,
            title: product.name,
          },
          total: 0,
          subtotal: 0,
          currency: finalCurrency,
          user: {
            id: 'usr_free_mock',
            email: customerEmail || '',
            name: customerEmail ? customerEmail.split('@')[0] : 'Customer',
            username: customerEmail ? customerEmail.split('@')[0] : 'customer',
          },
          membership: {
            id: 'mem_free_mock_' + generateId(),
            status: 'active',
          },
          payment_method_type: 'free',
          billing_address: checkoutData || null,
          billing_reason: 'one_time',
          paid_at: new Date().toISOString(),
          status: 'completed',
        };

        const mockBody = {
          action: 'payment.succeeded',
          data: mockPaymentData,
        };

        await this.webhookPaymentService.handlePayment(
          mockBody,
          'payment.succeeded',
          mockPaymentData,
          product.businessId,
          business,
        );

        return {
          id: checkout.id,
          status: 'completed',
          isFree: true,
        };
      }

      const trialPeriodDays = customFields?.trialPeriodDaysOverride !== undefined
        ? customFields.trialPeriodDaysOverride
        : product.trialPeriodDays;

      const hasCustomizations =
        quantity !== 1 ||
        (selectedAddons && selectedAddons.length > 0) ||
        !!discountCode ||
        (product.payWhatYouWant && customPrice && customPrice > Number(product.price)) ||
        customFields?.trialPeriodDaysOverride !== undefined ||
        !!product.discount;

      const merchantBizId = isPlatformProduct
        ? this.whopService.getParentCompanyId(isLive)
        : (business.whopId || '');

      const session = await this.whopService.createCheckoutSession(
        merchantBizId,
        finalPrice,
        finalCurrency,
        isLive,
        product.whopId || '',
        product.name,
        {
          application_fee_percent: appFeePercent,
          plan_type: product.pricingType,
          billing_period: product.billingPeriod,
          trial_period_days: trialPeriodDays,
          expiration_days: product.expirationDays,
          plan_id: hasCustomizations ? undefined : (product.whopPlanId || undefined),
        },
      );

      const checkout = await (this.prisma as any).checkout.create({
        data: {
          whopSessionId: session.id,
          businessId: product.businessId,
          productId: product.id,
          planId: product.whopPlanId || null,
          customerEmail: customerEmail || '',
          customerData: checkoutData || null,
          customFields: customFields || null,
          // amount must be stored as BigInt subunit-cents
          amount: amountBigInt,
          currency: finalCurrency,
          discountCode: discountCode || null,
          status: 'PENDING',
          affiliateBusinessId,
        },
      });

      return {
        id: checkout.id,
        session_id: session.id,
        checkout_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/checkout/${isLive ? '' : 'test/'}${product.whopId || product.id}?checkout_id=${checkout.id}`,
      };
    } catch (error: any) {
      // Log full request context on any checkout error for debugging
      this.logger.error(
        `[CHECKOUT_CREATE_FAILED] request=${JSON.stringify(requestSnapshot)} error="${error?.message}"`,
        error?.stack,
      );
      throw new BadRequestException(error.message);
    }
  }

  async getSupportedCurrencies() {
    return CURRENCIES.map((c) => ({ label: c.label, value: c.code }));
  }

  async createCollectionSession(
    collectionId: string,
    quantity: number = 1,
    discountCode?: string,
    aff?: string,
    customFields?: any,
  ) {
    const platformApiKey = process.env.WHOP_API_KEY || '';
    const isLive = platformApiKey.startsWith('apik_o') || (process.env.NODE_ENV === 'production' && !platformApiKey.startsWith('apik_n'));
    // Use findAnyById which includes minimal merchant context (whopId, applicationFeePercent)
    const collection = await this.collectionService.findAnyById(collectionId);

    let affiliateBusinessId: string | null = null;
    if (aff) {
      const affBiz = await this.prisma.business.findUnique({
        where: { partnerCode: aff },
      });
      if (affBiz && affBiz.id !== collection.businessId) {
        const conn = await this.prisma.affiliateConnection.findFirst({
          where: {
            businessId: collection.businessId,
            affiliateBusinessId: affBiz.id,
            status: 'ACTIVE',
          },
        });
        if (conn) {
          affiliateBusinessId = affBiz.id;
        }
      }
    }

    // Products are now flat: each entry IS the product with quantity directly on it
    // Products from collection have price as BigInt subunit-cents — convert to float dollar
    // Currency comes from the first product in the collection
    const collectionCurrency = (collection.products || [])[0]?.currency || 'usd';
    const collectionDivisor = getCurrencyDivisor(collectionCurrency);

    let totalPrice = (collection.products || []).reduce((acc: number, entry: any) => {
      if (!entry) return acc;
      const entryDivisor = getCurrencyDivisor(entry.currency || collectionCurrency);
      // entry.price is BigInt subunit-cents — convert to float dollar
      // entry.discount is also BigInt subunit-cents for fixed, or basis points for percentage
      // Here discount on collection product is assumed to be a percentage ratio (0.0-1.0 from DB)
      const priceFloat = Number(entry.price) / entryDivisor;
      const discountRatio = Number(entry.discount || 0); // assumed 0.0-1.0 ratio stored on CollectionProduct
      const discountedPrice = priceFloat * (1 - discountRatio);
      return acc + discountedPrice * (entry.quantity || 1);
    }, 0);

    // Process collection addons
    const selectedAddons = [...(customFields?.selectedAddons || [])];

    // Auto-prefill collection addons with minQuantity > 0
    for (const entry of collection.products || []) {
      const addonsConfig = entry?.addons || [];
      for (const config of addonsConfig) {
        if (config.minQuantity > 0) {
          const existing = selectedAddons.find(a => a.productId === config.productId);
          if (!existing) {
            selectedAddons.push({
              productId: config.productId,
              quantity: config.minQuantity
            });
          }
        }
      }
    }

    for (const selected of selectedAddons) {
      let addonConfig: any = null;
      let parentProduct: any = null;
      for (const entry of collection.products || []) {
        const addonsConfig = entry?.addons || [];
        const config = addonsConfig.find((a: any) => a.productId === selected.productId);
        if (config) {
          addonConfig = config;
          parentProduct = entry;
          break;
        }
      }

      if (!addonConfig || !parentProduct) {
        throw new BadRequestException(`Product ${selected.productId} is not a valid addon for any product in this collection.`);
      }



      const minQty = addonConfig.minQuantity || 0;
      const maxQty = addonConfig.maxQuantity;
      if (selected.quantity < minQty) {
        throw new BadRequestException(`Quantity for addon ${selected.productId} is below the minimum limit of ${minQty}.`);
      }
      if (maxQty !== undefined && maxQty !== null && selected.quantity > maxQty) {
        throw new BadRequestException(`Quantity for addon ${selected.productId} exceeds the maximum limit of ${maxQty}.`);
      }

      const addonProduct = await this.productService.findAnyById(selected.productId);
      if (!addonProduct) {
        throw new NotFoundException(`Addon product ${selected.productId} not found.`);
      }

      if (addonProduct.pricingType === 'renewal' || addonProduct.pricingType === 'usage_based') {
        if (parentProduct.pricingType !== 'renewal') {
          throw new BadRequestException(`Cannot attach subscription addon to a non-renewal subscription product.`);
        }
        if (addonProduct.billingPeriod !== parentProduct.billingPeriod) {
          throw new BadRequestException(`Addon product ${selected.productId} billing period must match main subscription.`);
        }
      }

      let addonUnitPrice = 0;
      if (addonConfig.priceOverride !== undefined && addonConfig.priceOverride !== null) {
        addonUnitPrice = Number(addonConfig.priceOverride) / getCurrencyDivisor(parentProduct.currency || collectionCurrency);
      } else {
        const addonDivisor = getCurrencyDivisor(addonProduct.currency || collectionCurrency);
        let baseAddonPrice = Number(addonProduct.price) / addonDivisor;
        if (addonProduct.currency && collectionCurrency && addonProduct.currency.toLowerCase() !== collectionCurrency.toLowerCase()) {
          baseAddonPrice = await this.convertCurrency(baseAddonPrice, addonProduct.currency, collectionCurrency);
        }
        addonUnitPrice = baseAddonPrice;
      }

      totalPrice += addonUnitPrice * selected.quantity;
    }

    totalPrice = totalPrice * quantity;

    if (discountCode) {
      const businessId = collection.businessId;
      const validation = await this.discountService.validateDiscount(
        businessId,
        discountCode,
      );
      if (validation.valid && validation.discount) {
        const discount = validation.discount;
        if (discount.type === 'percentage') {
          // discount.amount is already divided by 100 on the backend, divide by 100 to get ratio (e.g. 10 / 100 = 0.1)
          totalPrice = totalPrice * (1 - discount.amount / 100);
        } else {
          // discount.amount is already a float dollar value from validation.
          // Convert exchange rate to collectionCurrency directly.
          const discountFloatInOrigCurrency = Number(discount.amount);
          const discountFloat = await this.convertCurrency(
            discountFloatInOrigCurrency,
            discount.currency || 'USD',
            collectionCurrency,
          );
          totalPrice = Math.max(0, totalPrice - discountFloat);
        }
        // Atomically increment usage counter
        await this.discountService.incrementUsage(discount.id);
      }
    }

    // Ensure we save the resolved selectedAddons back into customFields
    if (customFields) {
      customFields.selectedAddons = selectedAddons;
    } else {
      customFields = { selectedAddons };
    }

    // Products are flat — currency is from the first product entry
    const currency = collectionCurrency;

    // Compute BigInt subunit-cents for DB storage
    const collectionAmountBigInt = BigInt(Math.round(totalPrice * collectionDivisor));

    // user is now a clean flat object on collection (not nested under business)
    const user = (collection as any).user;
    const whopBizId = user?.whopId;
    let appFeePercent = 0.026;
    const planId = user?.plan || 'STARTER';
    const planConfig = PLATFORM_PLANS_MAP.get(planId);
    const percent = planConfig ? planConfig.feePercent : 0.026;
    const flat = planConfig ? planConfig.feeFlat : 0.35;

    const totalFee = (percent * totalPrice) + flat;
    appFeePercent = totalPrice > 0 ? totalFee / totalPrice : percent;

    const session = await this.whopService.createCheckoutSession(
      whopBizId || '',
      totalPrice,
      currency,
      isLive,
      '',
      collection.name,
      {
        plan_type: 'one_time',
        source_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/collection/${collectionId}`,
        application_fee_percent: appFeePercent,
      },
    );

    const checkout = await (this.prisma as any).checkout.create({
      data: {
        whopSessionId: session.id,
        businessId: collection.businessId,
        collectionId: collection.id,
        customFields: customFields || null,
        // amount must be stored as BigInt subunit-cents
        amount: collectionAmountBigInt,
        currency: currency,
        discountCode: discountCode || null,
        status: 'PENDING',
        affiliateBusinessId,
      },
    });

    return {
      id: checkout.id,
      session_id: session.id,
      checkout_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/checkout/${isLive ? '' : 'test/'}collection/${collection.id}?checkout_id=${checkout.id}`,
    };
  }

  async createCartSession(
  ) {
    throw new BadRequestException(
      'Checkout currently unavailable: Transitioning to partner payment gateway.',
    );
  }

  async createSetupConfiguration(
    companyId: string,
    currency: string = 'usd',
    retryPaymentId?: string,
    membershipId?: string,
    planId?: string,
  ) {
    const platformApiKey = process.env.WHOP_API_KEY || '';
    const isLive = platformApiKey.startsWith('apik_o') || (process.env.NODE_ENV === 'production' && !platformApiKey.startsWith('apik_n'));
    const business = await this.prisma.business.findFirst({
      where: {
        OR: [{ id: companyId }, { whopId: companyId }],
      },
    });
    if (!business || !business.whopApiKey) {
      throw new NotFoundException('Business not found or not configured with Whop API Key');
    }
    if (business.status === 'deleted') {
      throw new ForbiddenException({
        error: 'BUSINESS_NOT_FOUND_ON_WHOP',
        message: 'The associated business was deleted on Whop.',
      });
    }

    try {
      const client = this.whopService.getWhopSdkClient(business.whopApiKey, isLive);

      const metadata: Record<string, string> = {};
      if (retryPaymentId) metadata.retry_payment_id = retryPaymentId;
      if (membershipId) metadata.membership_id = membershipId;
      if (planId) metadata.plan_id = planId;

      const checkoutConfiguration = await client.checkoutConfigurations.create({
        company_id: business.whopId,
        mode: 'setup',
        currency: currency.toLowerCase() as any,
        metadata,
      });

      return {
        id: checkoutConfiguration.id,
        purchase_url: checkoutConfiguration.purchase_url,
        redirect_url: checkoutConfiguration.redirect_url,
      };
    } catch (error: any) {
      console.error('[CheckoutService] Failed to create setup checkout configuration:', error);
      throw new BadRequestException(error.message || 'Failed to create setup checkout configuration');
    }
  }
}
