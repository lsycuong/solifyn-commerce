import { IsOptional, IsNumber, IsDateString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateLicenseDto {
  @ApiProperty({
    description: 'Lifecycle status of the license.',
    enum: ['ACTIVE', 'DISABLED'],
    required: false,
  })
  @IsEnum(['ACTIVE', 'DISABLED'])
  @IsOptional()
  status?: string;

  @ApiProperty({
    description:
      'The maximum number of concurrent device or server activations allowed for this license key.',
    type: 'integer',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  activationLimit?: number;

  @ApiProperty({
    description:
      'Absolute expiration timestamp. The license becomes invalid after this point.',
    format: 'date-time',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  expiresAt?: string;
}
