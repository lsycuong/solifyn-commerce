import { Module } from '@nestjs/common';
import { DisputeController } from './dispute.controller';
import { DisputeService } from './dispute.service';
import { PrismaService } from '../prisma.service';
import { UserModule } from '../user/user.module';
import { WhopModule } from '../whop/whop.module';

@Module({
  imports: [UserModule, WhopModule],
  controllers: [DisputeController],
  providers: [DisputeService, PrismaService],
})
export class DisputeModule {}
