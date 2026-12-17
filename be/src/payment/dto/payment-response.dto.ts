import { ApiProperty } from '@nestjs/swagger';

export class OrderCustomerDto {
  @ApiProperty({ type: 'string', description: 'The customer identifier.', example: 'usr_123' })
  customer_id: string;

  @ApiProperty({ type: 'string', description: 'The customer email address.', example: 'customer@example.com' })
  email: string;

  @ApiProperty({ type: 'string', description: 'The customer name.', example: 'John Doe' })
  name: string;

  @ApiProperty({ type: 'string', description: 'The customer username.', example: 'johndoe', required: false })
  username?: string;
}

export class OrderBillingDto {
  @ApiProperty({ type: 'string', description: 'Street address.', example: '123 Main St', required: false })
  street?: string;

  @ApiProperty({ type: 'string', description: 'City.', example: 'San Francisco', required: false })
  city?: string;

  @ApiProperty({ type: 'string', description: 'State or province.', example: 'CA', required: false })
  state?: string;

  @ApiProperty({ type: 'string', description: 'Postal or ZIP code.', example: '94105', required: false })
  zipcode?: string;

  @ApiProperty({ type: 'string', description: 'Country code.', example: 'US', required: false })
  country?: string;
}

export class OrderProductCartDto {
  @ApiProperty({ type: 'string', description: 'Product identifier.', example: 'prod_123' })
  id: string;

  @ApiProperty({ type: 'string', description: 'Product name.', example: 'SaaS Pro Access' })
  name: string;

  @ApiProperty({ type: 'integer', description: 'Quantity purchased.', example: 1 })
  quantity: number;

  @ApiProperty({ type: 'integer', description: 'Price per item in cents.', example: 2900 })
  price: number;

  @ApiProperty({ type: 'string', description: 'Pricing type, e.g. one-time or renewal.', example: 'one_time', required: false })
  pricingType?: string;
}

export class OrderDetailDto {
  @ApiProperty({ type: 'array', items: { type: 'string' }, description: 'Snapshot of files accessible after payment.', required: false })
  filesSnapshot?: string[];

  @ApiProperty({ type: 'string', description: 'Assigned license key, if applicable.', example: 'FYN-XXXX-YYYY', required: false })
  licenseKey?: string;

  @ApiProperty({ type: 'string', description: 'Order resolution status.', example: 'completed', required: false })
  status?: string;
}

export class OrderRefundDto {
  @ApiProperty({ type: 'string', description: 'Unique refund identifier.', example: 'ref_123' })
  refund_id: string;

  @ApiProperty({ type: 'string', description: 'Associated payment ID.', example: 'pay_123' })
  payment_id: string;

  @ApiProperty({ type: 'integer', description: 'Refunded amount in cents.', example: 1000 })
  amount: number;

  @ApiProperty({ type: 'string', description: 'Currency code.', example: 'usd' })
  currency: string;

  @ApiProperty({ type: 'string', description: 'Status of refund.', example: 'succeeded' })
  status: string;

  @ApiProperty({ type: 'string', description: 'Reason for refund.', example: 'requested_by_customer', required: false })
  reason?: string;

  @ApiProperty({ type: 'boolean', description: 'Whether it is a partial refund.', example: true })
  is_partial: boolean;

  @ApiProperty({ type: 'string', format: 'date-time', description: 'Refund creation timestamp.', example: '2026-05-22T08:00:00Z' })
  created_at: string;
}

export class PaymentResponseDto {
  @ApiProperty({ type: 'string', description: 'Unique internal database identifier.', example: 'pay_123' })
  id: string;

  @ApiProperty({ type: 'string', description: 'The invoice print URL.', example: 'https://solifyn.com/transactions/payments/pay_123/print' })
  invoice_url: string;

  @ApiProperty({ type: OrderCustomerDto, description: 'Customer details.' })
  customer: OrderCustomerDto;

  @ApiProperty({ type: 'integer', description: 'Total paid amount in cents.', example: 2900 })
  total_amount: number;

  @ApiProperty({ type: 'integer', description: 'Subtotal amount in cents.', example: 2900 })
  subtotal: number;

  @ApiProperty({ type: 'number', description: 'Total paid amount converted to USD.', example: 30.60, required: false })
  usdTotal?: number;

  @ApiProperty({ type: 'integer', description: 'Tax amount in cents.', example: 0 })
  tax_amount: number;

  @ApiProperty({ type: 'integer', description: 'Application fee in cents.', example: 150 })
  application_fee: number;

  @ApiProperty({ type: 'integer', description: 'Net amount after fees in cents.', example: 2750 })
  amount_after_fees: number;

  @ApiProperty({ type: 'string', description: 'Currency code.', example: 'usd' })
  currency: string;

  @ApiProperty({ type: 'string', description: 'Current status of the payment.', example: 'paid' })
  status: string;

  @ApiProperty({ type: 'string', format: 'date-time', description: 'Payment creation timestamp.', example: '2026-05-22T08:00:00Z' })
  created_at: string;

  @ApiProperty({ type: 'string', format: 'date-time', description: 'Payment completion/paid timestamp.', example: '2026-05-22T08:05:00Z', required: false })
  paidAt?: string;

  @ApiProperty({ type: 'string', description: 'Payment method utilized.', example: 'card' })
  payment_method: string;

  @ApiProperty({ type: 'string', description: 'Last four digits of card used.', example: '4242', required: false })
  card_last_four?: string;

  @ApiProperty({ type: 'string', description: 'Card network/brand.', example: 'visa', required: false })
  card_network?: string;

  @ApiProperty({ type: 'string', description: 'Card type.', example: 'visa', required: false })
  card_type?: string;

  @ApiProperty({ type: OrderBillingDto, description: 'Billing address details.', required: false })
  billing?: OrderBillingDto;

  @ApiProperty({ type: [OrderProductCartDto], description: 'Products purchased in this order.' })
  product_cart: OrderProductCartDto[];

  @ApiProperty({ type: 'object', description: 'Custom metadata payload associated with this payment.', required: false } as any)
  metadata?: any;

  @ApiProperty({ type: OrderDetailDto, description: 'Order details snapshot.', required: false })
  order?: OrderDetailDto;

  @ApiProperty({ type: 'boolean', description: 'Indicates whether the order is eligible for refund.', example: true })
  refundable: boolean;

  @ApiProperty({ type: [OrderRefundDto], description: 'List of refunds associated with this payment.', required: false })
  refunds?: OrderRefundDto[];

  @ApiProperty({ type: 'string', description: 'Business unique ID identifier.', example: 'biz_123' })
  businessId: string;

  @ApiProperty({ type: 'string', description: 'Business display title/name.', example: 'Acme SaaS Corp' })
  businessName: string;

  @ApiProperty({ type: 'string', description: 'Billing reason detail.', example: 'subscription_cycle', required: false })
  billing_reason?: string;
}
