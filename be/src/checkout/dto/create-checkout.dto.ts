import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsInt, Min, MaxLength, IsEmail, IsNumber } from 'class-validator';

export class CreateCheckoutDto {
  @ApiProperty({ description: 'The public product identifier (product ID)', example: 'prod_XXXXXXXXXXX' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  productId: string;

  @ApiPropertyOptional({ description: 'Three-letter ISO currency code (lowercase)', example: 'usd' })
  @IsString()
  @IsOptional()
  @MaxLength(3)
  currency?: string;

  @ApiPropertyOptional({ description: 'The quantity of items to buy', example: 1, default: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  quantity?: number;

  @ApiPropertyOptional({ description: 'Discount code to apply', example: 'PROMO10' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  discountCode?: string;

  @ApiPropertyOptional({ description: 'Custom price paid by customer (for Pay What You Want products)', example: 15.0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  customPrice?: number;

  @ApiPropertyOptional({ description: 'Email address of the customer', example: 'customer@example.com' })
  @IsEmail()
  @IsOptional()
  @MaxLength(150)
  customerEmail?: string;

  @ApiPropertyOptional({ description: 'JSON metadata or checkout custom information' })
  @IsOptional()
  checkoutData?: any;

  @ApiPropertyOptional({ description: 'Custom text fields required for the purchase' })
  @IsOptional()
  customFields?: any;

  @ApiPropertyOptional({ description: 'Affiliate partner tracking code', example: 'partner_abc' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  aff?: string;

  @ApiPropertyOptional({ description: 'The existing checkout database ID to validate / update', example: '019e56ba-9832-72ae-XXXXXXXXXXX' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  checkoutId?: string;
}

export class CreateCollectionCheckoutDto {
  @ApiProperty({ description: 'The database ID of the collection to checkout', example: 'col_123' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  collectionId: string;

  @ApiPropertyOptional({ description: 'Quantity of collections to buy', example: 1, default: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  quantity?: number;

  @ApiPropertyOptional({ description: 'Discount code to apply', example: 'PROMO10' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  discountCode?: string;

  @ApiPropertyOptional({ description: 'Affiliate tracking code', example: 'partner_abc' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  aff?: string;

  @ApiPropertyOptional({ description: 'Custom text fields / selected addons' })
  @IsOptional()
  customFields?: any;
}
