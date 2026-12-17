import { ApiProperty } from '@nestjs/swagger';
import { ProductResponseDto } from './product-response.dto';

class PaginationDto {
  @ApiProperty({
    description: 'Total number of items matching filters.',
    example: 1,
  })
  total_count: number;

  @ApiProperty({
    description: 'Maximum page index available based on current page size.',
    example: 1,
  })
  max_page: number;
}

export class ProductListResponseDto {
  @ApiProperty({
    type: [ProductResponseDto],
    description: 'List of products matching filters.',
  })
  items: ProductResponseDto[];

  @ApiProperty({ type: PaginationDto, description: 'Pagination details.' })
  pagination: PaginationDto;
}
