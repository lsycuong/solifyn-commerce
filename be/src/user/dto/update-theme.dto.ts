import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsObject, IsString, IsUrl } from 'class-validator';

export class UpdateThemeDto {
  @ApiProperty({
    description: 'JSON object specifying styling parameters (colors, fonts, borders)',
    required: false,
    example: { theme: { primaryColor: '#0f172a', fontFamily: 'Inter' } },
  })
  @IsObject()
  @IsOptional()
  config?: any;

  @ApiProperty({
    description: 'URL of the store avatar/logo',
    required: false,
    example: 'https://acme.com/avatar.png',
  })
  @IsString()
  @IsUrl()
  @IsOptional()
  avatarUrl?: string;

  @ApiProperty({
    description: 'URL of the store banner header image',
    required: false,
    example: 'https://acme.com/banner.png',
  })
  @IsString()
  @IsUrl()
  @IsOptional()
  bannerUrl?: string;
}
