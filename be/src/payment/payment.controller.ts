import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  Request,
  Post,
  Patch,
  Body,
  Header,
  Response,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { PaymentService } from './payment.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import { PrismaService } from '../prisma.service';
import * as express from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiExcludeEndpoint,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { RefundPaymentRequestDto } from './dto/refund-payment-request.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';
import { PaymentListResponseDto } from './dto/payment-list-response.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { InvoiceResponseDto } from './dto/invoice-response.dto';

@ApiTags('Orders')
@Controller(['payments', 'orders'])
export class PaymentController {
  private readonly logger = new Logger(PaymentController.name);
  constructor(
    private readonly paymentService: PaymentService,
    private readonly prisma: PrismaService,
  ) { }

  // [SEC-02] This endpoint exposes digital file download links and customer PII.
  // Must be authenticated — only the merchant (owner) can retrieve download info.
  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard)
  @ApiExcludeEndpoint()
  @Get('download/:id')
  async getDownloadInfo(
    @Param('id') id: string,
    @Request() req: any,
  ) {
    const payment = await (this.prisma as any).payment.findFirst({
      where: { id },
      include: {
        business: {
          include: { user: true },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Verify the requesting user owns the business that owns this payment
    if (payment.business?.user?.id !== req.user.id) {
      throw new NotFoundException('Payment not found');
    }

    return {
      paymentId: payment.whopId || payment.id,
      productId: payment.whopProductId,
      customerName: payment.customerName,
      status: payment.status,
      requiresLicense: !!payment.licenseKey,
      businessName: payment.business.title,
      logoUrl: payment.business.logoUrl,
      items: [{ name: payment.productTitle || 'Digital Product' }],
      files: payment.filesSnapshot,
    };
  }

  // [SEC-02] verify-license is intentionally public (customers use it to verify ownership)
  // but is strictly rate-limited to prevent brute-force of the 6-digit license key space.
  @Throttle({ strict: { limit: 10, ttl: 60000 } })
  @ApiExcludeEndpoint()
  @Get('verify-license/:id')
  async verifyLicense(@Param('id') id: string, @Query('key') key: string) {
    if (!key) {
      return { valid: false, message: 'License key is required' };
    }
    const payment = await (this.prisma as any).payment.findUnique({
      where: { id },
      select: { licenseKey: true, filesSnapshot: true, status: true },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.licenseKey === key) {
      return {
        valid: true,
        files: payment.filesSnapshot,
      };
    } else {
      return {
        valid: false,
        message: 'Invalid license key',
      };
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get()
  @ApiOperation({
    operationId: 'orders:list',
    summary: 'List Orders',
    description: 'List and query orders/payments belonging to your active business.',
  })
  @ApiQuery({
    name: 'pageNumber',
    description: 'Page number, defaults to 1.',
    required: false,
    type: Number,
    default: 1,
  })
  @ApiQuery({
    name: 'pageSize',
    description: 'Size of a page, defaults to 10. Maximum is 100.',
    required: false,
    type: Number,
    default: 10,
  })
  @ApiQuery({
    name: 'status',
    description: 'Filter by order/payment status.',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'customer_id',
    description: 'Filter by customer identifier.',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'product_id',
    description: 'Filter by product identifier.',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'createdAtGte',
    description: 'Filter by creation date greater than or equal to.',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'createdAtLte',
    description: 'Filter by creation date less than or equal to.',
    required: false,
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: PaymentListResponseDto,
    description: 'List of orders/payments retrieved successfully.',
  })
  async findAll(
    @ActiveBusiness() businessId: string,
    @Query() query: any,
  ) {
    return this.paymentService.findAll(businessId, query);
  }

  @ApiExcludeEndpoint()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('customers-summary')
  async getCustomersSummary(
    @ActiveBusiness() businessId: string,
    @Query('product_id') productId?: string,
    @Query('timeframe') timeframe?: string,
    @Query('product_type') productType?: string,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    return this.paymentService.getCustomersSummary(
      businessId,
      productId,
      timeframe,
      productType,
      start,
      end,
    );
  }

  @ApiExcludeEndpoint()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('discounts-summary')
  async getDiscountsSummary(
    @ActiveBusiness() businessId: string,
    @Query('product_id') productId: string,
  ) {
    return this.paymentService.getDiscountsSummary(
      businessId,
      productId,
    );
  }

  @ApiExcludeEndpoint()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('revenue-breakdown')
  async getRevenueBreakdown(
    @ActiveBusiness() businessId: string,
    @Query('product_id') productId?: string,
    @Query('product_type') productType?: string,
  ) {
    return this.paymentService.getRevenueBreakdown(
      businessId,
      productId,
      productType,
    );
  }

  @ApiExcludeEndpoint()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('retention')
  async getRetention(
    @ActiveBusiness() businessId: string,
    @Query('product_id') productId?: string,
    @Query('product_type') productType?: string,
  ) {
    return this.paymentService.getRetention(
      businessId,
      productId,
      productType,
    );
  }

  @ApiExcludeEndpoint()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('success-rate')
  async getSuccessRate(
    @ActiveBusiness() businessId: string,
    @Query('product_id') productId?: string,
    @Query('product_type') productType?: string,
    @Query('timeframe') timeframe?: string,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    return this.paymentService.getSuccessRate(
      businessId,
      productId,
      productType,
      timeframe,
      start,
      end,
    );
  }

  @ApiExcludeEndpoint()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('report')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename=payment_report.csv')
  async generateReport(
    @ActiveBusiness() businessId: string,
    @Query() query: any,
    @Response() res: express.Response,
  ) {
    const csv = await this.paymentService.generateReport(
      businessId,
      query,
    );
    return res.send(csv);
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get(':id')
  @ApiOperation({
    operationId: 'orders:get',
    summary: 'Retrieve Order',
    description: 'Retrieve details of a specific order/payment by ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique order/payment ID.',
    example: 'pay_123',
  })
  @ApiResponse({
    status: 200,
    type: PaymentResponseDto,
    description: 'Order resolved successfully.',
  })
  async findOne(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    return this.paymentService.findOne(businessId, id);
  }

  @ApiExcludeEndpoint()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get(':id/ledger')
  async getLedger(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    return this.paymentService.getLedger(businessId, id);
  }

  @ApiExcludeEndpoint()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get(':id/line-items')
  async getLineItems(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    return this.paymentService.getLineItems(businessId, id);
  }

  @ApiTags('Refunds & Chargebacks')
  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post(':id/refund')
  @ApiOperation({
    operationId: 'refunds:create',
    summary: 'Create Refund',
    description: 'Initiate a full or partial refund for a specific payment/order.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique order/payment ID.',
    example: 'pay_123',
  })
  @ApiBody({ type: RefundPaymentRequestDto })
  @ApiResponse({
    status: 201,
    description: 'Refund processed successfully.',
  })
  async refund(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: RefundPaymentRequestDto,
  ) {
    const meta = {
      ipAddress:
        req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim(),
      userAgent: req.headers['user-agent'],
    };
    return this.paymentService.createRefund(
      req.user.id,
      businessId,
      { ...body, paymentId: id },
      meta,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Patch(':id')
  @ApiOperation({
    operationId: 'orders:update',
    summary: 'Update Order Billing Address',
    description: 'Update the billing details of an existing order.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique order/payment ID.',
    example: 'pay_123',
  })
  @ApiBody({ type: UpdateOrderDto })
  @ApiResponse({
    status: 200,
    type: PaymentResponseDto,
    description: 'Order billing address updated successfully.',
  })
  async updateOrder(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
    @Body() body: UpdateOrderDto,
  ) {
    const payment = (await this.paymentService.findOne(businessId, id)) as any;
    if (!payment) {
      throw new NotFoundException('Payment/Order not found');
    }

    const updatedBilling = {
      line1: body.billing?.street,
      city: body.billing?.city,
      state: body.billing?.state,
      postal_code: body.billing?.zipcode,
      country: body.billing?.country,
    };

    await (this.prisma as any).payment.update({
      where: { id: payment.id },
      data: {
        billingAddress: {
          ...(payment.billingAddress || {}),
          ...updatedBilling,
        },
      },
    });

    return this.paymentService.findOne(businessId, id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get(':id/invoice')
  @ApiOperation({
    operationId: 'orders:get-invoice',
    summary: 'Get Order Invoice',
    description: 'Retrieve the generated invoice details for the specified order.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique order/payment ID.',
    example: 'pay_123',
  })
  @ApiResponse({
    status: 200,
    type: InvoiceResponseDto,
    description: 'Invoice retrieved successfully.',
  })
  async getInvoice(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    const payment = (await this.paymentService.findOne(businessId, id)) as any;
    if (!payment) {
      throw new NotFoundException('Payment/Order not found');
    }

    return {
      id: `inv_${id}`,
      order_id: id,
      url: `https://solifyn.com/transactions/payments/${id}/print`,
      created_at: payment.createdAt || new Date().toISOString(),
    };
  }
}

