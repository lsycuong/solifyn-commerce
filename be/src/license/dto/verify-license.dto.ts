import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyLicenseDto {
  @ApiProperty({
    description: 'The product ID associated with the download',
    example: 'prod_123',
  })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    description: 'The license key to verify',
    example: 'ABCD-EFGH-IJKL',
  })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({
    description: 'The payment transaction ID linked to the license',
    required: false,
    example: 'pay_123',
  })
  @IsString()
  @IsOptional()
  paymentId?: string;
}
