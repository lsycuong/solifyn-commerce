import { Module } from '@nestjs/common';
import { CheckoutLinkController } from './checkout-link.controller';
import { CheckoutLinkService } from './checkout-link.service';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [CheckoutLinkController],
  providers: [CheckoutLinkService, PrismaService],
})
export class CheckoutLinkModule {}
