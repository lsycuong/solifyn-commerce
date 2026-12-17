import { ApiProperty } from '@nestjs/swagger';

export class ProductMessageResponseDto {
  @ApiProperty({
    description: 'Response message indicating the outcome of the action.',
    example: 'Product archived successfully',
  })
  message: string;
}
