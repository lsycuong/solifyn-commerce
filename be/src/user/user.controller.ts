import {
  Controller,
  Get,
  UseGuards,
  Request,
  Param,
  NotFoundException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import {
  UserThemeResponseDto,
  UserPageResponseDto,
  UserStatsResponseDto,
  UserSettingsResponseDto,
} from './dto/user-response.dto';

@ApiTags('User Profile & Themes')
@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}

  @Get('theme/:subdomain')
  @ApiOperation({
    operationId: 'users:get_theme_by_subdomain',
    summary: 'Get Theme by Subdomain',
    description: 'Retrieve public theme configuration details by store subdomain.',
  })
  @ApiParam({ name: 'subdomain', description: 'The subdomain of the store', example: 'acme' })
  @ApiResponse({
    status: 200,
    type: UserThemeResponseDto,
    description: 'Theme configurations retrieved successfully.',
  })
  async getTheme(@Param('subdomain') subdomain: string) {
    const user =
      await this.userService.getUserBySubdomain(subdomain);
    if (!user)
      throw new NotFoundException('User or Template not found');
    return user;
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @Get('my-theme')
  @ApiOperation({
    operationId: 'users:get_my_theme',
    summary: 'Get My Theme',
    description: 'Retrieve theme configurations for the active business context.',
  })
  @ApiResponse({
    status: 200,
    type: UserThemeResponseDto,
    description: 'Active theme settings details.',
  })
  async getMyTheme(@Request() req: any, @ActiveBusiness() businessId: string) {
    return this.userService.getMyTheme(req.user.id, businessId);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @Get('my-page')
  @ApiOperation({
    operationId: 'users:get_my_page',
    summary: 'Get My Page details',
    description: 'Retrieve page settings and custom content configured for the store.',
  })
  @ApiResponse({
    status: 200,
    type: UserPageResponseDto,
    description: 'Store page configuration data.',
  })
  async getMyPage(@Request() req: any, @ActiveBusiness() businessId: string) {
    const theme: any = await this.userService.getMyTheme(
      req.user.id,
      businessId,
    );
    if (!theme || !theme.storePage)
      throw new NotFoundException('Store page not found');
    return theme.storePage;
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @Get('dashboard-stats')
  @ApiOperation({
    operationId: 'users:get_stats',
    summary: 'Get Dashboard Statistics',
    description: 'Retrieve general analytics stats (revenue, order counts, etc.) for dashboard graphs.',
  })
  @ApiResponse({
    status: 200,
    type: UserStatsResponseDto,
    description: 'Dashboard analytics statistics data.',
  })
  async getStats(@Request() req: any, @ActiveBusiness() businessId: string) {
    return this.userService.getStats(businessId);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @Get('settings')
  @ApiOperation({
    operationId: 'users:get_settings',
    summary: 'Retrieve User Settings',
    description: 'Retrieve profile settings and notification preferences for the user.',
  })
  @ApiResponse({
    status: 200,
    type: UserSettingsResponseDto,
    description: 'User settings profile details retrieved.',
  })
  async getSettings(@Request() req: any, @ActiveBusiness() businessId: string) {
    return this.userService.getUserForAuth(req.user.id, businessId);
  }
}
