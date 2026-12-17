import {
  IsNumber,
  IsString,
  IsBoolean,
  IsOptional,
  Min,
  Max,
  MaxLength,
  IsIn,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubscriptionActionDto {
  @ApiProperty({
    description: 'Number of free days to add (used with action: add_free_days)',
    required: false,
    minimum: 1,
    maximum: 3650,
    example: 30,
  })
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(3650)
  free_days?: number;

  @ApiProperty({
    description: 'Cancellation mode (used with action: cancel)',
    required: false,
    enum: ['immediate', 'at_period_end'],
    example: 'immediate',
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  @IsIn(['immediate', 'at_period_end'])
  cancellation_mode?: string;

  @ApiProperty({
    description:
      'Whether to void subsequent payments (used with action: pause)',
    required: false,
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  void_payments?: boolean;

  @ApiProperty({
    description: 'ID of the addon product to adjust seats for (used with action: adjust_seats)',
    required: false,
    example: 'prod_seat_123',
  })
  @IsString()
  @IsOptional()
  addonProductId?: string;

  @ApiProperty({
    description: 'The new seat quantity (used with action: adjust_seats)',
    required: false,
    minimum: 0,
    example: 5,
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  newQuantity?: number;

  @ApiProperty({
    description: 'Proration strategy mode (used with action: adjust_seats)',
    required: false,
    enum: ['prorated_immediately', 'full_immediately', 'difference_immediately', 'do_not_bill'],
    example: 'do_not_bill',
  })
  @IsString()
  @IsOptional()
  @IsIn(['prorated_immediately', 'full_immediately', 'difference_immediately', 'do_not_bill'])
  prorationType?: string;

  @ApiProperty({
    description: 'A unique idempotency key to prevent duplicate mutative actions for network transient retries.',
    required: false,
    example: 'sub_action_idem_123',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  idempotencyKey?: string;
}
