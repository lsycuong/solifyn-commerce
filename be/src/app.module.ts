import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { ProductModule } from './product/product.module';
import { CheckoutModule } from './checkout/checkout.module';
import { RedisModule } from './redis/redis.module';
import { CollectionModule } from './collection/collection.module';
import { MailModule } from './mail/mail.module';
import { PaymentModule } from './payment/payment.module';
import { RefundModule } from './refund/refund.module';
import { DisputeModule } from './dispute/dispute.module';
import { BrandModule } from './brand/brand.module';
import { BusinessModule } from './business/business.module';
import { BalanceModule } from './balance/balance.module';
import { PayoutModule } from './payout/payout.module';
import { DiscountModule } from './discount/discount.module';
import { WhopModule } from './whop/whop.module';
import { CheckoutLinkModule } from './checkout-link/checkout-link.module';
import { WebhookModule } from './webhook/webhook.module';
import { DigitalFileModule } from './digital-file/digital-file.module';
import { BullModule } from '@nestjs/bullmq';
import { R2Service } from './utils/r2.service';
import { CustomerModule } from './customer/customer.module';
import { SubscriptionModule } from './subscription/subscription.module';
import { MetersModule } from './meters/meters.module';
import { AddonModule } from './addon/addon.module';
import { GithubModule } from './github/github.module';
import { DiscordModule } from './discord/discord.module';
import { FramerModule } from './framer/framer.module';
import { EntitlementModule } from './entitlement/entitlement.module';

import { CommunityModule } from './community/community.module';
import { DeveloperModule } from './developer/developer.module';
import { LicenseModule } from './license/license.module';
import { TeamModule } from './team/team.module';
import { NotificationModule } from './notification/notification.module';
import { RecoveryModule } from './recovery/recovery.module';
import { PartnerModule } from './partner/partner.module';
import { AffiliateModule } from './affiliate/affiliate.module';
import { TicketModule } from './ticket/ticket.module';
import { BillingModule } from './billing/billing.module';
import { ChatModule } from './chat/chat.module';

import { RequestContextMiddleware } from './utils/request-context.middleware';
import { AuditContextInterceptor } from './utils/audit-context.interceptor';
import { AllExceptionsFilter } from './utils/all-exceptions.filter';


@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        // Default: lenient limit for authenticated dashboard API calls
        name: 'default',
        ttl: 60000,
        limit: 10000,
      },
      {
        // Strict: tighter limit for unauthenticated public endpoints
        name: 'strict',
        ttl: 60000,
        limit: 5000,
      },
    ]),
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    }),
    AuthModule,
    UserModule,
    ProductModule,
    CheckoutModule,
    RedisModule,
    CollectionModule,
    MailModule,
    PaymentModule,
    RefundModule,
    DisputeModule,
    BrandModule,
    BusinessModule,
    BalanceModule,
    PayoutModule,
    DiscountModule,
    WhopModule,
    CheckoutLinkModule,
    WebhookModule,
    DigitalFileModule,
    CustomerModule,
    SubscriptionModule,
    MetersModule,
    CommunityModule,
    DeveloperModule,
    LicenseModule,
    TeamModule,
    NotificationModule,
    RecoveryModule,
    PartnerModule,
    AffiliateModule,
    AddonModule,
    GithubModule,
    DiscordModule,
    TicketModule,
    BillingModule,
    ChatModule,
    FramerModule,
    EntitlementModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    PrismaService,
    R2Service,
    // Global rate limiting — applies to every route across all modules
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    // Global audit trail request context interceptor
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditContextInterceptor,
    },
    // Global exception filter for robust log-to-file capability
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}
