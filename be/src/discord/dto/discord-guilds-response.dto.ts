import { ApiProperty } from '@nestjs/swagger';

export class DiscordGuildsResponseDto {
  @ApiProperty({ description: 'The Discord Guild ID', example: '123456789012345678' })
  id: string;

  @ApiProperty({ description: 'The Discord Guild Name', example: 'My Discord Server' })
  name: string;

  @ApiProperty({ description: 'Optional icon hash of the Guild', required: false, example: 'a_1234567890abcdef' })
  icon?: string;
}
