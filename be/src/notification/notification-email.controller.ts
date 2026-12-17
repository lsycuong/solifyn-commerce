import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import { NotificationEmailService } from './notification-email.service';
import { CreateNotificationEmailDto, UpdateNotificationEmailDto } from './dtos/notification-email.dto';

@Controller('business/:id/notification-emails')
@UseGuards(JwtAuthGuard, BusinessGuard)
export class NotificationEmailController {
  constructor(private readonly emailService: NotificationEmailService) {}

  @Get()
  async getNotificationEmails(@ActiveBusiness() businessId: string) {
    return this.emailService.getNotificationEmails(businessId);
  }

  @Post()
  async createNotificationEmail(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() dto: CreateNotificationEmailDto,
  ) {
    const meta = { ipAddress: req.ip, userAgent: req.headers['user-agent'] };
    return this.emailService.createNotificationEmail(
      businessId,
      req.user.id,
      dto.email,
      dto.preferences,
      meta,
    );
  }

  @Patch(':emailId')
  async updateNotificationEmail(
    @ActiveBusiness() businessId: string,
    @Param('emailId') emailId: string,
    @Body() dto: UpdateNotificationEmailDto,
  ) {
    return this.emailService.updateNotificationEmail(businessId, emailId, dto);
  }

  @Delete(':emailId')
  async deleteNotificationEmail(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('emailId') emailId: string,
  ) {
    const meta = { ipAddress: req.ip, userAgent: req.headers['user-agent'] };
    return this.emailService.deleteNotificationEmail(
      businessId,
      emailId,
      req.user.id,
      meta,
    );
  }
}
