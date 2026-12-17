import { ApiProperty } from '@nestjs/swagger';

export class AddonResponseDto {
  @ApiProperty({ description: 'The product ID of the addon product.', example: 'prod_addon_123' })
  productId: string;

  @ApiProperty({ description: 'Minimum quantity allowed.', example: 1 })
  minQuantity: number;

  @ApiProperty({ description: 'Maximum quantity allowed (null if unlimited).', example: 10, nullable: true })
  maxQuantity: number | null;

  @ApiProperty({ description: 'Price override (null if using base product price).', example: 15.00, nullable: true })
  priceOverride: number | null;

  @ApiProperty({ description: 'Flag indicating if this is a seat/license addon.', example: true })
  isSeatAddon: boolean;
}
