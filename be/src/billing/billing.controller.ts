import {
  Controller,
  Get,
  Post,
  Body,
  BadRequestException,
  Request as Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { PLATFORM_PLANS, PLATFORM_PLANS_MAP } from './plans.config';
import { CheckoutService } from '../checkout/checkout.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';

@ApiTags('Billing')
@Controller('billing')
export class BillingController {
  constructor(private readonly checkoutService: CheckoutService) { }
  /**
   * Public endpoint — no auth required.
   * Returns the platform's subscription plan definitions for display on the
   * frontend billing/pricing UI.
   */
  @Get('plans')
  @ApiOperation({
    summary: 'Get Platform Plans',
    operationId: 'billing:get_plans',
    description: 'Returns all available platform subscription plans with fees and features.',
  })
  @ApiResponse({ status: 200, description: 'List of available platform plans.' })
  getPlans() {
    // NOTE: whopProductId is intentionally omitted — never expose internal product IDs to clients.
    // Use POST /billing/upgrade with a planId to initiate an upgrade checkout.
    return PLATFORM_PLANS.filter((plan) => plan.id !== 'BUSINESS').map((plan) => ({
      id: plan.id,
      name: plan.name,
      badge: plan.badge,
      price: plan.price,
      feePercent: plan.feePercent,
      feeFlat: plan.feeFlat,
      features: plan.features,
    }));
  }

  /**
   * Authenticated endpoint — requires JWT session.
   * Accepts a semantic planId (e.g. "PRO"), resolves the product ID server-side,
   * and creates a checkout session. Product IDs are never sent to or from the client.
   */
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post('upgrade')
  @ApiOperation({
    summary: 'Create Plan Upgrade Checkout',
    operationId: 'billing:upgrade',
    description:
      'Resolves the internal product ID for the requested plan server-side and returns a checkout session. The client never handles raw product IDs.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['planId'],
      properties: {
        planId: { type: 'string', enum: ['PRO'], example: 'PRO' },
        customerEmail: { type: 'string', format: 'email', example: 'user@example.com' },
        upgradingBusinessId: { type: 'string', example: 'biz_abc123' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Checkout session created for plan upgrade.' })
  async createUpgradeCheckout(
    @Body() body: { planId: string; customerEmail?: string; upgradingBusinessId?: string },
    @Req() req: any,
  ) {
    const { planId, customerEmail, upgradingBusinessId } = body;

    const plan = PLATFORM_PLANS_MAP.get(planId?.toUpperCase());
    if (!plan || plan.id === 'BUSINESS') {
      throw new BadRequestException(`Invalid plan: "${planId}". Valid options: PRO.`);
    }
    if (!plan.whopProductId) {
      throw new BadRequestException('Starter plan does not require a checkout.');
    }

    const ip: string =
      req.headers['x-forwarded-for'] ||
      req.socket?.remoteAddress ||
      'unknown';
    const userAgent: string = req.headers['user-agent'] || 'unknown';

    // Product ID is resolved here on the server — never from client input
    return this.checkoutService.createSession(
      plan.whopProductId,
      1,
      undefined,
      undefined,
      customerEmail,
      undefined,
      upgradingBusinessId ? { upgradingBusinessId } : undefined,
      undefined,
      undefined,
      { ip, userAgent },
    );
  }
}
