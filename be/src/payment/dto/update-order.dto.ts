import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateOrderBillingDto {
  @ApiProperty({ type: 'string', required: false, example: '123 Main St' })
  @IsString()
  @IsOptional()
  @MaxLength(150)
  street?: string;

  @ApiProperty({ type: 'string', required: false, example: 'San Francisco' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  city?: string;

  @ApiProperty({ type: 'string', required: false, example: 'CA' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  state?: string;

  @ApiProperty({ type: 'string', required: false, example: '94105' })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  zipcode?: string;

  @ApiProperty({ type: 'string', required: false, example: 'US' })
  @IsString()
  @IsOptional()
  @MaxLength(2)
  country?: string;
}

export class UpdateOrderDto {
  @ApiProperty({ type: UpdateOrderBillingDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateOrderBillingDto)
  billing?: UpdateOrderBillingDto;
}
