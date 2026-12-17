import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { PayoutService } from './payout.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiBody,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateWithdrawalDto } from './dto/create-withdrawal.dto';
import {
  WithdrawalResponseDto,
  WithdrawalListResponseDto,
  PayoutMethodListResponseDto,
  VerificationListResponseDto,
  PayoutAccountResponseDto,
  PayoutAccessTokenResponseDto,
  PayoutAccountLinkResponseDto,
} from './dto/payout-response.dto';

@ApiTags('Payouts')
@ApiBearerAuth()
@ApiHeader({
  name: 'x-business-id',
  description: 'Active business context ID',
  required: true,
})
@Controller('payouts')
export class PayoutController {
  constructor(private readonly payoutService: PayoutService) {}

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get()
  @ApiOperation({
    operationId: 'payouts:list_withdrawals',
    summary: 'List Withdrawals',
    description: 'Retrieve a list of past withdrawal history.',
  })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: 'Page size limit', type: Number })
  @ApiResponse({
    status: 200,
    type: WithdrawalListResponseDto,
    description: 'Withdrawals list retrieved successfully.',
  })
  async findAll(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query() query: any,
  ) {
    return this.payoutService.findAll(req.user.id, businessId, query);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('withdrawals')
  @ApiOperation({
    operationId: 'payouts:get_withdrawals',
    summary: 'Get Withdrawals List',
    description: 'Retrieve withdrawal records for the active business.',
  })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: 'Page size limit', type: Number })
  @ApiResponse({
    status: 200,
    type: WithdrawalListResponseDto,
    description: 'Withdrawals list retrieved successfully.',
  })
  async getWithdrawals(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query() query: any,
  ) {
    return this.payoutService.findAll(req.user.id, businessId, query);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Post('withdrawals')
  @ApiOperation({
    operationId: 'payouts:create_withdrawal',
    summary: 'Create Withdrawal',
    description: 'Initiate a balance withdrawal transfer request.',
  })
  @ApiBody({ type: CreateWithdrawalDto })
  @ApiResponse({
    status: 201,
    type: WithdrawalResponseDto,
    description: 'Withdrawal successfully initiated.',
  })
  async createWithdrawal(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() data: CreateWithdrawalDto,
  ) {
    return this.payoutService.createWithdrawal(req.user.id, businessId, data);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('methods')
  @ApiOperation({
    operationId: 'payouts:list_methods',
    summary: 'List Payout Methods',
    description: 'List saved payout destinations (bank accounts, cards).',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    type: PayoutMethodListResponseDto,
    description: 'Payout methods retrieved successfully.',
  })
  async getPayoutMethods(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query() query: any,
  ) {
    return this.payoutService.getPayoutMethods(req.user.id, businessId, query);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('verifications')
  @ApiOperation({
    operationId: 'payouts:list_verifications',
    summary: 'List Verifications',
    description: 'Retrieve pending or completed KYC verification checks.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    type: VerificationListResponseDto,
    description: 'KYC verifications list retrieved.',
  })
  async getVerifications(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query() query: any,
  ) {
    return this.payoutService.getVerifications(req.user.id, businessId, query);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('account')
  @ApiOperation({
    operationId: 'payouts:get_account',
    summary: 'Retrieve Payout Account',
    description: 'Retrieve general status and information of onboarding payout accounts.',
  })
  @ApiResponse({
    status: 200,
    type: PayoutAccountResponseDto,
    description: 'Payout account details retrieved successfully.',
  })
  async getPayoutAccount(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.payoutService.getPayoutAccount(req.user.id, businessId);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('token')
  @ApiOperation({
    operationId: 'payouts:get_token',
    summary: 'Generate Portal Access Token',
    description: 'Generate temporary credentials to access the embed portal.',
  })
  @ApiResponse({
    status: 200,
    type: PayoutAccessTokenResponseDto,
    description: 'Portal access token successfully generated.',
  })
  async getAccessToken(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.payoutService.getAccessToken(req.user.id, businessId);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('account-link')
  @ApiOperation({
    operationId: 'payouts:get_account_link',
    summary: 'Create Account Link',
    description: 'Generate temporary links for onboarding or viewing portals.',
  })
  @ApiQuery({
    name: 'use_case',
    required: false,
    enum: ['account_onboarding', 'payouts_portal'],
    description: 'Onboarding link type context',
  })
  @ApiResponse({
    status: 200,
    type: PayoutAccountLinkResponseDto,
    description: 'Account connection link generated.',
  })
  async getAccountLink(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query('use_case') useCase: any,
  ) {
    return this.payoutService.getAccountLink(
      req.user.id,
      businessId,
      useCase || 'account_onboarding',
    );
  }
}
