import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { BusinessService } from './business.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { OwnerGuard } from '../auth/owner.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateBusinessDto } from './dto/create-business.dto';
import { CreateFullBusinessDto } from './dto/create-full-business.dto';
import { BusinessResponseDto, CreateFullBusinessResponseDto } from './dto/business-response.dto';
import { UpdateThemeDto } from '../user/dto/update-theme.dto';
import { UpdateUserSettingsDto } from '../user/dto/update-user-settings.dto';
import {
  UserThemeResponseDto,
  UserPageResponseDto,
  UserSettingsResponseDto,
  WhopApiKeysResponseDto,
} from '../user/dto/user-response.dto';

@ApiTags('Businesses')
@ApiBearerAuth()
@Controller('user')
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @UseGuards(JwtAuthGuard)
  @Get('businesses')
  @ApiOperation({
    operationId: 'businesses:list',
    summary: 'List Businesses',
    description: 'Retrieve all businesses owned by or shared with the current merchant user.',
  })
  @ApiResponse({
    status: 200,
    type: [BusinessResponseDto],
    description: 'List of businesses successfully retrieved.',
  })
  async getBusinesses(@Request() req: any) {
    return this.businessService.getBusinesses(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('business')
  @ApiOperation({
    operationId: 'businesses:create',
    summary: 'Create Business',
    description: 'Create a simple business structure on Solifyn.',
  })
  @ApiBody({ type: CreateBusinessDto })
  @ApiResponse({
    status: 201,
    type: BusinessResponseDto,
    description: 'Business details successfully created.',
  })
  async createBusiness(@Request() req: any, @Body() body: CreateBusinessDto) {
    return this.businessService.createBusiness(req.user.id, body.title);
  }

  @UseGuards(JwtAuthGuard)
  @Post('full-business')
  @ApiOperation({
    operationId: 'businesses:create_full',
    summary: 'Create Full Business',
    description: 'Perform a comprehensive onboarding creation workflow for a business, generating subdomains, brands, and webhooks.',
  })
  @ApiBody({ type: CreateFullBusinessDto })
  @ApiResponse({
    status: 201,
    type: CreateFullBusinessResponseDto,
    description: 'Business successfully created and onboarded.',
  })
  async createFullBusiness(@Request() req: any, @Body() body: CreateFullBusinessDto) {
    return this.businessService.createFullBusiness(req.user.id, body);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @Patch('theme')
  @ApiOperation({
    operationId: 'merchants:update_theme',
    summary: 'Update Theme',
    description: 'Update colors, fonts, avatar, or banner settings for the store.',
  })
  @ApiBody({ type: UpdateThemeDto })
  @ApiResponse({
    status: 200,
    type: UserThemeResponseDto,
    description: 'Theme settings successfully updated.',
  })
  async updateTheme(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: UpdateThemeDto,
  ) {
    return this.businessService.updateStorePage(req.user.id, businessId, body);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @Patch('page')
  @ApiOperation({
    operationId: 'merchants:update_page',
    summary: 'Update Page configuration',
    description: 'Modify store page content configs, banner images, or avatar details.',
  })
  @ApiBody({ type: UpdateThemeDto })
  @ApiResponse({
    status: 200,
    type: UserPageResponseDto,
    description: 'Store page settings updated successfully.',
  })
  async updateStorePage(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: UpdateThemeDto,
  ) {
    return this.businessService.updateStorePage(req.user.id, businessId, body);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @Patch('settings')
  @ApiOperation({
    operationId: 'merchants:update_settings',
    summary: 'Update Merchant Settings',
    description: 'Update profile parameters, SEO, Google analytics, and email notification properties.',
  })
  @ApiBody({ type: UpdateUserSettingsDto })
  @ApiResponse({
    status: 200,
    type: UserSettingsResponseDto,
    description: 'User settings successfully updated.',
  })
  async updateSettings(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: UpdateUserSettingsDto,
  ) {
    return this.businessService.updateUserSettings(
      req.user.id,
      businessId,
      body,
    );
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @Get('billing/history')
  @ApiOperation({
    summary: 'Get Platform Billing History',
    operationId: 'businesses:billing_history',
    description: 'Retrieve history of SaaS subscription payments paid by this business to the platform.',
  })
  async getBillingHistory(
    @ActiveBusiness() businessId: string,
  ) {
    return this.businessService.getBillingHistory(businessId);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard, OwnerGuard)
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @Post('whop-api-keys')
  @ApiOperation({
    operationId: 'merchants:generate_api_keys',
    summary: 'Rotate Whop API Keys',
    description: 'Generate and sync a new Whop Child Company API key (restricted to business owners).',
  })
  @ApiResponse({
    status: 201,
    type: WhopApiKeysResponseDto,
    description: 'Whop child API credentials successfully rotated.',
  })
  async generateWhopApiKeys(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    const meta = { ipAddress: req.ip, userAgent: req.headers['user-agent'] };
    return this.businessService.generateWhopApiKeys(req.user.id, businessId, meta);
  }
}
