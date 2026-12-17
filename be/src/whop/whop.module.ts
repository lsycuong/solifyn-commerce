import { Global, Module } from '@nestjs/common';
import { WhopService } from './whop.service';
import { WhopClientService } from './services/whop-client.service';
import { WhopBusinessService } from './services/whop-business.service';
import { WhopBillingService } from './services/whop-billing.service';
import { WhopTransactionService } from './services/whop-transaction.service';
import { WhopPayoutService } from './services/whop-payout.service';
import { WhopUsageBillingService } from './services/whop-usage-billing.service';
import { MetersModule } from '../meters/meters.module';
import { PrismaService } from '../prisma.service';
import { CheckoutModule } from '../checkout/checkout.module';

@Global()
@Module({
  imports: [MetersModule, CheckoutModule],
  providers: [
    WhopService,
    WhopClientService,
    WhopBusinessService,
    WhopBillingService,
    WhopTransactionService,
    WhopPayoutService,
    WhopUsageBillingService,
    PrismaService,
  ],
  exports: [
    WhopService,
    WhopClientService,
    WhopBusinessService,
    WhopBillingService,
    WhopTransactionService,
    WhopPayoutService,
    WhopUsageBillingService,
  ],
})
export class WhopModule {}
