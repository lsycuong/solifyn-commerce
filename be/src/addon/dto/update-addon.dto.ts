import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsBoolean, Min } from 'class-validator';

export class UpdateAddonDto {
  @ApiProperty({ description: 'Minimum quantity of the addon allowed to be purchased.', example: 1, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  minQuantity?: number;

  @ApiProperty({ description: 'Maximum quantity of the addon allowed to be purchased (optional).', example: 10, required: false })
  @IsNumber()
  @Min(1)
  @IsOptional()
  maxQuantity?: number;

  @ApiProperty({ description: 'Price override for the addon product when purchased with this parent (optional).', example: 15.00, required: false })
  @IsNumber()
  @Min(1)
  @IsOptional()
  priceOverride?: number;

  @ApiProperty({ description: 'Flag indicating if this addon represents a seat/license limit increment.', example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isSeatAddon?: boolean;
}
