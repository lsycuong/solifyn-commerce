import { ApiProperty } from '@nestjs/swagger';
import { PaymentResponseDto } from '../../payment/dto/payment-response.dto';

export class SubscriptionMemberDto {
  @ApiProperty({
    description: 'The unique ID of the member',
    example: 'mber_123',
  })
  id: string;
}

export class SubscriptionUserDto {
  @ApiProperty({
    description: 'The unique ID of the user',
    example: 'user_123',
  })
  id: string;

  @ApiProperty({ description: 'The username of the user', example: 'johndoe' })
  username: string;

  @ApiProperty({
    description: 'The full name of the user',
    example: 'John Doe',
  })
  name: string;

  @ApiProperty({
    description: 'The email address of the user',
    example: 'john.doe@example.com',
  })
  email: string;
}

export class SubscriptionCompanyDto {
  @ApiProperty({
    description: 'The unique ID of the company',
    example: 'biz_123',
  })
  id: string;

  @ApiProperty({
    description: 'The title/name of the company',
    example: 'Company Name',
  })
  title: string;
}

export class SubscriptionPlanDto {
  @ApiProperty({
    description: 'The unique ID of the plan',
    example: 'plan_123',
  })
  id: string;

  @ApiProperty({
    description: 'Additional metadata associated with the plan',
    example: {},
    required: false,
    type: Object,
  })
  metadata?: any;
}

export class SubscriptionProductDto {
  @ApiProperty({
    description: 'The unique ID of the product',
    example: 'prod_123',
  })
  id: string;

  @ApiProperty({
    description: 'The title/name of the product',
    example: 'Product Name',
  })
  title: string;

  @ApiProperty({
    description: 'Additional metadata associated with the product',
    example: {},
    required: false,
    type: Object,
  })
  metadata?: any;
}

export class CustomerSubscriptionResponseDto {
  @ApiProperty({
    description: 'The unique ID of the subscription',
    example: 'mem_123',
  })
  id: string;

  @ApiProperty({
    description:
      'The status of the subscription (e.g. completed, active, trialing, past_due, canceled)',
    example: 'active',
  })
  status: string;

  @ApiProperty({
    description: 'Timestamp when the subscription was created',
    example: '2025-01-01T12:00:00.000Z',
    format: 'date-time',
  })
  created_at: string;

  @ApiProperty({
    description: 'Timestamp when the member joined',
    example: '2025-01-01T12:00:00.000Z',
    format: 'date-time',
  })
  joined_at: string;

  @ApiProperty({
    description: 'Timestamp when the subscription was last updated',
    example: '2025-01-01T12:00:00.000Z',
    format: 'date-time',
  })
  updated_at: string;

  @ApiProperty({
    description: 'The management URL for the billing/subscription',
    example: 'https://example.com/billing/manage/mber_123',
  })
  manage_url: string;

  @ApiProperty({ description: 'The member details', type: SubscriptionMemberDto })
  member: SubscriptionMemberDto;

  @ApiProperty({ description: 'The user details', type: SubscriptionUserDto })
  user: SubscriptionUserDto;

  @ApiProperty({
    description: 'Start timestamp of the current renewal period',
    example: null,
    nullable: true,
    format: 'date-time',
  })
  renewal_period_start: string | null;

  @ApiProperty({
    description: 'End timestamp of the current renewal period',
    example: null,
    nullable: true,
    format: 'date-time',
  })
  renewal_period_end: string | null;

  @ApiProperty({
    description:
      'Whether the subscription is set to cancel at the end of the billing period',
    example: false,
  })
  cancel_at_period_end: boolean;

  @ApiProperty({
    description: 'The cancel option details',
    example: null,
    nullable: true,
  })
  cancel_option: string | null;

  @ApiProperty({
    description: 'The reason for cancellation',
    example: null,
    nullable: true,
  })
  cancellation_reason: string | null;

  @ApiProperty({
    description: 'Timestamp when the subscription was canceled',
    example: null,
    nullable: true,
    format: 'date-time',
  })
  canceled_at: string | null;

  @ApiProperty({
    description: 'The currency used for payments',
    example: 'usd',
  })
  currency: string;

  @ApiProperty({
    description: 'The company context details',
    type: SubscriptionCompanyDto,
  })
  company: SubscriptionCompanyDto;

  @ApiProperty({
    description: 'The plan associated with this subscription',
    type: SubscriptionPlanDto,
  })
  plan: SubscriptionPlanDto;

  @ApiProperty({
    description: 'The promo code applied to the subscription',
    example: null,
    nullable: true,
  })
  promo_code: string | null;

