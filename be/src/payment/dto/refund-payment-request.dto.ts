import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber, IsBoolean, MaxLength, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class RevokeSeatDto {
  @ApiProperty({
    type: 'string',
    description: 'The product ID of the addon (Whop Product ID or local UUID).',
    example: 'prod_lBrPxQcGN8dBM',
  })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    type: 'integer',
    description: 'The number of seats to revoke/deduct.',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  quantity: number;
}

export class RefundPaymentRequestDto {
  @ApiProperty({
    type: 'integer',
    description: 'The refund amount in cents. If full refund is true, this can represent the total amount.',
    example: 1000,
  })
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @ApiProperty({
    type: 'boolean',
    description: 'Whether this is a full refund or a partial refund.',
    example: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  isFullRefund: boolean;

  @ApiProperty({
    type: 'string',
    description: 'A unique idempotency key to prevent double refunds for transient network retries.',
    example: 'ref_idem_98sdufhskjfsd',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  idempotencyKey: string;

  @ApiProperty({
    type: 'boolean',
    description: 'Whether to automatically revoke seat add-ons matching the refund amount.',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  autoRevokeSeats?: boolean;

  @ApiProperty({
    type: [RevokeSeatDto],
    description: 'List of specific addons and the quantities of seats to revoke.',
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RevokeSeatDto)
  revokeSeats?: RevokeSeatDto[];
}
