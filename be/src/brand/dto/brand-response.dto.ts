import { ApiProperty } from '@nestjs/swagger';

export class BrandResponseDto {
  @ApiProperty({ description: 'The unique brand ID', example: 'brd_123' })
  id: string;

  @ApiProperty({ description: 'The brand name', example: 'Acme Corp' })
  name: string;

  @ApiProperty({
    description: 'The website URL associated with the brand',
    required: false,
    nullable: true,
    example: 'https://acme.com',
  })
  websiteUrl?: string;

  @ApiProperty({
    description: 'Support email address for customer service',
    required: false,
    nullable: true,
    example: 'support@acme.com',
  })
  supportEmail?: string;

  @ApiProperty({
    description: 'Short description of the brand',
    required: false,
    nullable: true,
    example: 'A leading provider of ACME tools.',
  })
  description?: string;

  @ApiProperty({
    description: 'Brand logo image URL',
    required: false,
    nullable: true,
    example: 'https://acme.com/logo.png',
  })
  logoUrl?: string;

  @ApiProperty({
    description: 'Whether this is the primary brand for the merchant business',
    example: true,
  })
  isPrimary: boolean;

  @ApiProperty({
    description: 'Credit card statement descriptor',
    required: false,
    nullable: true,
    example: 'ACME CORP INC',
  })
  statementDescriptor?: string;

  @ApiProperty({
    description: 'The merchant ID owning the brand',
    example: 'mer_123',
  })
  merchantId: string;

  @ApiProperty({
    description: 'The business ID linked to the brand',
    required: false,
    nullable: true,
    example: 'biz_123',
  })
  businessId?: string;

  @ApiProperty({
    description: 'Timestamp when the brand was created',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the brand was last updated',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  updatedAt: Date;
}
