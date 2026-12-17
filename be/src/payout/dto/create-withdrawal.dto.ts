import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsInt, Min, Length } from 'class-validator';

export class CreateWithdrawalDto {
  @ApiProperty({
    description: 'The amount to withdraw in cents (e.g. 1000 for $10.00)',
    example: 1000,
  })
  @IsInt()
  @Min(1)
  amount: number;

  @ApiProperty({
    description: 'Three-letter ISO currency code (lowercase)',
    example: 'usd',
  })
  @IsString()
  @IsNotEmpty()
  @Length(3, 3)
  currency: string;

  @ApiProperty({
    description: 'The ID of the payout method to withdraw to. If omitted, default is used.',
    example: 'pm_123',
    required: false,
  })
  @IsString()
  @IsOptional()
  payout_method_id?: string;
}
