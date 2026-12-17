import { ApiProperty } from '@nestjs/swagger';
import { PaymentResponseDto } from './payment-response.dto';

export class PaymentListResponseDto {
  @ApiProperty({ type: [PaymentResponseDto], description: 'List of order items.' })
  items: PaymentResponseDto[];

  @ApiProperty({ type: 'integer', description: 'Total number of items matching filters.', example: 120 })
  total_count: number;
}
