import { ApiProperty } from '@nestjs/swagger';

export class InvoiceResponseDto {
  @ApiProperty({ type: 'string', description: 'Unique invoice identifier.', example: 'inv_123' })
  id: string;

  @ApiProperty({ type: 'string', description: 'Associated order ID.', example: 'pay_123' })
  order_id: string;

  @ApiProperty({ type: 'string', description: 'Invoice URL for downloading or viewing PDF.', example: 'https://api.solifyn.com/v1/orders/pay_123/invoice/pdf' })
  url: string;

  @ApiProperty({ type: 'string', description: 'Status of invoice.', example: 'paid' })
  status: string;

  @ApiProperty({ type: 'string', format: 'date-time', description: 'Invoice creation date.', example: '2026-05-22T08:00:00Z' })
  created_at: string;
}
