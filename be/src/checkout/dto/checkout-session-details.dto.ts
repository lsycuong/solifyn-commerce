import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductResponseDto } from '../../product/dto/product-response.dto';

export class CheckoutSessionDetailsDto {
  @ApiProperty({ description: 'Checkout session identifier', example: 'ch_XXXXXXXXXXX' })
  id: string;

  @ApiProperty({ description: 'Total purchase amount', example: 10.0 })
  price: number;

  @ApiProperty({ description: 'ISO currency code of the purchase', example: 'USD' })
  currency: string;

  @ApiProperty({ description: 'Title or name of the merchant/store selling the item', example: 'Official Store' })
  storeName: string;

  @ApiProperty({ description: 'Current status of the checkout session', example: 'pending' })
  status: string;

  @ApiPropertyOptional({ description: 'Customer billing address details' })
  billingAddress?: any;

  @ApiPropertyOptional({ description: 'Custom fields collected during purchase' })
  customFields?: any;

  @ApiPropertyOptional({ description: 'The payment partner session ID', example: 'ch_XXXXXXXXX' })
  session_id?: string;

  @ApiPropertyOptional({ description: 'Database payment transaction ID', example: 'pay_XXXXXXXXX' })
  paymentId?: string;

  @ApiPropertyOptional({ description: 'Checkout session redirect URL if loaded in link mode', example: 'https://solifyn.com/checkout/prod_XXXXXXXXX?checkout_id=019e56ba-9832-72ae-XXXXXXXXXXX' })
  checkoutUrl?: string;

  @ApiPropertyOptional({ description: 'The details of the product being purchased', type: () => ProductResponseDto, nullable: true })
  product?: ProductResponseDto;

  @ApiPropertyOptional({ description: 'List of entitlement grants (e.g. GitHub repo invites) associated with this checkout.', type: 'array', items: { type: 'object' } })
  entitlementGrants?: any[];
}
