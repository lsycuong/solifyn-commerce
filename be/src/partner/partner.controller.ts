import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { PartnerService } from './partner.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';

@Controller('partner')
@UseGuards(JwtAuthGuard, BusinessGuard)
export class PartnerController {
  constructor(private readonly partnerService: PartnerService) {}

  @Get('stats')
  async getPartnerStats(@ActiveBusiness() businessId: string) {
    return this.partnerService.getPartnerStats(businessId);
  }

  @Get('referred-businesses')
  async getReferredBusinesses(@ActiveBusiness() businessId: string) {
    return this.partnerService.getReferredBusinesses(businessId);
  }

  @Get('commissions')
  async getPartnerCommissions(@ActiveBusiness() businessId: string) {
    return this.partnerService.getPartnerCommissions(businessId);
  }

}
