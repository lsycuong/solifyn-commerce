import { ApiProperty } from '@nestjs/swagger';

export class DiscordRolesResponseDto {
  @ApiProperty({ description: 'The Discord Role ID', example: '876543210987654321' })
  id: string;

  @ApiProperty({ description: 'The Discord Role Name', example: 'VIP Member' })
  name: string;

  @ApiProperty({ description: 'The position of the role in the server hierarchy', example: 3 })
  position: number;

  @ApiProperty({ description: 'The color of the role (hex integer code)', example: 3447003 })
  color: number;
}
