import { ApiProperty } from '@nestjs/swagger';

export class CollectionMessageResponseDto {
  @ApiProperty({
    description: 'Response message indicating the outcome of the action.',
    example: 'Collection archived successfully',
  })
  message: string;
}

export class CollectionUpdatedResponseDto {
  @ApiProperty({
    description: 'Response message indicating the outcome of the action.',
    example: 'Collection updated successfully',
  })
  message: string;
}

export class CollectionArchivedResponseDto {
  @ApiProperty({
    description: 'Response message indicating the outcome of the action.',
    example: 'Collection archived successfully',
  })
  message: string;
}

export class CollectionUnarchivedResponseDto {
  @ApiProperty({
    description: 'Response message indicating the outcome of the action.',
    example: 'Collection unarchived successfully',
  })
  message: string;
}

export class CollectionProductUpdatedResponseDto {
  @ApiProperty({
    description: 'Response message indicating the outcome of the action.',
    example: 'Product updated successfully',
  })
  message: string;
}

export class CollectionProductDeletedResponseDto {
  @ApiProperty({
    description: 'Response message indicating the outcome of the action.',
    example: 'Product deleted successfully',
  })
  message: string;
}
