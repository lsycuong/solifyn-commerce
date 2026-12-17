import { IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCollectionProductDto {
  @ApiProperty({
    description: 'New quantity of this product in the collection.',
    required: true,
    minimum: 1,
    example: 2,
  })
  @IsNumber()
  @Min(1)
  quantity: number;
}
