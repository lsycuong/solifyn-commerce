import { Module, forwardRef } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { ProductModule } from '../product/product.module';
import { CollectionModule } from '../collection/collection.module';
import { DiscountModule } from '../discount/discount.module';
import { PrismaService } from '../prisma.service';
import { WebhookModule } from '../webhook/webhook.module';

@Module({
  imports: [
    ProductModule,
    CollectionModule,
    DiscountModule,
    forwardRef(() => WebhookModule),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'solifyn_secret',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [CheckoutController],
  providers: [CheckoutService, PrismaService],
  exports: [CheckoutService],
})
export class CheckoutModule {}
