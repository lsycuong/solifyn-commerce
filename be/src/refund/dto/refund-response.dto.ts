import { ApiProperty } from '@nestjs/swagger';

export class RefundResponseDto {
  @ApiProperty({
    description: 'The refund ID',
    example: 'ref_123',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({ description: 'The Whop Refund ID', example: 'rf_xyz123' })
  whopId: string;

  @ApiProperty({
    description: 'Client-generated key to prevent duplicate refunds',
    example: 'idemp_abc123',
    required: false,
    nullable: true,
  })
  idempotencyKey?: string;

  @ApiProperty({ description: 'Refunded amount', example: 10.5, type: Number })
  amount: number;

  @ApiProperty({ description: 'Currency code', example: 'USD' })
  currency: string;

  @ApiProperty({
    description: 'Status of the refund',
    example: 'succeeded',
    enum: ['pending', 'succeeded', 'failed', 'canceled'],
  })
  status: string;

  @ApiProperty({
    description: 'The payment provider used',
    example: 'stripe',
    required: false,
    nullable: true,
  })
  provider?: string;

  @ApiProperty({
    description: 'Reason for the refund',
    example: 'requested_by_customer',
    required: false,
    nullable: true,
  })
  reason?: string;

  @ApiProperty({
    description: 'Acquirer Reference Number (ARN) or tracking number',
    example: 'ARN123456789',
    required: false,
    nullable: true,
  })
  referenceValue?: string;

  @ApiProperty({
    description: 'The associated Payment ID',
    example: 'pay_123',
    format: 'uuid',
  })
  paymentId: string;

  @ApiProperty({
    description: 'Timestamp when the refund was processed by the provider',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
    required: false,
    nullable: true,
  })
  providerCreatedAt?: Date;

  @ApiProperty({
    description: 'Timestamp when the refund was created in our system',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the refund was last updated',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  updatedAt: Date;
}
