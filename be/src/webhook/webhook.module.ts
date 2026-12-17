import { Module, forwardRef } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { WebhookController } from './webhook.controller';
import { WebhookService } from './webhook.service';
import { WebhookPaymentService } from './services/webhook-payment.service';
import { WebhookRefundService } from './services/webhook-refund.service';
import { WebhookDisputeService } from './services/webhook-dispute.service';
import { WebhookPayoutService } from './services/webhook-payout.service';
import { WebhookMembershipService } from './services/webhook-membership.service';
import { WebhookProcessor } from './webhook.processor';
import { PrismaService } from '../prisma.service';
import { MailModule } from '../mail/mail.module';
import { ProductModule } from '../product/product.module';
import { LicenseModule } from '../license/license.module';
import { NotificationModule } from '../notification/notification.module';
import { RecoveryModule } from '../recovery/recovery.module';
import { SvixService } from './svix.service';
import { CheckoutModule } from '../checkout/checkout.module';
import { GithubModule } from '../github/github.module';
import { DiscordModule } from '../discord/discord.module';
import { OperationalWebhookController } from './operational-webhook.controller';
import { OperationalWebhookService } from './services/operational-webhook.service';

@Module({
  imports: [
    MailModule,
    ProductModule,
    LicenseModule,
    NotificationModule,
    RecoveryModule,
    forwardRef(() => CheckoutModule),
    GithubModule,
    forwardRef(() => DiscordModule),
    BullModule.registerQueue({
      name: 'webhook-processing',
    }),
  ],
  controllers: [WebhookController, OperationalWebhookController],
  providers: [
    WebhookService,
    WebhookPaymentService,
    WebhookRefundService,
    WebhookDisputeService,
    WebhookPayoutService,
    WebhookMembershipService,
    WebhookProcessor,
    PrismaService,
    SvixService,
    OperationalWebhookService,
  ],
  exports: [SvixService, WebhookRefundService, OperationalWebhookService, WebhookPaymentService],
})
export class WebhookModule {}
