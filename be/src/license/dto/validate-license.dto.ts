import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ValidateLicenseDto {
  @ApiProperty({
    description: 'The product ID to validate against',
    example: 'prod_123',
  })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    description: 'The license key to validate',
    example: 'ABCD-EFGH-IJKL',
  })
  @IsString()
  @IsNotEmpty()
  licenseKey: string;
}
