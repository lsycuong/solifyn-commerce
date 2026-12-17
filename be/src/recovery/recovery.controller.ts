import { Controller, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import { RecoveryService } from './recovery.service';
import { UpdateRecoverySettingDto, UpdateRecoveryEmailTemplateDto } from './dtos/recovery.dto';

@Controller('business/:id')
@UseGuards(JwtAuthGuard, BusinessGuard)
export class RecoveryController {
  constructor(private readonly recoveryService: RecoveryService) {}

  @Get('recovery-settings')
  async getSettings(@ActiveBusiness() businessId: string) {
    return this.recoveryService.getOrInitializeSettings(businessId);
  }

  @Patch('recovery-settings')
  async updateSettings(
    @ActiveBusiness() businessId: string,
    @Body() dto: UpdateRecoverySettingDto,
  ) {
    return this.recoveryService.updateSettings(businessId, dto);
  }

  @Get('recovery-emails')
  async getEmailTemplates(@ActiveBusiness() businessId: string) {
    return this.recoveryService.getEmailTemplates(businessId);
  }

  @Patch('recovery-emails/:emailId')
  async updateEmailTemplate(
    @ActiveBusiness() businessId: string,
    @Param('emailId') emailId: string,
    @Body() dto: UpdateRecoveryEmailTemplateDto,
  ) {
    return this.recoveryService.updateEmailTemplate(businessId, emailId, dto);
  }
}
