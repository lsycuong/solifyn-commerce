import {
  IsString,
  IsOptional,
  MaxLength,
  IsObject,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCustomerDto {
  @ApiProperty({
    description: 'The customer friendly full name',
    required: false,
    example: 'John Doe',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @ApiProperty({
    description: 'The customer telephone/phone number',
    required: false,
    example: '+1234567890',
    maxLength: 30,
  })
  @IsString()
  @IsOptional()
  @MaxLength(30)
  phone?: string;

  @ApiProperty({
    description: 'The username of the customer (e.g. Discord, Whop)',
    required: false,
    example: 'johndoe',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  username?: string;

  @ApiProperty({
    description: 'Custom key-value metadata associated with the customer',
    required: false,
    example: { customKey: 'customValue' },
  })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
