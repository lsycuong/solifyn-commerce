import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength, IsUrl } from 'class-validator';

export class UpdateFramerTemplateDto {
  @ApiProperty({ description: 'The name of the Framer template.', example: 'Portfolio Template', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @ApiProperty({ description: 'The public Framer remix link.', example: 'https://framer.com/projects/xyz', required: false })
  @IsString()
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  remixLink?: string;

  @ApiProperty({ description: 'A brief description of the template.', example: 'Premium dark-mode portfolio.', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  description?: string;
}