  @ApiProperty({
    description: 'The product associated with the subscription',
    type: SubscriptionProductDto,
  })
  product: SubscriptionProductDto;

  @ApiProperty({
    description: 'The license key associated with this subscription',
    example: null,
    nullable: true,
  })
  license_key: string | null;

  @ApiProperty({
    description: 'Additional metadata for the subscription',
    example: { is_usage_based: 'false' },
    type: Object,
  })
  metadata: any;

  @ApiProperty({
    description: 'Whether the payment collection is currently paused',
    example: false,
  })
  payment_collection_paused: boolean;

  @ApiProperty({
    description: 'The checkout configuration ID used',
    example: 'ch_123',
  })
  checkout_configuration_id: string;

  @ApiProperty({
    description: 'The price/amount of the membership',
    example: 99.00,
    required: false,
    nullable: true,
  })
  price?: number | null;

  @ApiProperty({
    description: 'The type of the membership plan',
    example: 'renewal',
    required: false,
    nullable: true,
  })
  type?: string | null;

  @ApiProperty({
    description: 'The business customer ID',
    example: 'cust_123',
    required: false,
    nullable: true,
  })
  customerId?: string | null;
}

export class CustomerSubscriptionsListResponseDto {
  @ApiProperty({
    description: 'List of customer subscriptions',
    type: [CustomerSubscriptionResponseDto],
  })
  items: CustomerSubscriptionResponseDto[];

  @ApiProperty({
    description: 'Total count of subscriptions matching the filters',
    example: 1,
  })
  total_count: number;
}

export class ResolvedAddonDto {
  @ApiProperty({
    description: 'Unique product ID of the addon',
    example: 'prod_addon_123',
  })
  productId: string;

  @ApiProperty({
    description: 'Display name of the addon',
    example: 'Extra Seats add-on',
  })
  name: string;

  @ApiProperty({
    description: 'URL of the addon image',
    example: null,
    nullable: true,
  })
  imageUrl: string | null;

  @ApiProperty({
    description: 'The purchased quantity of the addon',
    example: 3,
  })
  quantity: number;
}

export class SubscriptionDetailProductDto {
  @ApiProperty({
    description: 'The product unique ID',
    example: 'prod_123',
  })
  id: string;

  @ApiProperty({
    description: 'The product name',
    example: 'My Pro Product',
  })
  name: string;

  @ApiProperty({
    description: 'Product base price',
    example: 99.00,
  })
  price: number;

  @ApiProperty({
    description: 'Base currency',
    example: 'usd',
  })
  currency: string;

  @ApiProperty({
    description: 'Metadata JSON payload',
    example: {},
    required: false,
    type: Object,
  })
  metadata?: any;

  @ApiProperty({
    description: 'Pricing type, e.g. one-time or renewal',
    example: 'renewal',
  })
  pricingType: string;
}

export class SubscriptionDetailResponseDto {
  @ApiProperty({
    description: 'The main subscription details',
    type: CustomerSubscriptionResponseDto,
  })
  subscription: CustomerSubscriptionResponseDto;

  @ApiProperty({
    description: 'The subscription payments / invoice billing history',
    type: [PaymentResponseDto],
  })
  payments: PaymentResponseDto[];

  @ApiProperty({
    description: 'List of purchased addons associated with this subscription',
    type: [ResolvedAddonDto],
  })
  purchasedAddons: ResolvedAddonDto[];

  @ApiProperty({
    description: 'The core product information associated with this subscription',
    type: SubscriptionDetailProductDto,
    nullable: true,
  })
  product: SubscriptionDetailProductDto | null;
}

export class SubscriptionSeatAdjustmentResponseDto {
  @ApiProperty({
    description: 'Indicates if the seat adjustment was successful',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'The customer subscription ID',
    example: 'mem_123',
  })
  subscriptionId: string;

  @ApiProperty({
    description: 'The unique ID of the addon product',
    example: 'prod_seat_123',
  })
  addonProductId: string;

  @ApiProperty({
    description: 'The previous seat quantity',
    example: 2,
  })
  oldQuantity: number;

  @ApiProperty({
    description: 'The new seat quantity after adjustment',
    example: 5,
  })
  newQuantity: number;

  @ApiProperty({
    description: 'The difference in seat quantity',
    example: 3,
  })
  quantityDelta: number;

  @ApiProperty({
    description: 'The proration strategy type applied',
    example: 'do_not_bill',
  })
  prorationType: string;

  @ApiProperty({
    description: 'Calculated pro-rata price cost impact in currency unit (charged or credited)',
    example: 0.00,
  })
  costImpact: number;

  @ApiProperty({
    description: 'Billing currency',
    example: 'usd',
  })
  currency: string;
}
