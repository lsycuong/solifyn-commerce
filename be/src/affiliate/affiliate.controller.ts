import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AffiliateService } from './affiliate.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';

@Controller('affiliate')
@UseGuards(JwtAuthGuard, BusinessGuard)
export class AffiliateController {
  constructor(private readonly affiliateService: AffiliateService) {}

  // --- MARKETPLACE ---
  @Get('marketplace')
  async getMarketplace(@ActiveBusiness() businessId: string) {
    return this.affiliateService.getMarketplace(businessId);
  }

  @Post('marketplace/join')
  async joinProgram(
    @ActiveBusiness() businessId: string,
    @Body('targetBusinessId') targetBusinessId: string,
  ) {
    return this.affiliateService.joinProgram(businessId, targetBusinessId);
  }

  // --- PROGRAM MANAGEMENT (VENDOR) ---
  @Get('program/settings')
  async getProgramSettings(@ActiveBusiness() businessId: string) {
    return this.affiliateService.getProgramSettings(businessId);
  }

  @Post('program/settings')
  async saveProgramSettings(
    @ActiveBusiness() businessId: string,
    @Body() body: {
      commissionRate: number;
      calculationMode: string;
      showOnMarketplace: boolean;
      approvalMode: string;
      isActive: boolean;
    },
  ) {
    return this.affiliateService.saveProgramSettings(businessId, body);
  }

  @Post('program/override')
  async saveOverride(
    @ActiveBusiness() businessId: string,
    @Body() body: {
      productId?: string;
      collectionId?: string;
      commissionRate: number;
      calculationMode: string;
      isActive: boolean;
    },
  ) {
    return this.affiliateService.saveOverride(businessId, body);
  }

  @Delete('program/override/:id')
  async deleteOverride(
    @ActiveBusiness() businessId: string,
    @Param('id') overrideId: string,
  ) {
    return this.affiliateService.deleteOverride(businessId, overrideId);
  }

  @Get('program/connections')
  async getProgramConnections(@ActiveBusiness() businessId: string) {
    return this.affiliateService.getProgramConnections(businessId);
  }

  @Post('program/connections/:id/approve')
  async approveConnection(
    @ActiveBusiness() businessId: string,
    @Param('id') connectionId: string,
  ) {
    return this.affiliateService.approveConnection(businessId, connectionId);
  }

  @Post('program/connections/:id/reject')
  async rejectConnection(
    @ActiveBusiness() businessId: string,
    @Param('id') connectionId: string,
  ) {
    return this.affiliateService.rejectConnection(businessId, connectionId);
  }

  @Post('program/connections/:id/archive')
  async archiveConnection(
    @ActiveBusiness() businessId: string,
    @Param('id') connectionId: string,
  ) {
    return this.affiliateService.archiveConnection(businessId, connectionId);
  }

  @Get('program/ledger')
  async getProgramLedger(@ActiveBusiness() businessId: string) {
    return this.affiliateService.getProgramLedger(businessId);
  }

  // --- AFFILIATE EARNINGS (PROMOTER) ---
  @Get('earnings/stats')
  async getEarningsStats(@ActiveBusiness() businessId: string) {
    return this.affiliateService.getEarningsStats(businessId);
  }

  @Get('earnings/connections')
  async getEarningsConnections(@ActiveBusiness() businessId: string) {
    return this.affiliateService.getEarningsConnections(businessId);
  }

  @Get('earnings/ledger')
  async getEarningsLedger(@ActiveBusiness() businessId: string) {
    return this.affiliateService.getEarningsLedger(businessId);
  }

}
