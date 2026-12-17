import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import { IsArray, ArrayMinSize, ValidateNested, IsOptional, IsString, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { CollectionProductEntry } from './create-collection.dto';

export class UpdateCollectionDto {
  @ApiProperty({
    description: 'The friendly name of the collection',
    example: 'Winter Course Bundle',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'A detailed description of this collection',
    required: false,
    example: 'Get all our premium programming courses at a highly discounted price.',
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

  @ApiHideProperty()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CollectionProductEntry)
  @IsOptional()
  products?: CollectionProductEntry[];
}
