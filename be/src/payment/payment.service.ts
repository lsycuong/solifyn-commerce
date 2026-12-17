import { Injectable } from '@nestjs/common';
import { PaymentQueryService } from './services/payment-query.service';
import { PaymentRefundService } from './services/payment-refund.service';
import { CustomerAnalyticsService } from './services/analytics/customer-analytics.service';
import { RevenueAnalyticsService } from './services/analytics/revenue-analytics.service';
import { RetentionAnalyticsService } from './services/analytics/retention-analytics.service';
import { SuccessRateAnalyticsService } from './services/analytics/success-rate-analytics.service';

@Injectable()
export class PaymentService {
  constructor(
    private readonly queryService: PaymentQueryService,
    private readonly refundService: PaymentRefundService,
    private readonly customerAnalyticsService: CustomerAnalyticsService,
    private readonly revenueAnalyticsService: RevenueAnalyticsService,
    private readonly retentionAnalyticsService: RetentionAnalyticsService,
    private readonly successRateAnalyticsService: SuccessRateAnalyticsService,
  ) {}

  async findAll(businessId: string, query: any) {
    return this.queryService.findAll(businessId, query);
  }

  async findOne(businessId: string, paymentId: string) {
    return this.queryService.findOne(businessId, paymentId);
  }

  async getLineItems(
    businessId: string,
    paymentId: string,
  ) {
    return this.queryService.getLineItems(businessId, paymentId);
  }

  async getLedger(businessId: string, paymentId: string) {
    return this.queryService.getLedger(businessId, paymentId);
  }

  async generateReport(businessId: string, query: any) {
    return this.queryService.generateReport(businessId, query);
  }

  async createRefund(
    userId: string,
    businessId: string,
    body: {
      paymentId: string;
      amount: number;
      isFullRefund: boolean;
      idempotencyKey: string;
      autoRevokeSeats?: boolean;
    },
    meta: { ipAddress?: string; userAgent?: string } = {},
  ) {
    return this.refundService.createRefund(userId, businessId, body, meta);
  }

  async getCustomersSummary(
    businessId: string,
    productId?: string,
    timeframe?: string,
    productType?: string,
    start?: string,
    end?: string,
  ) {
    return this.customerAnalyticsService.getCustomersSummary(
      businessId,
      productId,
      timeframe,
      productType,
      start,
      end,
    );
  }

  async getRevenueBreakdown(
    businessId: string,
    productId?: string,
    productType?: string,
  ) {
    return this.revenueAnalyticsService.getRevenueBreakdown(
      businessId,
      productId,
      productType,
    );
  }

  async getRetention(
    businessId: string,
    productId?: string,
    productType?: string,
  ) {
    return this.retentionAnalyticsService.getRetention(
      businessId,
      productId,
      productType,
    );
  }

  async getSuccessRate(
    businessId: string,
    productId?: string,
    productType?: string,
    timeframe?: string,
    start?: string,
    end?: string,
  ) {
    return this.successRateAnalyticsService.getSuccessRate(
      businessId,
      productId,
      productType,
      timeframe,
      start,
      end,
    );
  }

  async getDiscountsSummary(
    businessId: string,
    productId: string,
  ) {
    return this.queryService.getDiscountsSummary(
      businessId,
      productId,
    );
  }
}
