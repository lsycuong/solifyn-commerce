import { ApiProperty } from '@nestjs/swagger';

export class WithdrawalResponseDto {
  @ApiProperty({ description: 'The local withdrawal ID', example: 'wd_123' })
  id: string;

  @ApiProperty({ description: 'The Whop withdrawal ID', example: 'wdrl_123' })
  whopId: string;

  @ApiProperty({ description: 'The amount withdrawn in cents', example: 1000 })
  amount: number;

  @ApiProperty({ description: 'Three-letter ISO currency code', example: 'usd' })
  currency: string;

  @ApiProperty({
    description: 'The status of the withdrawal request',
    example: 'completed',
  })
  status: string;

  @ApiProperty({
    description: 'Fee amount charged for the withdrawal in cents',
    required: false,
    nullable: true,
    example: 150,
  })
  feeAmount?: number;

  @ApiProperty({
    description: 'The fee structure type (inclusive or exclusive)',
    required: false,
    nullable: true,
    example: 'exclusive',
  })
  feeType?: string;

  @ApiProperty({
    description: 'Markup fee applied in cents',
    required: false,
    nullable: true,
    example: 50,
  })
  markupFee?: number;

  @ApiProperty({
    description: 'Speed of withdrawal (standard, instant)',
    required: false,
    nullable: true,
    example: 'standard',
  })
  speed?: string;

  @ApiProperty({
    description: 'Bank trace or reference code for tracking the payout',
    required: false,
    nullable: true,
    example: 'TR123456789',
  })
  traceCode?: string;

  @ApiProperty({
    description: 'The name of the entity or account paying out',
    required: false,
    nullable: true,
    example: 'Whop Payments',
  })
  payerName?: string;

  @ApiProperty({
    description: 'Error message if the withdrawal failed',
    required: false,
    nullable: true,
    example: 'Insufficient funds in balance',
  })
  errorMessage?: string;

  @ApiProperty({
    description: 'The business ID associated with this withdrawal',
    example: 'biz_123',
  })
  businessId: string;

  @ApiProperty({
    description: 'Timestamp when the withdrawal was requested',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the withdrawal status was updated',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  updatedAt: Date;
}

export class WithdrawalListResponseDto {
  @ApiProperty({
    description: 'List of withdrawals',
    type: [WithdrawalResponseDto],
  })
  items: WithdrawalResponseDto[];

  @ApiProperty({
    description: 'Total count of withdrawals matching filters',
    example: 5,
  })
  total_count: number;
}

export class PayoutMethodResponseDto {
  @ApiProperty({ description: 'The payout method ID', example: 'pm_123' })
  id: string;

  @ApiProperty({ description: 'Type of payout method (e.g. bank_account, stripe)', example: 'bank_account' })
  type: string;

  @ApiProperty({ description: 'Status of the payout method', example: 'active' })
  status: string;

  @ApiProperty({
    description: 'Metadata and details of the bank/card associated',
    required: false,
    type: Object,
  })
  details?: Record<string, any>;
}

export class PayoutMethodListResponseDto {
  @ApiProperty({
    description: 'List of payout methods available for the business',
    type: [PayoutMethodResponseDto],
  })
  data: PayoutMethodResponseDto[];
}

export class VerificationResponseDto {
  @ApiProperty({ description: 'The verification check ID', example: 'ver_123' })
  id: string;

  @ApiProperty({ description: 'Status of verification (pending, verified, rejected)', example: 'verified' })
  status: string;

  @ApiProperty({ description: 'Verification type (identity, business, address)', example: 'identity' })
  type: string;

  @ApiProperty({
    description: 'Details and requirements of the verification check',
    required: false,
    type: Object,
  })
  details?: Record<string, any>;
}

export class VerificationListResponseDto {
  @ApiProperty({
    description: 'List of verifications for the payout account',
    type: [VerificationResponseDto],
  })
  data: VerificationResponseDto[];
}

export class PayoutAccountResponseDto {
  @ApiProperty({ description: 'The payout account ID', example: 'acct_123' })
  id: string;

  @ApiProperty({ description: 'Status of the payout account onboarding', example: 'active' })
  status: string;

  @ApiProperty({
    description: 'Onboarding capability status flags (e.g., transfers, payouts)',
    required: false,
    type: Object,
  })
  capabilities?: Record<string, any>;
}

export class PayoutAccessTokenResponseDto {
  @ApiProperty({ description: 'The temporary access token for embed portals', example: 'token_abc123' })
  access_token: string;

  @ApiProperty({
    description: 'Expiration timestamp of the access token',
    example: '2025-01-01T13:00:00Z',
    format: 'date-time',
  })
  expires_at: string;
}

export class PayoutAccountLinkResponseDto {
  @ApiProperty({
    description: 'The URL redirecting to the Stripe Express onboarding/portal',
    example: 'https://connect.stripe.com/express/oauth/authorize...',
  })
  url: string;

  @ApiProperty({
    description: 'Expiration timestamp of the link',
    example: '2025-01-01T12:30:00Z',
    format: 'date-time',
  })
  expires_at: string;
}
