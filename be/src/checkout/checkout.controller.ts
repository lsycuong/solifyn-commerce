import {
  Controller,
  Get,
  Post,
  Body,
  BadRequestException,
  Request as Req,
  Param,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CheckoutService } from './checkout.service';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiExcludeEndpoint } from '@nestjs/swagger';
import { CreateCheckoutDto, CreateCollectionCheckoutDto } from './dto/create-checkout.dto';
import { CreateSetupCheckoutDto } from './dto/setup-checkout.dto';
import { CheckoutResponseDto } from './dto/checkout-response.dto';
import { CheckoutSessionDetailsDto } from './dto/checkout-session-details.dto';
import { PricePreviewResponseDto, SupportedCurrenciesResponseDto } from './dto/price-preview-response.dto';

@ApiTags('Checkout')
@Controller('checkout')
export class CheckoutController {
  constructor(
    private readonly checkoutService: CheckoutService,
  ) { }

  @Get('session/:id')
  @ApiOperation({
    summary: 'Get Checkout Session Details',
    operationId: 'checkout:get_session',
    description: 'Retrieve checkout details to mount the custom embedded checkout.',
  })
  @ApiParam({ name: 'id', description: 'Internal database checkout session ID', example: 'ch_XXXXXXXXXXX' })
  @ApiResponse({ status: 200, type: CheckoutSessionDetailsDto, description: 'Checkout session details resolved.' })
  async getSession(@Param('id') id: string) {
    return this.checkoutService.getSession(id);
  }

  @Get('supported-currencies')
  @ApiOperation({
    summary: 'Get Supported Currencies',
    operationId: 'checkout:supported_currencies',
    description: 'Retrieve all currencies supported for payouts and conversions.',
  })
  @ApiResponse({ status: 200, type: [SupportedCurrenciesResponseDto], description: 'Supported currencies resolved successfully.' })
  async getSupportedCurrencies() {
    return this.checkoutService.getSupportedCurrencies();
  }

  @Get('price-preview')
  @ApiOperation({
    summary: 'Get Converted Price Preview',
    operationId: 'checkout:price_preview',
    description: 'Pre-calculate target currencies, applied discounts, and PWYW values before mounting the checkout.',
  })
  @ApiQuery({ name: 'productId', description: 'Public product ID', example: 'prod_z2o92kEl6cYYX' })
  @ApiQuery({ name: 'currency', description: 'Target currency code (ISO)', example: 'vnd', required: false })
  @ApiQuery({ name: 'discount', description: 'Percentage discount rate', example: 10, required: false })
  @ApiQuery({ name: 'qty', description: 'Number of product units', example: 1, required: false })
  @ApiQuery({ name: 'customPrice', description: 'Override price for PWYW products', example: 15.0, required: false })
  @ApiResponse({ status: 200, type: PricePreviewResponseDto, description: 'Price preview calculations returned.' })
  async getPricePreview(
    @Query('productId') productId: string,
    @Query('currency') currency?: string,
    @Query('discount') discount?: string,
    @Query('qty') qty?: string,
    @Query('customPrice') customPrice?: string,
    @Query('addons') addons?: string,
  ) {
    if (!productId) throw new BadRequestException('productId is required');
    return this.checkoutService.getPricePreview(
      productId,
      currency || 'usd',
      Number(discount || 0),
      Number(qty || 1),
      customPrice ? Number(customPrice) : undefined,
      addons,
    );
  }

  // [DDOS-01] Strict rate limit on checkout session creation to prevent Whop API quota exhaustion.
  // Attackers could otherwise create infinite sessions and exhaust merchant's API rate limits.
  @Throttle({ strict: { limit: 20, ttl: 60000 } })
  @Post('create')
  @ApiOperation({
    summary: 'Create Checkout Session',
    operationId: 'checkout:create',
    description: 'Create a new payment configuration for a product. Returns redirect URLs pointing to the custom checkout layout.',
  })
  @ApiBody({ type: CreateCheckoutDto })
  @ApiResponse({ status: 201, type: CheckoutResponseDto, description: 'Checkout session configuration created successfully.' })
  async createSession(@Body() body: CreateCheckoutDto, @Req() req: any) {
    if (!body || !body.productId) {
      throw new BadRequestException(
        'A valid productId is required to initiate a checkout session.',
      );
    }

    const ip: string =
      req.headers['x-forwarded-for'] ||
      req.socket?.remoteAddress ||
      'unknown';
    const userAgent: string = req.headers['user-agent'] || 'unknown';

    return this.checkoutService.createSession(
      body.productId,
      body.quantity,
      body.discountCode,
      body.customPrice,
      body.customerEmail,
      body.checkoutData,
      body.customFields,
      body.aff,
      body.checkoutId,
      { ip, userAgent },
    );
  }


  // [DDOS-01] Same rate limit as product checkout to prevent Whop API abuse
  @Throttle({ strict: { limit: 20, ttl: 60000 } })
  @Post('collection/create')
  @ApiOperation({
    summary: 'Create Collection Checkout Session',
    operationId: 'checkout:create_collection',
    description: 'Create a new payment configuration for a product bundle/collection.',
  })
  @ApiBody({ type: CreateCollectionCheckoutDto })
  @ApiResponse({ status: 201, type: CheckoutResponseDto, description: 'Collection checkout session created.' })
  async createCollectionSession(
    @Body() body: CreateCollectionCheckoutDto,
  ) {
    if (!body || !body.collectionId) {
      throw new BadRequestException('A valid collectionId is required.');
    }
    return this.checkoutService.createCollectionSession(
      body.collectionId,
      body.quantity,
      body.discountCode,
      body.aff,
      body.customFields,
    );
  }

  @Post('session')
  @ApiExcludeEndpoint()
  async createCartSession(
    @Body()
    body: {
      items: { productId: string; quantity: number }[];
      customerEmail?: string;
    },
  ) {
    if (!body || !body.items || body.items.length === 0) {
      throw new BadRequestException('Items are required.');
    }
    return this.checkoutService.createCartSession();
  }

  @Post('setup-configuration')
  @ApiOperation({
    summary: 'Create Setup Checkout Configuration',
    operationId: 'checkout:create_setup',
    description: 'Create a new checkout session in setup mode for collecting cards without immediate charge.',
  })
  @ApiBody({ type: CreateSetupCheckoutDto })
  @ApiResponse({ status: 201, description: 'Setup checkout configuration created.' })
  async createSetupSession(@Body() body: CreateSetupCheckoutDto) {
    return this.checkoutService.createSetupConfiguration(
      body.companyId,
      body.currency,
      body.retryPaymentId,
      body.membershipId,
      body.planId,
    );
  }
}
