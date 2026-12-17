import { ApiProperty } from '@nestjs/swagger';

export class GithubReposResponseDto {
  @ApiProperty({ description: 'The GitHub repository ID', example: 12345678 })
  id: number;

  @ApiProperty({ description: 'The repository full name (owner/repo)', example: 'solifyn/premium-app' })
  fullName: string;

  @ApiProperty({ description: 'The repository name', example: 'premium-app' })
  name: string;
}
