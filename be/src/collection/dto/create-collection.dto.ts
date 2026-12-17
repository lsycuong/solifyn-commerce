import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsEnum,
  IsNumber,
  Min,
  ArrayMinSize,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CollectionProductEntry {
  @ApiProperty({
    description: 'The product ID (whopId or internal database ID)',
    example: 'prod_123',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    description: 'Quantity of this product in the collection. Required, defaults to 1.',
    required: true,
    default: 1,
    minimum: 1,
    example: 1,
  })
  @IsNumber()
  @Min(1)
  quantity: number = 1;
}

export class CreateCollectionDto {
  @ApiProperty({
    description: 'The friendly name of the collection',
    example: 'Winter Course Bundle',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'A detailed description of this collection',
    required: false,
    example:
      'Get all our premium programming courses at a highly discounted price.',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'The display cover image URL for this collection',
    required: false,
    example: 'https://images.unsplash.com/photo-123',
  })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({
    description: 'The collection status',
    required: false,
    enum: ['ACTIVE', 'ARCHIVED'],
    example: 'ACTIVE',
  })
  @IsString()
  @IsEnum(['ACTIVE', 'ARCHIVED'])
  @IsOptional()
  status?: string;

  @ApiProperty({
    description:
      'List of products to include in this collection. At least one product is required.',
    type: [CollectionProductEntry],
    required: true,
    minLength: 1,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CollectionProductEntry)
  products: CollectionProductEntry[];
}
