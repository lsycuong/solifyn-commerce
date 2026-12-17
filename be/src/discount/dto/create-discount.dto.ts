import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsDateString,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDiscountDto {
  @ApiProperty({
    type: 'string',
    description:
      'Unique discount code string (will be automatically capitalized).',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code: string;

  @ApiProperty({
    type: 'string',
    description: 'Customer-facing name of the discount.',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @ApiProperty({
    type: 'string',
    enum: ['percentage', 'fixed_amount'],
    description: 'Calculation type: percentage or fixed_amount.',
  })
  @IsEnum(['percentage', 'fixed_amount'])
  type: 'percentage' | 'fixed_amount';

  @ApiProperty({
    type: 'number',
    description:
      'The discount value. If percentage, enter value like 10 for 10%. If fixed_amount, enter value like 10 for $10.00.',
  })
  @IsNotEmpty()
  amount: any;

  @ApiProperty({
    type: 'integer',
    nullable: true,
    description: 'Maximum number of redemptions allowed.',
    required: false,
  })
  @IsOptional()
  usage_limit?: any;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    nullable: true,
    description: 'Expiration timestamp for the discount.',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  expires_at?: string;

  @ApiProperty({
    type: 'integer',
    nullable: true,
    description: 'Number of subscription cycles this discount applies to.',
    required: false,
  })
  @IsOptional()
  subscription_cycles?: any;

  @ApiProperty({
    type: 'array',
    items: { type: 'string' },
    description: 'List of product IDs this discount is restricted to.',
    required: false,
  })
  @IsOptional()
  restricted_to?: any;

  @ApiProperty({
    type: 'boolean',
    description: 'Whether to preserve the discount when subscription plan changes.',
    required: false,
  })
  @IsOptional()
  preserve_on_plan_change?: any;

  @ApiProperty({
    type: 'object',
    description: 'Custom metadata for the discount.',
    required: false,
  } as any)
  @IsOptional()
  metadata?: any;
}
