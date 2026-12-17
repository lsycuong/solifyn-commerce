import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsUrl, MaxLength } from 'class-validator';

export class CreateFullBusinessDto {
  @ApiProperty({
    description: 'The title/name of the business',
    example: 'Acme LLC',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title: string;

  @ApiProperty({
    description: 'The primary website URL for the business',
    example: 'https://acme.com',
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  websiteUrl?: string;

  @ApiProperty({
    description: 'Country name of the business registration',
    example: 'Vietnam',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  country: string;

  @ApiProperty({
    description: 'The business market category (e.g. software, media)',
    example: 'software',
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({
    description: 'Optional partner referral code used during signup',
    example: 'partner_abc123',
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  referredByCode?: string;
}
