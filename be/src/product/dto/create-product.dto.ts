import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
  IsArray,
  IsObject,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({
    description: 'Product display name.',
    example: 'Enterprise SaaS Plan',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    description: 'A description of the product.',
    required: false,
    example:
      'Unlock premium API integration, custom webhooks, dedicated server bandwidth, and priority 24/7 business-critical support tiers.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(2000)
  description?: string;

  @ApiProperty({ description: 'Price value.', example: 99.0 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  price: number;

  @ApiProperty({
    description: 'Product pricing currency.',
    enum: [
      'USD',
      'SGD',
      'INR',
      'AUD',
      'BRL',
      'CAD',
      'DKK',
      'EUR',
      'NOK',
      'GBP',
      'SEK',
      'CHF',
      'HKD',
      'HUF',
      'JPY',
      'MXN',
      'MYR',
      'PLN',
      'CZK',
      'NZD',
      'AED',
      'COP',
      'RON',
      'THB',
      'BGN',
      'IDR',
      'DOP',
      'PHP',
      'TRY',
      'KRW',
      'TWD',
      'VND',
      'PKR',
      'CLP',
      'UYU',
      'ARS',
      'ZAR',
      'DZD',
      'TND',
      'MAD',
      'KES',
      'KWD',
      'JOD',
      'ALL',
      'XCD',
      'AMD',
      'BSD',
      'BHD',
      'BOB',
      'BAM',
      'KHR',
      'CRC',
      'XOF',
      'EGP',
      'ETB',
      'GMD',
      'GHS',
      'GTQ',
      'GYD',
      'ILS',
      'JMD',
      'MOP',
      'MGA',
      'MUR',
      'MDL',
      'MNT',
      'NAD',
      'NGN',
      'MKD',
      'OMR',
      'PYG',
      'PEN',
      'QAR',
      'RWF',
      'SAR',
      'RSD',
      'LKR',
      'TZS',
      'TTD',
      'UZS',
      'RUB',
      'CNY',
    ],
    default: 'USD',
    example: 'USD',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  currency: string;

  @ApiProperty({
    description: 'URL of the product cover image.',
    required: false,
    example:
      'https://assets.solifyn.com/images/products/saas-enterprise.png',
  })
  @IsString()
  @IsOptional()
  @MaxLength(2083)
  imageUrl?: string;

  @ApiProperty({
    description: 'Tax classification.',
    enum: ['digital_products', 'saas', 'physical_products', 'service'],
    example: 'saas',
  })
  @IsEnum(['digital_products', 'saas', 'physical_products', 'service'])
  @IsNotEmpty()
  taxCategory: string;

  @IsEnum(['usage_based', 'one_time', 'renewal', 'addon'])
  @IsNotEmpty()
  pricingType: string;

  @ApiProperty({
    description: 'Percentage or flat rate discount.',
    required: false,
    example: 0,
  })
  @IsNumber()
  @IsOptional()
  discount?: number;

  @ApiProperty({
    description:
      'Whether to automatically issue license keys upon successful orders.',
    required: false,
    default: false,
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  hasLicenseKey?: boolean;

  @ApiProperty({
    description: 'Whether the purchase includes downloadable files.',
    required: false,
    default: false,
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  hasDigitalDelivery?: boolean;

  @ApiProperty({
    description: 'Whether the purchase includes GitHub repository access.',
    required: false,
    default: false,
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  hasGithubAccess?: boolean;

  @ApiProperty({
    description: 'GitHub repository to grant access to (format: owner/repo).',
    required: false,
    example: 'solifyn/premium-app',
  })
  @IsString()
  @IsOptional()
  @MaxLength(150)
  githubRepo?: string;

  @ApiProperty({
    description: 'GitHub collaborator permission level.',
    required: false,
    enum: ['pull', 'triage', 'push', 'maintain', 'admin'],
    example: 'pull',
  })
  @IsEnum(['pull', 'triage', 'push', 'maintain', 'admin'])
  @IsOptional()
  githubPermission?: string;

  @ApiProperty({
    description: 'Whether the purchase includes Discord server role access.',
    required: false,
    default: false,
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  hasDiscordAccess?: boolean;

  @ApiProperty({
    description: 'Discord Guild (Server) ID to grant access to.',
    required: false,
    example: '123456789012345678',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  discordGuildId?: string;

  @ApiProperty({
    description: 'Discord Role ID to assign to the user.',
    required: false,
    example: '876543210987654321',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  discordRoleId?: string;

  @ApiProperty({
    description: 'Whether the purchase includes Framer Template access.',
    required: false,
    default: false,
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  hasFramerAccess?: boolean;

  @ApiProperty({
    description: 'Framer Template ID to grant access to.',
    required: false,
    example: 'fmt_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  framerTemplateId?: string;

  @ApiProperty({
    description: 'Whether tax is included in the base price.',
    required: false,
    default: false,
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  isTaxInclusive?: boolean;

  @ApiHideProperty()
  @IsString()
  @IsOptional()
  @MaxLength(2083)
  digitalLink?: string;

  @ApiHideProperty()
  @IsString()
  @IsOptional()
  @MaxLength(2000)
  instructions?: string;

  @ApiProperty({
    type: 'integer',
    description:
      'Maximum concurrent activated instances allowed per license key.',
    required: false,
    default: null,
    nullable: true,
    example: null,
  })
  @IsNumber()
  @IsOptional()
  activationLimit?: number;

  @ApiHideProperty()
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  activationMessage?: string;

  @ApiHideProperty()
  @IsOptional()
  expiryValue?: string | number;

  @ApiHideProperty()
  @IsEnum(['days', 'weeks', 'months', 'years'])
  @IsOptional()
  expiryUnit?: string;

  @ApiProperty({
    description:
      'Brand id for the product, if not provided will default to primary brand.',
    required: false,
    nullable: true,
    example: 'brd_4e29285b8sdf34ff51e07d4',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  brandId?: string;

  @ApiProperty({
    type: 'integer',
    description: 'Billing period in days (for Subscription products).',
    required: false,
    example: 30,
  })
  @IsNumber()
  @IsOptional()
  billingPeriod?: number;

  @ApiProperty({
    type: 'integer',
    description: 'Trial duration in days.',
    required: false,
    example: 7,
  })
  @IsNumber()
  @IsOptional()
  trialPeriodDays?: number;

  @ApiProperty({
    type: 'integer',
    description: 'Subscription expiration duration in days.',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  expirationDays?: number;

  @ApiProperty({
    description: 'Custom billing descriptor.',
    required: false,
    example: 'SOLIFYN*SAAS',
  })
  @IsString()
  @IsOptional()
  @MaxLength(22)
  statementDescriptor?: string;

  @ApiProperty({
    description: 'Allow pay-what-you-want pricing.',
    required: false,
    default: false,
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  payWhatYouWant?: boolean;

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'string' },
    description: 'Developer key-value metadata pairs.',
    required: false,
    example: {
      internal_id: '12345',
      campaign: 'summer_sale',
    },
  } as any)
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;

  @ApiProperty({
    description: 'Form field configurations to gather during checkout.',
    required: false,
    type: 'array',
    items: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        required: { type: 'boolean' },
        field_type: { type: 'string' },
        placeholder: { type: 'string' },
      },
    },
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
  } as any)
  @IsArray()
  @IsOptional()
  customFields?: any[];

  @ApiProperty({
    type: 'integer',
    description: 'Initial stock quantity limit.',
    required: false,
    example: 100,
  })
  @IsNumber()
  @IsOptional()
  stock?: number;

  @ApiProperty({
    description: 'Whether the product is publicly visible.',
    required: false,
    default: true,
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  isListed?: boolean;

  @ApiProperty({
    description: 'Whether the product is free of charge.',
    required: false,
    default: false,
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  isFree?: boolean;

  @ApiHideProperty()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  @IsOptional()
  fileIds?: string[];

  @ApiHideProperty()
  @IsArray()
  @IsOptional()
  productMeters?: any[];

  @ApiHideProperty()
  @IsString()
  @IsOptional()
  @MaxLength(100)
  licenseKey?: string;

  @ApiProperty({
    description: 'Product addons configurations.',
    required: false,
    type: 'array',
    items: {
      type: 'object',
      properties: {
        productId: { type: 'string' },
        minQuantity: { type: 'integer' },
        maxQuantity: { type: 'integer' },
        priceOverride: { type: 'number' },
        isSeatAddon: { type: 'boolean' },
      },
    },
  } as any)
  @IsArray()
  @IsOptional()
  addons?: any[];

  @ApiProperty({
    description: 'Array of independent entitlement IDs to link to this product.',
    type: [String],
    required: false,
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  entitlementIds?: string[];
}
