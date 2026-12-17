import { Module } from '@nestjs/common';
import { SubscriptionController } from './subscription.controller';
import { SubscriptionService } from './subscription.service';
import { PrismaService } from '../prisma.service';
import { UserModule } from '../user/user.module';
import { CheckoutModule } from '../checkout/checkout.module';
import { LicenseModule } from '../license/license.module';
import { RenewalRetryService } from './renewal-retry.service';

@Module({
  imports: [UserModule, CheckoutModule, LicenseModule],
  controllers: [SubscriptionController],
  providers: [SubscriptionService, PrismaService, RenewalRetryService],
})
export class SubscriptionModule {}
