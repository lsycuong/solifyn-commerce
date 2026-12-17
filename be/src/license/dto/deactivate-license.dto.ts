import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DeactivateLicenseDto {
  @ApiProperty({ description: 'The product ID', example: 'prod_123' })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    description: 'The license key to deactivate',
    example: 'ABCD-EFGH-IJKL',
  })
  @IsString()
  @IsNotEmpty()
  licenseKey: string;

  @ApiProperty({
    description: 'The hardware device/instance ID to deactivate',
    example: 'device_unique_hwid',
  })
  @IsString()
  @IsNotEmpty()
  instanceId: string;
}
