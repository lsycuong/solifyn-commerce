import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  Request,
  Post,
  Body,
} from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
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
  ApiQuery,
  ApiExtraModels,
} from '@nestjs/swagger';
import { SubscriptionActionDto } from './dto/subscription-action.dto';
import {
  CustomerSubscriptionResponseDto,
  CustomerSubscriptionsListResponseDto,
  SubscriptionDetailResponseDto,
  SubscriptionSeatAdjustmentResponseDto,
} from './dto/subscription-response.dto';

@ApiTags('Subscriptions')
@ApiExtraModels(SubscriptionSeatAdjustmentResponseDto, SubscriptionDetailResponseDto)
@Controller('subscriptions')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get()
  @ApiOperation({
    operationId: 'subscriptions:list',
    summary: 'List Subscriptions',
    description:
      'Retrieve a list of customer subscriptions, optionally filtered by customer ID.',
  })
  @ApiQuery({
    name: 'customerId',
    description: 'Filter subscriptions by customer ID.',
    required: false,
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: CustomerSubscriptionsListResponseDto,
    description: 'Subscriptions retrieved successfully.',
  })
  async findAll(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query() query: any,
  ) {
    if (query.customerId) {
      return this.subscriptionService.getSubscriptions(
        req.user.id,
        businessId,
        query.customerId,
        query,
      );
    }
    return this.subscriptionService.getAllSubscriptions(
      req.user.id,
      businessId,
      query,
    );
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
    operationId: 'subscriptions:get',
    summary: 'Retrieve Subscription Details',
    description: 'Retrieve detailed information about a subscription and its billing history.',
  })
  @ApiParam({
    name: 'id',
    description: 'The customer subscription ID',
    example: 'mem_123',
  })
  @ApiResponse({
    status: 200,
    type: SubscriptionDetailResponseDto,
    description: 'Subscription details retrieved successfully.',
  })
  async findOne(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.subscriptionService.getSubscriptionDetails(
      req.user.id,
      businessId,
      id,
    );
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post(':subscriptionId/:action')
  @ApiOperation({
    operationId: 'subscriptions:action',
    summary: 'Subscription Action',
    description:
      'Cancel, pause, resume, or add free days to a customer subscription.',
  })
  @ApiParam({
    name: 'subscriptionId',
    description: 'The customer subscription ID',
    example: 'mem_123',
  })
  @ApiParam({
    name: 'action',
    description: 'The subscription task to execute',
    enum: ['add_free_days', 'cancel', 'pause', 'resume', 'uncancel', 'adjust_seats'],
    example: 'add_free_days',
  })
  @ApiBody({ type: SubscriptionActionDto })
  @ApiResponse({
    status: 201,
    type: CustomerSubscriptionResponseDto,
    description: 'Subscription action processed successfully.',
  })
  async subscriptionAction(
    @Param('subscriptionId') subscriptionId: string,
    @Param('action') action: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: SubscriptionActionDto,
  ) {
    return this.subscriptionService.subscriptionAction(
      req.user.id,
      businessId,
      subscriptionId,
      action,
      body,
    );
  }
}
