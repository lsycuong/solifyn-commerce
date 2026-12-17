import { ApiProperty } from '@nestjs/swagger';

export class BusinessResponseDto {
  @ApiProperty({ description: 'The unique business ID', example: 'biz_123' })
  id: string;

  @ApiProperty({ description: 'Title or name of the business', example: 'Acme Inc' })
  title: string;

  @ApiProperty({
    description: 'A description explaining what the business does',
    required: false,
    nullable: true,
    example: 'Premium tools and subscriptions',
  })
  description?: string;

  @ApiProperty({ description: 'The Whop Company ID', example: 'comp_123' })
  whopId: string;

  @ApiProperty({ description: 'The merchant owner ID', example: 'mer_123' })
  merchantId: string;

  @ApiProperty({ description: 'Whether the business has been KYC-verified on Whop', example: true })
  verified: boolean;

  @ApiProperty({ description: 'Whether auto-emails are enabled for customers', example: true })
  sendCustomerEmails: boolean;

  @ApiProperty({ description: 'Total members/customers under this business', example: 100 })
  memberCount: number;

  @ApiProperty({
    description: 'Whop friendly URL path route',
    required: false,
    nullable: true,
    example: 'acme',
  })
  route?: string;

  @ApiProperty({ description: 'The default currency of the business', example: 'USD' })
  defaultCurrency: string;

  @ApiProperty({ description: 'Number of published user reviews on Whop', example: 15 })
  publishedReviewsCount: number;

  @ApiProperty({
    description: 'Custom key-value metadata',
    required: false,
    type: Object,
  })
  metadata?: any;

  @ApiProperty({
    description: 'The target audience description',
    required: false,
    nullable: true,
    example: 'Developers and creators',
  })
  targetAudience?: string;

  @ApiProperty({
    description: 'Social links setup',
    required: false,
    type: Object,
  })
  socialLinks?: any;

  @ApiProperty({
    description: 'Markdown instructions for affiliates',
    required: false,
    nullable: true,
    example: 'Promote our tools and earn 30% commission.',
  })
  affiliateInstructions?: string;

  @ApiProperty({
    description: 'Whop account creation timestamp',
    required: false,
    nullable: true,
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  whopCreatedAt?: Date;

  @ApiProperty({
    description: 'Whop account last updated timestamp',
    required: false,
    nullable: true,
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  whopUpdatedAt?: Date;

  @ApiProperty({
    description: 'Timestamp when the business record was created',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the business record was last updated',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Brand logo image URL resolved from primary brand',
    required: false,
    nullable: true,
    example: 'https://acme.com/logo.png',
  })
  logoUrl?: string;
}

export class CreateFullBusinessResponseDto {
  @ApiProperty({ description: 'Indicates if creation was successful', example: true })
  success: boolean;

  @ApiProperty({ description: 'The newly created business ID', example: 'biz_123' })
  businessId: string;
}
