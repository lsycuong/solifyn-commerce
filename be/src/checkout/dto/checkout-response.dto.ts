import { ApiProperty } from '@nestjs/swagger';

export class CheckoutResponseDto {
  @ApiProperty({ description: 'The unique identifier for the checkout session in database', example: '019e56ba-9832-72ae-XXXXXXXXXXX' })
  id: string;

  @ApiProperty({ description: 'The unique session ID format for external clients', example: 'ch_XXXXXXXXXXXXXX' })
  session_id: string;

  @ApiProperty({ description: 'The public redirect URL to the custom payment steps page', example: 'http://localhost:3000/checkout/test/prod_XXXXXXXXXXX?checkout_id=019e56ba-9832-72ae-XXXXXXXXXX' })
  checkout_url: string;
}
