import { Module } from '@nestjs/common';
import { EntitlementService } from './entitlement.service';
import { EntitlementController } from './entitlement.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [EntitlementController],
  providers: [EntitlementService, PrismaService],
  exports: [EntitlementService],
})
export class EntitlementModule {}
