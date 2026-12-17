import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ActivateLicenseDto {
  @ApiProperty({
    description: 'The unique product identifier.',
  })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    description: 'The license key.',
  })
  @IsString()
  @IsNotEmpty()
  licenseKey: string;

  @ApiProperty({
    description: 'Unique identifier of the device/machine being activated.',
    required: false,
  })
  @IsString()
  @IsOptional()
  instanceId?: string;

  @ApiProperty({
    description: 'A user-friendly label/name for the instance.',
    required: false,
  })
  @IsString()
  @IsOptional()
  instanceName?: string;

  @ApiProperty({
    description: 'The IP address recorded at the time of activation.',
    required: false,
  })
  @IsString()
  @IsOptional()
  ipAddress?: string;

  // Legacy/hidden fields for backward compatibility
  @IsString()
  @IsOptional()
  key?: string;

  @IsString()
  @IsOptional()
  paymentId?: string;
}
