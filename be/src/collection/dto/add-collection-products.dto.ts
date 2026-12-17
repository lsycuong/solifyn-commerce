import { IsArray, ArrayMinSize, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { CollectionProductEntry } from './create-collection.dto';

export class AddCollectionProductsDto {
  @ApiProperty({
    description: 'List of products to add or update in the collection.',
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
