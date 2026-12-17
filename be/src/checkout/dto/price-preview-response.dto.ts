import { ApiProperty } from '@nestjs/swagger';

export class PricePreviewResponseDto {
  @ApiProperty({ description: 'Original price of the product after discounts', example: 10.0 })
  originalPrice: number;

  @ApiProperty({ description: 'Original ISO currency code of the product', example: 'USD' })
  originalCurrency: string;

  @ApiProperty({ description: 'Converted price of the product', example: 250000.0 })
  convertedPrice: number;

  @ApiProperty({ description: 'Converted ISO currency code of the product', example: 'VND' })
  convertedCurrency: string;
}

export class SupportedCurrenciesResponseDto {
  @ApiProperty({ description: 'The label display name of the currency', example: 'US Dollar' })
  label: string;

  @ApiProperty({ description: 'The currency code', example: 'usd' })
  value: string;
}
