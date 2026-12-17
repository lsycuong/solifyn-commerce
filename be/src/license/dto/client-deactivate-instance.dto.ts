import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ClientDeactivateInstanceDto {
  @ApiProperty({
    description: 'The license key identifier (alias)',
    required: false,
    example: 'ABCD-EFGH-IJKL',
  })
  @IsString()
  @IsOptional()
  key?: string;

  @ApiProperty({
    description: 'The license key identifier',
    required: false,
    example: 'ABCD-EFGH-IJKL',
  })
  @IsString()
  @IsOptional()
  licenseKey?: string;
}
