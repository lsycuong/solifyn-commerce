import { ApiProperty } from '@nestjs/swagger';

export class DiscountResponseDto {
  @ApiProperty({
    type: 'string',
    description:
      'The unique prefix-based identifier of the discount (e.g., `disc_cs8f67sd7f6fw3fs`).',
    example: 'disc_cs8f67sd7f6fw3fs',
  })
  id: string;

  @ApiProperty({
    type: 'string',
    description: 'Alias for the unique identifier of the discount.',
    example: 'disc_cs8f67sd7f6fw3fs',
  })
  discount_id: string;

  @ApiProperty({
    type: 'string',
    description: 'The unique discount code (e.g. SAVE10) used during checkout.',
  })
  code: string;

  @ApiProperty({
    type: 'string',
    description:
      'The customer-facing name of the discount code (e.g. Summer Sale).',
    required: false,
  })
  name?: string;

  @ApiProperty({
    type: 'string',
    enum: ['percentage', 'fixed_amount'],
    description: 'The discount calculation type: percentage or fixed_amount.',
  })
  type: string;

  @ApiProperty({
    type: 'integer',
    description:
      'The discount value. For percentage type, it is in basis points (e.g. 1000 = 10.00%). For fixed_amount type, it is in cents (e.g. 1000 = $10.00).',
  })
  amount: number;

  @ApiProperty({
    type: 'integer',
    nullable: true,
    description:
      'Maximum number of times this discount code can be redeemed. Null represents unlimited usage.',
  })
  usageLimit?: number | null;

  @ApiProperty({
    type: 'integer',
    nullable: true,
    description:
      'Alias for the maximum number of times this discount code can be redeemed.',
  })
  usage_limit?: number | null;

  @ApiProperty({
    type: 'integer',
    description:
      'The number of times this discount code has been successfully redeemed.',
  })
  timesUsed: number;

  @ApiProperty({
    type: 'integer',
    description:
      'Alias for the number of times this discount code has been successfully redeemed.',
  })
  times_used: number;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    nullable: true,
    description:
      'The expiration timestamp after which the discount code is no longer valid.',
  })
  expiresAt?: string | null;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    nullable: true,
    description:
      'Alias for the expiration timestamp after which the discount code is no longer valid.',
  })
  expires_at?: string | null;

  @ApiProperty({
    type: 'string',
    enum: ['active', 'expired'],
    description: 'The current status of the discount.',
  })
  status: string;

  @ApiProperty({
    type: 'string',
    description:
      'The unique identifier associated with the business this discount belongs to.',
  })
  businessId: string;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    description: 'Timestamp indicating exactly when the discount was created.',
  })
  createdAt: string;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    description:
      'Alias for the timestamp indicating exactly when the discount was created.',
  })
  created_at: string;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    description: 'Timestamp indicating when the discount was last updated.',
  })
  updatedAt: string;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    description:
      'Alias for the timestamp indicating when the discount was last updated.',
  })
  updated_at: string;
}
