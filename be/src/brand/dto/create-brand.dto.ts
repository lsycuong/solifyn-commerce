import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEmail, IsUrl, MaxLength } from 'class-validator';

export class CreateBrandDto {
  @ApiProperty({
    description: 'Name of the brand',
    example: 'Acme Corp',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    description: 'The website URL associated with the brand',
    example: 'https://acme.com',
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  websiteUrl?: string;

  @ApiProperty({
    description: 'Support email address for customer service',
    example: 'support@acme.com',
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  supportEmail?: string;

  @ApiProperty({
    description: 'Short description of the brand',
    example: 'A leading provider of ACME tools.',
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Brand logo image URL',
    example: 'https://acme.com/logo.png',
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  logoUrl?: string;

  @ApiProperty({
    description: 'Credit card statement descriptor (Max 22 chars)',
    example: 'ACME CORP INC',
    required: false,
    nullable: true,
    maxLength: 22,
  })
  @IsString()
  @IsOptional()
  @MaxLength(22)
  statementDescriptor?: string;
}
