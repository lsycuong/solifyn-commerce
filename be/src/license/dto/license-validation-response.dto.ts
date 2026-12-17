import { ApiProperty } from '@nestjs/swagger';

class ProductSubDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ nullable: true })
  digitalLink?: string;
}

class LicenseSubDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  key: string;

  @ApiProperty()
  status: string;

  @ApiProperty({ nullable: true })
  activationLimit?: number;

  @ApiProperty({ nullable: true })
  activationMessage?: string;

  @ApiProperty({ nullable: true })
  expiresAt?: string;

  @ApiProperty({ type: ProductSubDto, required: false })
  product?: ProductSubDto;
}

export class LicenseValidationResponseDto {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  valid: boolean;

  @ApiProperty({ type: LicenseSubDto })
  license: LicenseSubDto;
}
