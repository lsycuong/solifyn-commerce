import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ClientActivateDto {
  @ApiProperty({
    description: 'The license key.',
  })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({
    description: 'Unique identifier of the device/machine being activated.',
  })
  @IsString()
  @IsNotEmpty()
  deviceIdentifier: string;

  @ApiProperty({
    description: 'A user-friendly label/name for the instance.',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  licenseKey?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  instanceId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  instanceName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  productId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  paymentId?: string;
}
