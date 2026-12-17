import { ApiProperty } from '@nestjs/swagger';

export class CheckoutLinkMessageResponseDto {
  @ApiProperty({
    description: 'Response message indicating the outcome of the action.',
    example: 'Checkout link deleted successfully',
  })
  message: string;
}
