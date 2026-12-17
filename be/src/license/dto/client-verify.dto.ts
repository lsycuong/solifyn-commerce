import { IsString, IsNotEmpty, IsUUID, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ClientVerifyDto {
  @ApiProperty({
    description: 'The license key to validate.',
  })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({
    description: 'The product ID associated with the license.',
    format: 'uuid',
  })
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    description: 'Optional payment ID to cross-reference with the license key.',
    required: false,
  })
  @IsString()
  @IsOptional()
  paymentId?: string;
}
