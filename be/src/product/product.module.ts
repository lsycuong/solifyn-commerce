import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductQueryService } from './services/product-query.service';
import { ProductMutationService } from './services/product-mutation.service';
import { ProductController } from './product.controller';
import { LicenseModule } from '../license/license.module';
import { PrismaService } from '../prisma.service';

@Module({
  imports: [LicenseModule],
  providers: [
    ProductService,
    ProductQueryService,
    ProductMutationService,
    PrismaService,
  ],
  controllers: [ProductController],
  exports: [ProductService, LicenseModule],
})
export class ProductModule {}
