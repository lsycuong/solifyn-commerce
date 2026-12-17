import { Module, forwardRef } from '@nestjs/common';
import { CustomerController } from './customer.controller';
import { CustomerService } from './customer.service';
import { PrismaService } from '../prisma.service';
import { UserModule } from '../user/user.module';
import { AuthModule } from '../auth/auth.module';
import { MetersModule } from '../meters/meters.module';
import { PaymentModule } from '../payment/payment.module';
import { RefundRequestController } from './refund-request.controller';
import { RefundRequestService } from './refund-request.service';
import { R2Service } from '../utils/r2.service';

@Module({
  imports: [UserModule, forwardRef(() => AuthModule), MetersModule, PaymentModule],
  controllers: [CustomerController, RefundRequestController],
  providers: [CustomerService, PrismaService, RefundRequestService, R2Service],
})
export class CustomerModule {}
