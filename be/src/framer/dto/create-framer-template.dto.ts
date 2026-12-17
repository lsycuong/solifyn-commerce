import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, IsUrl, IsOptional } from 'class-validator';

export class CreateFramerTemplateDto {
  @ApiProperty({ description: 'The name of the Framer template.', example: 'Portfolio Template' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: 'The public Framer remix link.', example: 'https://framer.com/projects/xyz' })
  @IsString()
  @IsNotEmpty()
  @IsUrl()
  @MaxLength(500)
  remixLink: string;

  @ApiProperty({ description: 'A brief description of the template.', example: 'Premium dark-mode portfolio.', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  description?: string;
}
