import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsInt,
  Min,
  MaxLength,
  IsIn,
} from 'class-validator';

export enum EntitlementType {
  GITHUB = 'GITHUB',
  DISCORD = 'DISCORD',
  FRAMER = 'FRAMER',
  LICENSE = 'LICENSE',
  DIGITAL = 'DIGITAL',
}

export class CreateEntitlementDto {
  @ApiProperty({
    description: 'The user-friendly name of the entitlement',
    example: 'Premium GitHub Access',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    description: 'The type of access to grant',
    enum: EntitlementType,
    example: 'GITHUB',
  })
  @IsEnum(EntitlementType)
  @IsNotEmpty()
  type: EntitlementType;

  @ApiProperty({
    description: 'The GitHub repository (e.g., owner/repo)',
    required: false,
    example: 'solifyn/premium-repo',
  })
  @IsString()
  @IsOptional()
  @MaxLength(150)
  githubRepo?: string;

  @ApiProperty({
    description: 'The GitHub repository permission level',
    required: false,
    example: 'pull',
    default: 'pull',
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  githubPermission?: string;

  @ApiProperty({
    description: 'The Discord Guild/Server ID',
    required: false,
    example: '123456789012345678',
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  discordGuildId?: string;

  @ApiProperty({
    description: 'The Discord Role ID to assign',
    required: false,
    example: '876543210987654321',
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  discordRoleId?: string;

  @ApiProperty({
    description: 'The associated Framer Template ID',
    required: false,
    example: 'framer_tmpl_123',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  framerTemplateId?: string;

  @ApiProperty({
    description: 'The static License Key (if not dynamically generated)',
    required: false,
    example: 'whsec_license_key_123',
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  licenseKey?: string;

  @ApiProperty({
    description: 'The maximum activation limit for licenses',
    required: false,
    example: 3,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  activationLimit?: number;

  @ApiProperty({
    description: 'A message shown to the user upon license activation',
    required: false,
    example: 'Thank you for activating your software license!',
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  activationMessage?: string;

  @ApiProperty({
    description: 'The number of hours until the entitlement expires',
    required: false,
    example: 720,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  expiryHours?: number;

  @ApiProperty({
    description: 'The digital download URL or redirect link',
    required: false,
    example: 'https://downloads.solifyn.com/file.zip',
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  digitalLink?: string;

  @ApiProperty({
    description: 'Custom setup instructions for the user',
    required: false,
    example: 'Clone the repository and run npm install.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(2000)
  instructions?: string;

  @ApiProperty({
    description: 'The entitlement status',
    required: false,
    example: 'active',
    enum: ['active', 'disabled'],
    default: 'active',
  })
  @IsIn(['active', 'disabled'])
  @IsOptional()
  status?: string;
}
