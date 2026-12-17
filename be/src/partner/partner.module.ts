import { Module } from '@nestjs/common';
import { PartnerController } from './partner.controller';
import { PublicReferralController } from './public-referral.controller';
import { PartnerService } from './partner.service';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [PartnerController, PublicReferralController],
  providers: [PartnerService, PrismaService],
})
export class PartnerModule {}
