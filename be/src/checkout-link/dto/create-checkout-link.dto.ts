import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumber,
  MaxLength,
  IsEmail,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCheckoutLinkDto {
  @ApiProperty({
    description: 'The friendly display title of this checkout link',
    required: false,
    maxLength: 100,
    example: 'Winter Bundle Checkout',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  title?: string;

  @ApiProperty({
    description: 'Product database/Whop ID to sell',
    example: 'prod_123',
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  productId: string;

  @ApiProperty({
    description: 'Optional collection database ID to sell',
    required: false,
    example: 'col_123',
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  collectionId?: string;

  @ApiProperty({
    description: 'Prefilled customer name for checkout inputs',
    required: false,
    example: 'John Doe',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  customerName?: string;

  @ApiProperty({
    description: 'Prefilled customer email for checkout inputs',
    required: false,
    example: 'customer@gmail.com',
    maxLength: 255,
  })
  @IsString()
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  customerEmail?: string;

  @ApiProperty({
    description: 'Prefilled customer billing address line 1',
    required: false,
    example: '123 Main St',
    maxLength: 255,
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  addressLine1?: string;

  @ApiProperty({
    description: 'Prefilled customer billing city',
    required: false,
    example: 'San Francisco',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  city?: string;

  @ApiProperty({
    description: 'Prefilled customer billing state',
    required: false,
    example: 'CA',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  state?: string;

  @ApiProperty({
    description: 'Prefilled customer billing zip/postal code',
    required: false,
    example: '94111',
    maxLength: 20,
  })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  postalCode?: string;

  @ApiProperty({
    description: 'Prefilled customer billing country (2-letter ISO)',
    required: false,
    example: 'US',
    maxLength: 10,
  })
  @IsString()
  @IsOptional()
  @MaxLength(10)
  country?: string;

  @ApiProperty({
    description: 'Override quantity for checkout session',
    required: false,
    example: 1,
  })
  @IsOptional()
  quantity?: any;

  @ApiProperty({
    description:
      'The absolute URL to redirect to upon successful payment completion',
    required: false,
    example: 'https://mysite.com/success',
    maxLength: 2048,
  })
  @IsString()
  @IsOptional()
  @MaxLength(2048)
  redirectUrl?: string;

  @ApiProperty({
    description:
      'The absolute URL to redirect to if a customer cancels the payment',
    required: false,
    example: 'https://mysite.com/cancel',
    maxLength: 2048,
  })
  @IsString()
  @IsOptional()
  @MaxLength(2048)
  cancelUrl?: string;

  @ApiProperty({
    description:
      'Whether to display discount input form fields on checkout screen',
    required: false,
    default: true,
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  showDiscounts?: boolean;
}
