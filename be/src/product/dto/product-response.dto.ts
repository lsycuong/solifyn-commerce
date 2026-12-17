import { ApiProperty } from '@nestjs/swagger';

export class ProductResponseDto {
  @ApiProperty({
    description: 'The unique identifier (UUID) of the product.',
    format: 'uuid',
    example: 'prod_9z8x7c6v5b4n',
  })
  id: string;

  @ApiProperty({
    description: 'The display name of the product.',
    example: 'Enterprise SaaS Plan',
  })
  name: string;

  @ApiProperty({
    description: 'The price amount of the product (e.g. 29.00).',
    example: 99.0,
  })
  price: number;

  @ApiProperty({
    description: 'The three-letter ISO currency code (e.g. USD, VND, EUR).',
    example: 'USD',
  })
  currency: string;

  @ApiProperty({
    description: 'A comprehensive rich text description of the product.',
    required: false,
    nullable: true,
    example:
      'Unlock premium API integration, custom webhooks, dedicated server bandwidth, and priority 24/7 business-critical support tiers.',
  })
  description?: string;

  @ApiProperty({
    description: 'The lifecycle status of the product (e.g. ACTIVE, ARCHIVED).',
    example: 'ACTIVE',
  })
  status: string;

  @ApiProperty({
    description: 'URL of the product cover image.',
    nullable: true,
    example:
      'https://assets.solifyn.com/images/products/saas-enterprise.png',
  })
  imageUrl?: string;

  @ApiProperty({
    description: 'The tax classification for the product.',
    enum: ['digital_products', 'saas', 'physical_products', 'service'],
    example: 'saas',
  })
  taxCategory: string;

  @ApiProperty({
    description: 'Pricing model of the product.',
    enum: ['usage_based', 'one_time', 'renewal'],
    example: 'one_time',
  })
  pricingType: string;

  @ApiProperty({
    description: 'Discount value as a percentage or fixed amount.',
    nullable: true,
    example: 0,
  })
  discount?: number;

  @ApiProperty({
    description:
      'Indicates if the product issues a cryptographically secure software license key upon checkout completion.',
    example: true,
  })
  hasLicenseKey: boolean;

  @ApiProperty({
    description:
      'Whether the product includes digital file downloads upon purchase.',
    example: false,
  })
  hasDigitalDelivery: boolean;

  @ApiProperty({
    description: 'Whether the product includes GitHub repository access.',
    example: false,
  })
  hasGithubAccess: boolean;

  @ApiProperty({
    description: 'GitHub repository to grant access to (format: owner/repo).',
    nullable: true,
    example: 'solifyn/premium-app',
  })
  githubRepo?: string;

  @ApiProperty({
    description: 'GitHub collaborator permission level.',
    nullable: true,
    enum: ['pull', 'triage', 'push', 'maintain', 'admin'],
    example: 'pull',
  })
  githubPermission?: string;

  @ApiProperty({
    description: 'Whether the product includes Discord role access.',
    example: false,
  })
  hasDiscordAccess: boolean;

  @ApiProperty({
    description: 'Discord Guild (Server) ID to grant access to.',
    nullable: true,
    example: '123456789012345678',
  })
  discordGuildId?: string;

  @ApiProperty({
    description: 'Discord Role ID to assign to the user.',
    nullable: true,
    example: '876543210987654321',
  })
  discordRoleId?: string;

  @ApiProperty({
    description:
      'Whether the product price already includes applicable sales taxes.',
    example: false,
  })
  isTaxInclusive: boolean;

  @ApiProperty({
    type: 'integer',
    description:
      'The subscription billing cycle interval in days (for subscription products).',
    nullable: true,
    example: null,
  })
  billingPeriod?: number;

  @ApiProperty({
    type: 'integer',
    description: 'Trial duration in days for subscription products.',
    nullable: true,
    example: null,
  })
  trialPeriodDays?: number;

  @ApiProperty({
    type: 'integer',
    description:
      'Automatic expiration period in days for the subscription entitlement.',
    nullable: true,
    example: null,
  })
  expirationDays?: number;

  @ApiProperty({
    description:
      'Custom text displayed on customer credit card statements for purchases of this product.',
    nullable: true,
    example: 'SOLIFYN*SAAS',
  })
  statementDescriptor?: string;

  @ApiProperty({
    description:
      'Indicates if customers are allowed to enter a custom pricing amount at checkout.',
    example: false,
  })
  payWhatYouWant: boolean;

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'string' },
    description:
      'Custom developer metadata key-value pairs associated with the product.',
    nullable: true,
    example: { tier: 'enterprise', department: 'engineering' },
  })
  metadata?: Record<string, string>;

  @ApiProperty({
    description:
      'Custom form field questions to ask the customer during checkout.',
    nullable: true,
    type: 'array',
    items: { type: 'object' },
    example: [
      {
        id: '57aa2241-eae4-43dc-b9ae-36069b84b2da',
        name: 'Discord Username',
        order: 0,
        required: true,
        field_type: 'text',
        placeholder: 'e.g. your_discord#1234',
      },
      {
        id: 'c86da32a-a967-457c-815b-c3440294d70b',
        name: 'Company Name',
        order: 1,
        required: false,
        field_type: 'text',
        placeholder: 'e.g. Acme Corp (Optional)',
      },
    ],
  })
  customFields?: any[];

  @ApiProperty({
    type: 'integer',
    description: 'Available stock quantity, or null for unlimited inventory.',
    nullable: true,
    example: null,
  })
  stock?: number;

  @ApiProperty({
    type: 'integer',
    description:
      'Maximum number of simultaneous active instances/devices allowed per issued license key (applicable if hasLicenseKey is true).',
    example: 5,
  })
  activationLimit: number;

  @ApiProperty({
    description:
      "Defines if the product is listed publicly on the merchant's storefront template.",
    example: true,
  })
  isListed: boolean;

  @ApiProperty({
    description: 'Whether the product is free.',
    example: false,
  })
  isFree: boolean;

  @ApiProperty({
    description: 'Timestamp indicating exactly when the product was created.',
    format: 'date-time',
    example: '2026-05-18T12:00:00.000Z',
  })
  createdAt: string;

  @ApiProperty({
    description: 'Timestamp indicating when the product was last modified.',
    format: 'date-time',
    example: '2026-05-18T12:00:00.000Z',
  })
  updatedAt: string;

  @ApiProperty({
    description: 'Indicates if the product has been permanently deleted.',
    example: false,
  })
  isPermanentlyDeleted: boolean;

  @ApiProperty({
    description: 'Optional brand identifier.',
    nullable: true,
    example: 'brd_4e29285b8sdf34ff51e07d4',
  })
  brandId?: string;

  @ApiProperty({
    description: 'Secure link for digital delivery.',
    nullable: true,
    example: null,
  })
  digitalLink?: string;

  @ApiProperty({
    description: 'Special instructions provided upon purchase.',
    nullable: true,
    example:
      'Log in to your Solifyn developer dashboard and enter your license key to activate the premium SaaS resources.',
  })
  instructions?: string;

  @ApiProperty({
    description: 'Custom message displayed when a license key is activated.',
    nullable: true,
    example:
      'Activation successful. Welcome to the Solifyn Enterprise Plan!',
  })
  activationMessage?: string;

  @ApiProperty({
    type: 'integer',
    description: 'Number of hours until the license key expires.',
    nullable: true,
    example: 8760,
  })
  expiryHours?: number;

  @ApiProperty({
    description: 'The unique identifier of the business owning this product.',
    example: 'biz_4r5t6y7u8i9o',
  })
  businessId: string;
}
