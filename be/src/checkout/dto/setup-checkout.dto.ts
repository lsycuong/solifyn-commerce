import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateSetupCheckoutDto {
  @ApiProperty({
    description: 'The Whop/Stripe company ID context',
    example: 'biz_xxxxxxxxxxxxxx',
  })
  @IsNotEmpty()
  @IsString()
  companyId: string;

  @ApiProperty({
    description: 'Currency for setup mode',
    example: 'usd',
    required: false,
    default: 'usd',
  })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({
    description: 'Internal or Whop failed payment ID to retry',
    example: 'pay_xxxxxxxxxxxxxx',
    required: false,
  })
  @IsOptional()
  @IsString()
  retryPaymentId?: string;

  @ApiProperty({
    description: 'Membership ID to link setup checkout to for card updating',
    example: 'mem_xxxxxxxxxxxxxx',
    required: false,
  })
  @IsOptional()
  @IsString()
  membershipId?: string;

  @ApiProperty({
    description: 'Plan ID to retry or renew',
    example: 'plan_xxxxxxxxxxxxx',
    required: false,
  })
  @IsOptional()
  @IsString()
  planId?: string;
}
