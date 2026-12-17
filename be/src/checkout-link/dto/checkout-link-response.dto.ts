import { ApiProperty } from '@nestjs/swagger';

export class CheckoutLinkResponseDto {
  @ApiProperty({
    description: 'The checkout link ID',
    example: 'chk_123',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'The title of the checkout link',
    example: 'Winter Bundle Checkout',
    required: false,
    nullable: true,
  })
  title?: string;

  @ApiProperty({
    description: 'The linked Product ID',
    example: 'prod_123',
    required: false,
    nullable: true,
  })
  productId?: string;

  @ApiProperty({
    description: 'The linked Collection ID',
    example: 'col_123',
    required: false,
    nullable: true,
  })
  collectionId?: string;

  @ApiProperty({
    description: 'Pre-filled customer name',
    example: 'John Doe',
    required: false,
    nullable: true,
  })
  customerName?: string;

  @ApiProperty({
    description: 'Pre-filled customer email',
    example: 'customer@example.com',
    required: false,
    nullable: true,
  })
  customerEmail?: string;

  @ApiProperty({
    description: 'Pre-filled address line 1',
    example: '123 Main St',
    required: false,
    nullable: true,
  })
  addressLine1?: string;

  @ApiProperty({
    description: 'Pre-filled city',
    example: 'New York',
    required: false,
    nullable: true,
  })
  city?: string;

  @ApiProperty({
    description: 'Pre-filled state',
    example: 'NY',
    required: false,
    nullable: true,
  })
  state?: string;

  @ApiProperty({
    description: 'Pre-filled postal code',
    example: '10001',
    required: false,
    nullable: true,
  })
  postalCode?: string;

  @ApiProperty({
    description: 'Pre-filled country',
    example: 'US',
    required: false,
    nullable: true,
  })
  country?: string;

  @ApiProperty({ description: 'Quantity to purchase', example: 1 })
  quantity: number;

  @ApiProperty({
    description: 'URL to redirect to after successful payment',
    example: 'https://example.com/success',
    required: false,
    nullable: true,
  })
  redirectUrl?: string;

  @ApiProperty({
    description: 'URL to redirect to if payment is cancelled',
    example: 'https://example.com/cancel',
    required: false,
    nullable: true,
  })
  cancelUrl?: string;

  @ApiProperty({
    description: 'Whether to show discounts on the checkout page',
    example: true,
  })
  showDiscounts: boolean;

  @ApiProperty({
    description: 'Timestamp when the link was created',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the link was last updated',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  updatedAt: Date;
}
