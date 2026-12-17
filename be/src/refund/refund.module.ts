import { Module } from '@nestjs/common';
import { RefundController } from './refund.controller';
import { RefundService } from './refund.service';
import { PrismaService } from '../prisma.service';
import { UserModule } from '../user/user.module';
import { WhopModule } from '../whop/whop.module';

@Module({
  imports: [UserModule, WhopModule],
  controllers: [RefundController],
  providers: [RefundService, PrismaService],
  exports: [RefundService],
})
export class RefundModule {}
