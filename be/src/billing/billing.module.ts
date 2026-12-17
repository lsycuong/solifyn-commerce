import { Module, forwardRef } from '@nestjs/common';
import { BillingController } from './billing.controller';
import { CheckoutModule } from '../checkout/checkout.module';
import { PrismaService } from '../prisma.service';

@Module({
  imports: [forwardRef(() => CheckoutModule)],
  controllers: [BillingController],
  providers: [PrismaService],
  exports: [],
})
export class BillingModule {}


