import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  Request,
  Post,
  Body,
  Patch,
} from '@nestjs/common';
import { CustomerService } from './customer.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import {
  CustomerResponseDto,
  CustomerListResponseDto,
  CustomerSharedInviteResponseDto,
  CustomerMessageResponseDto,
} from './dto/customer-response.dto';

@ApiTags('Customers')
@Controller('customers')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get()
  @ApiOperation({
    operationId: 'customers:list',
    summary: 'List Customers',
    description:
      'Retrieve all customers associated with the current active business.',
  })
  @ApiResponse({
    status: 200,
    type: CustomerListResponseDto,
    description: 'List of customers retrieved successfully.',
  })
  async findAll(
    @ActiveBusiness() businessId: string,
    @Query() query: any,
  ) {
    return this.customerService.findAll(businessId, query);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post()
  @ApiOperation({
    operationId: 'customers:create',
    summary: 'Create Customer',
    description:
      'Add/upsert a new customer profile under the current business context.',
  })
  @ApiBody({ type: CreateCustomerDto })
  @ApiResponse({
    status: 201,
    type: CustomerResponseDto,
    description: 'Customer created/updated successfully.',
  })
  async create(
    @ActiveBusiness() businessId: string,
    @Body() body: CreateCustomerDto,
  ) {
    return this.customerService.create(businessId, body);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get(':id')
  @ApiOperation({
    operationId: 'customers:get',
    summary: 'Retrieve Customer',
    description: 'Retrieve details of a customer profile by ID.',
  })
  @ApiParam({ name: 'id', description: 'Customer ID', example: 'user_123' })
  @ApiResponse({
    status: 200,
    type: CustomerResponseDto,
    description: 'Customer details retrieved successfully.',
  })
  async findOne(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    return this.customerService.findOne(businessId, id);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Patch(':id')
  @ApiOperation({
    operationId: 'customers:update',
    summary: 'Update Customer',
    description: 'Update name, phone, or metadata of an existing customer profile.',
  })
  @ApiParam({ name: 'id', description: 'Customer ID', example: 'user_123' })
  @ApiBody({ type: UpdateCustomerDto })
  @ApiResponse({
    status: 200,
    type: CustomerMessageResponseDto,
    description: 'Customer updated successfully.',
  })
  async update(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
    @Body() body: UpdateCustomerDto,
  ) {
    await this.customerService.update(businessId, id, body);
    return { message: 'Customer updated successfully' };
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post(':id/share')
  @ApiOperation({
    operationId: 'customers:generate_invite',
    summary: 'Generate Shared Invite',
    description:
      'Generate a short-lived token granting temporary customer self-service billing page access.',
  })
  @ApiParam({ name: 'id', description: 'Customer ID', example: 'user_123' })
  @ApiResponse({
    status: 201,
    type: CustomerSharedInviteResponseDto,
    description: 'Self-service billing portal invite token created.',
  })
  async generateSharedInvite(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    const result = await this.customerService.generateSharedInvite(
      req.user.id,
      businessId,
      id,
    );
    if (req.isApiKey) {
      return {
        ...result,
        url: `http://localhost:3000/customer-portal/${result.token}`,
      };
    }
    return result;
  }

  @Get('customer-portal/:token')
  @ApiOperation({
    operationId: 'customers:get_shared_data',
    summary: 'Access Self-Service Customer Portal',
    description:
      'Resolve self-service invite tokens to show past payments, active subscriptions, and refunds.',
  })
  @ApiParam({
    name: 'token',
    description: 'Self-service billing portal invite token',
    example: 'tok_abc123',
  })
  @ApiResponse({
    status: 200,
    description: 'Self-service profile and transaction log resolved.',
  })
  async getSharedData(
    @Param('token') token: string,
    @Query('businessId') businessId?: string,
  ) {
    return this.customerService.getSharedData(token, businessId);
  }

  @Post('customer-portal/login-request')
  @ApiOperation({
    operationId: 'customers:shared_portal_login_request',
    summary: 'Request Customer Portal Access OTP',
    description: 'Request OTP for email customer matching the given token or businessId.',
  })
  async portalLoginRequest(
    @Body() body: { email: string; token?: string; businessId?: string },
  ) {
    return this.customerService.loginRequest(body.email, body.token, body.businessId);
  }

  @Post('customer-portal/login-verify')
  @ApiOperation({
    operationId: 'customers:shared_portal_login_verify',
    summary: 'Verify Customer Portal Access OTP',
    description: 'Verify OTP and issue a new valid 24h token for the self-service portal.',
  })
  async portalLoginVerify(
    @Body() body: { email: string; code: string; token?: string; businessId?: string },
  ) {
    return this.customerService.loginVerify(body.email, body.code, body.token, body.businessId);
  }

  @Post('customer-portal/subscriptions/:subscriptionId/cancel')
  @ApiOperation({
    summary: 'Cancel Subscription at Period End (Customer Self-Service)',
    operationId: 'customers:cancel_subscription_portal',
  })
  async portalCancelSubscription(
    @Param('subscriptionId') subscriptionId: string,
    @Body() body: { token: string },
  ) {
    return this.customerService.portalCancelSubscription(body.token, subscriptionId);
  }

  @Post('customer-portal/subscriptions/:subscriptionId/uncancel')
  @ApiOperation({
    summary: 'Uncancel Subscription (Customer Self-Service)',
    operationId: 'customers:uncancel_subscription_portal',
  })
  async portalUncancelSubscription(
    @Param('subscriptionId') subscriptionId: string,
    @Body() body: { token: string },
  ) {
    return this.customerService.portalUncancelSubscription(body.token, subscriptionId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('customer-portal/session')
  @ApiOperation({
    summary: 'Generate Customer Portal Session for Logged-in Customer',
    operationId: 'customers:generate_customer_portal_session',
  })
  async generateCustomerPortalSession(
    @Request() req: any,
    @Body('businessId') businessId: string,
  ) {
    return this.customerService.generateCustomerPortalSession(
      req.user.id,
      req.user.email,
      businessId,
    );
  }
}
