import { ApiProperty } from '@nestjs/swagger';
import { ProductResponseDto } from '../../product/dto/product-response.dto';

// Used in GET /collections (list) — lightweight reference only
export class CollectionProductRefDto {
  @ApiProperty({
    description: 'The public product identifier (whopId or internal ID)',
    example: 'prod_NG0mkkz0Awitk',
  })
  id: string;

  @ApiProperty({
    description: 'Quantity of this product in the collection',
    example: 1,
  })
  quantity: number;
}

// Used in GET /collections/:id (detail) — full product fields + quantity
export class CollectionProductDto extends ProductResponseDto {
  @ApiProperty({
    description: 'Quantity of the product in the collection',
    example: 1,
  })
  quantity: number;
}

export class CollectionResponseDto {
  @ApiProperty({
    description: 'The collection ID',
    example: 'col_123',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'The name of the collection',
    example: 'Summer Bundle',
  })
  name: string;

  @ApiProperty({
    description: 'A brief description of the collection',
    example: 'Everything you need for summer.',
    required: false,
    nullable: true,
  })
  description?: string;

  @ApiProperty({
    description: 'URL of the collection image',
    example: 'https://example.com/image.png',
    required: false,
    nullable: true,
  })
  imageUrl?: string;

  @ApiProperty({
    description: 'Status of the collection',
    example: 'ACTIVE',
    enum: ['ACTIVE', 'ARCHIVED'],
  })
  status: string;

  @ApiProperty({
    description: 'The unique identifier of the business owning this collection.',
    example: 'biz_4r5t6y7u8i9o',
  })
  businessId: string;

  @ApiProperty({
    description: 'Indicates if the collection has been permanently deleted.',
    example: false,
  })
  isPermanentlyDeleted: boolean;

  @ApiProperty({
    description: 'Timestamp when the collection was created',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the collection was last updated',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  updatedAt: Date;

  @ApiProperty({
    description:
      'List of product references (id + quantity). Full product details are available via GET /products/:id.',
    type: [CollectionProductRefDto],
    required: false,
  })
  products?: CollectionProductRefDto[];
}

// Detail response — same as list but products include full product fields
export class CollectionDetailResponseDto extends CollectionResponseDto {
  @ApiProperty({
    description: 'Full product details including quantity for each item in the collection',
    type: [CollectionProductDto],
    required: false,
  })
  declare products?: CollectionProductDto[];
}
