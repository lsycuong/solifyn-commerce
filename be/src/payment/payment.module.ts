import { Module } from '@nestjs/common';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { PaymentQueryService } from './services/payment-query.service';
import { PaymentRefundService } from './services/payment-refund.service';
import { CustomerAnalyticsService } from './services/analytics/customer-analytics.service';
import { RevenueAnalyticsService } from './services/analytics/revenue-analytics.service';
import { RetentionAnalyticsService } from './services/analytics/retention-analytics.service';
import { SuccessRateAnalyticsService } from './services/analytics/success-rate-analytics.service';
import { PrismaService } from '../prisma.service';
import { UserModule } from '../user/user.module';
import { WebhookModule } from '../webhook/webhook.module';
import { LicenseModule } from '../license/license.module';

@Module({
  imports: [UserModule, WebhookModule, LicenseModule],
  controllers: [PaymentController],
  providers: [
    PaymentService,
    PaymentQueryService,
    PaymentRefundService,
    CustomerAnalyticsService,
    RevenueAnalyticsService,
    RetentionAnalyticsService,
    SuccessRateAnalyticsService,
    PrismaService,
  ],
  exports: [PaymentService],
})
export class PaymentModule {}
