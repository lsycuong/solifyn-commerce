import { Injectable } from '@nestjs/common';
import { WhopClientService } from './whop-client.service';

@Injectable()
export class WhopBillingService extends WhopClientService {
  constructor() {
    super();
  }

  async createCheckoutSession(
    merchantBizId: string,
    price: number,
    currency: string,
    isLive: boolean,
    whopProductId: string,
    planTitle: string,
    options?: any,
  ) {
    const apiKey = process.env.WHOP_API_KEY || '';

    try {
      const client = this.getWhopSdkClient(apiKey, isLive, merchantBizId);

      const payload: any = {
        metadata: options?.metadata || {},
        source_url: options?.source_url || `${process.env.NEXT_PUBLIC_APP_URL}`,
      };

      if (options?.plan_id) {
        payload.plan_id = options.plan_id;
      } else {
        const isRenewal = options?.plan_type === 'renewal';
        const initialPrice = isRenewal ? 0 : price;
        const renewalPrice = isRenewal ? price : 0;

        payload.plan = {
          company_id: merchantBizId,
          product_id: whopProductId,
          title: planTitle,
          plan_type: options?.plan_type || 'one_time',
          initial_price: initialPrice,
          renewal_price: renewalPrice,
          currency: currency.toLowerCase(),
          billing_period: isRenewal ? options?.billing_period || 30 : null,
          trial_period_days: isRenewal ? options?.trial_period_days || null : null,
          expiration_days: isRenewal ? null : (options?.expiration_days || null),
          visibility: 'hidden',
        };

        if (options?.application_fee_percent && Number(options.application_fee_percent) > 0) {
          const appFeeAmount = Math.round((price * Number(options.application_fee_percent)) * 100) / 100;
          if (appFeeAmount > 0) {
            payload.plan.application_fee_amount = appFeeAmount;
          }
        }
      }

      if (options?.customer_email) {
        payload.customer_email = options.customer_email;
      }

      const checkoutConfiguration = await client.checkoutConfigurations.create(payload);
      return checkoutConfiguration;
    } catch (error: any) {
      this.logger.error(`Failed to create checkout session: ${error.message}`);
      throw error;
    }
  }

  async createProduct(
    companyId: string,
    title: string,
    apiKey: string,
    isLive: boolean,
    options?: any,
  ) {
    const client = this.getWhopSdkClient(apiKey, isLive, companyId);

    try {
      return await client.products.create({
        company_id: companyId,
        title: title,
        visibility: options?.visibility || 'visible',
        ...(options?.custom_statement_descriptor
          ? { custom_statement_descriptor: options.custom_statement_descriptor }
          : {}),
      } as any);
    } catch (error: any) {
      this.logger.error(`Failed to create Whop product: ${error.message}`);
      throw error;
    }
  }

  async retrieveProduct(
    whopProductId: string,
    apiKey: string,
    isLive: boolean,
  ) {
    const client = this.getWhopSdkClient(apiKey, isLive);
    return client.products.retrieve(whopProductId);
  }

  async updateProduct(
    whopProductId: string,
    title: string,
    apiKey: string,
    isLive: boolean,
    options?: any,
  ) {
    const client = this.getWhopSdkClient(apiKey, isLive);
    return (client as any).products.update(whopProductId, {
      title,
      ...(options?.custom_statement_descriptor
        ? { custom_statement_descriptor: options.custom_statement_descriptor }
        : {}),
    });
  }

  async createPlan(
    companyId: string,
    productId: string,
    apiKey: string,
    isLive: boolean,
    details: {
      title: string;
      planType: 'renewal' | 'one_time';
      price: number;
      currency: string;
      billingPeriod?: number | null;
      trialPeriodDays?: number | null;
      expirationDays?: number | null;
      description?: string | null;
    },
  ) {
    const client = this.getWhopSdkClient(apiKey, isLive, companyId);
    try {
      const isRenewal = details.planType === 'renewal';
      const initialPrice = isRenewal ? 0 : details.price;
      const renewalPrice = isRenewal ? details.price : 0;

      return await client.plans.create({
        company_id: companyId,
        product_id: productId,
        title: details.title,
        plan_type: details.planType,
        initial_price: initialPrice,
        renewal_price: renewalPrice,
        currency: details.currency.toLowerCase(),
        billing_period: isRenewal ? details.billingPeriod || 30 : null,
        trial_period_days: isRenewal ? details.trialPeriodDays || null : null,
        expiration_days: isRenewal ? null : (details.expirationDays || null),
        description: details.description || undefined,
        visibility: 'hidden', // Quick checkout link only
      } as any);
    } catch (error: any) {
      this.logger.error(`Failed to create Whop plan: ${error.message}`);
      throw error;
    }
  }

  async updatePlan(
    planId: string,
    apiKey: string,
    isLive: boolean,
    details: {
      title?: string;
      price?: number;
      planType?: 'renewal' | 'one_time';
      currency?: string;
      billingPeriod?: number | null;
      trialPeriodDays?: number | null;
      expirationDays?: number | null;
      description?: string | null;
      visibility?: 'visible' | 'hidden' | 'archived' | 'quick_link';
    },
  ) {
    const client = this.getWhopSdkClient(apiKey, isLive);
    try {
      const updateData: any = {};
      if (details.title !== undefined) updateData.title = details.title;
      if (details.description !== undefined) updateData.description = details.description || null;
      if (details.visibility !== undefined) updateData.visibility = details.visibility;

      const isRenewal = details.planType ? details.planType === 'renewal' : false;

      if (details.price !== undefined && details.planType !== undefined) {
        if (isRenewal) {
          updateData.initial_price = 0;
          updateData.renewal_price = details.price;
        } else {
          updateData.initial_price = details.price;
          updateData.renewal_price = 0;
        }
      }
      if (details.currency !== undefined) updateData.currency = details.currency.toLowerCase();
      if (details.billingPeriod !== undefined) updateData.billing_period = details.billingPeriod;
      if (details.trialPeriodDays !== undefined) updateData.trial_period_days = details.trialPeriodDays;
      if (details.expirationDays !== undefined) {
        updateData.expiration_days = isRenewal ? null : details.expirationDays;
      }

      return await (client as any).plans.update(planId, updateData);
    } catch (error: any) {
      this.logger.error(`Failed to update Whop plan: ${error.message}`);
      throw error;
    }
  }
}
