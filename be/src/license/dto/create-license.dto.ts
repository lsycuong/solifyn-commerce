import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsEmail,
  IsDateString,
  MaxLength,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLicenseDto {
  @ApiProperty({
    description:
      'The unique product identifier (internal product ID or UUID) for which the license key will be issued.',
    format: 'uuid',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  productId: string;

  @ApiProperty({
    description:
      'The unique customer identifier (internal customer ID or UUID) who will own this license key.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  customerId: string;

  @ApiProperty({
    description:
      'The maximum number of concurrent device or server activations allowed for this license key.',
    type: 'integer',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  activationLimit?: number;

  @ApiProperty({
    description:
      'Relative validity period of the license in hours starting from the time of creation.',
    type: 'integer',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  expiryHours?: number;

  @ApiProperty({
    description:
      'Optional custom license key string. If not provided, a random uppercase cryptographic serial key (e.g., ABCD-EFGH) will be generated automatically.',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  @Matches(/^[A-Z0-9\-]+$/)
  key?: string;

  // Internal/legacy validation fields (hidden from Swagger OpenAPI docs)
  @IsEmail()
  @IsOptional()
  @MaxLength(255)
  customerEmail?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  customerName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  customerPhone?: string;

  @IsNumber()
  @IsOptional()
  downloadLimit?: number;

  @IsDateString()
  @IsOptional()
  expiresAt?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  manualKey?: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  activationMessage?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  paymentId?: string;
}
