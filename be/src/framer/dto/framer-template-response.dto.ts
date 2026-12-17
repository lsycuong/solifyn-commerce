import { ApiProperty } from '@nestjs/swagger';

export class FramerTemplateResponseDto {
  @ApiProperty({ description: 'The unique Framer template ID.', format: 'uuid', example: 'tmpl_123456' })
  id: string;

  @ApiProperty({ description: 'The business ID owning the template.', format: 'uuid', example: 'biz_123456' })
  businessId: string;

  @ApiProperty({ description: 'The name of the Framer template.', example: 'Portfolio Template' })
  name: string;

  @ApiProperty({ description: 'The public Framer remix link.', example: 'https://framer.com/projects/xyz' })
  remixLink: string;

  @ApiProperty({ description: 'A brief description of the template.', required: false, example: 'Premium dark-mode portfolio.' })
  description?: string;

  @ApiProperty({ description: 'Creation timestamp.' })
  createdAt: string;

  @ApiProperty({ description: 'Modification timestamp.' })
  updatedAt: string;
}
