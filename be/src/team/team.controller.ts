import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TeamService } from './team.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';

@Controller('business/:id/team')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get()
  async getTeamMembers(@ActiveBusiness() businessId: string) {
    return this.teamService.getTeamMembers(businessId);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Post('invite')
  async inviteMember(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body('email') email: string,
    @Body('role') role: string,
  ) {
    const meta = { ipAddress: req.ip, userAgent: req.headers['user-agent'] };
    return this.teamService.inviteMember(
      businessId,
      email,
      role,
      req.user.email,
      req.user.id,
      meta,
    );
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Post(':memberId/resend')
  async resendInvite(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('memberId') memberId: string,
  ) {
    const meta = { ipAddress: req.ip, userAgent: req.headers['user-agent'] };
    return this.teamService.resendInvite(
      businessId,
      memberId,
      req.user.id,
      req.user.email,
      meta,
    );
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Delete(':memberId')
  async removeMember(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('memberId') memberId: string,
  ) {
    const meta = { ipAddress: req.ip, userAgent: req.headers['user-agent'] };
    return this.teamService.removeMember(businessId, memberId, req.user.id, meta);
  }

}

import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';

@Controller('team/invite')
export class TeamInviteController {
  constructor(private readonly teamService: TeamService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Post('accept')
  async acceptInvite(@Body('token') token: string, @Request() req: any) {
    return this.teamService.acceptInvite(token, req.user);
  }
}
