import { ApiProperty } from '@nestjs/swagger';

export class EntitlementResponseDto {
  @ApiProperty({
    description: 'The unique entitlement ID',
    example: 'ent_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  id: string;

  @ApiProperty({
    description: 'The owning business ID',
    example: 'bus_12345',
  })
  businessId: string;

  @ApiProperty({
    description: 'The name of the entitlement',
    example: 'Premium GitHub Access',
  })
  name: string;

  @ApiProperty({
    description: 'The type of access to grant',
    example: 'GITHUB',
  })
  type: string;

  @ApiProperty({
    description: 'Status of the entitlement',
    example: 'ACTIVE',
  })
  status: string;

  @ApiProperty({
    description: 'When the entitlement was created',
    example: '2026-06-10T12:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'When the entitlement was last updated',
    example: '2026-06-10T12:00:00.000Z',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'The GitHub repository (e.g., owner/repo)',
    required: false,
    nullable: true,
    example: 'solifyn/premium-repo',
  })
  githubRepo?: string;

  @ApiProperty({
    description: 'The GitHub repository permission level',
    required: false,
    nullable: true,
    example: 'pull',
  })
  githubPermission?: string;

  @ApiProperty({
    description: 'The Discord Guild/Server ID',
    required: false,
    nullable: true,
    example: '123456789012345678',
  })
  discordGuildId?: string;

  @ApiProperty({
    description: 'The Discord Role ID to assign',
    required: false,
    nullable: true,
    example: '876543210987654321',
  })
  discordRoleId?: string;

  @ApiProperty({
    description: 'The associated Framer Template ID',
    required: false,
    nullable: true,
    example: 'framer_tmpl_123',
  })
  framerTemplateId?: string;

  @ApiProperty({
    description: 'The static License Key (if not dynamically generated)',
    required: false,
    nullable: true,
    example: 'whsec_license_key_123',
  })
  licenseKey?: string;

  @ApiProperty({
    description: 'The maximum activation limit for licenses',
    required: false,
    nullable: true,
    example: 3,
  })
  activationLimit?: number;

  @ApiProperty({
    description: 'A message shown to the user upon license activation',
    required: false,
    nullable: true,
    example: 'Thank you for activating your software license!',
  })
  activationMessage?: string;

  @ApiProperty({
    description: 'The number of hours until the entitlement expires',
    required: false,
    nullable: true,
    example: 720,
  })
  expiryHours?: number;

  @ApiProperty({
    description: 'The digital download URL or redirect link',
    required: false,
    nullable: true,
    example: 'https://downloads.solifyn.com/file.zip',
  })
  digitalLink?: string;

  @ApiProperty({
    description: 'Custom setup instructions for the user',
    required: false,
    nullable: true,
    example: 'Clone the repository and run npm install.',
  })
  instructions?: string;
}

export class LinkedProductDto {
  @ApiProperty({
    description: 'The unique product ID',
    example: 'prod_12345',
  })
  id: string;

  @ApiProperty({
    description: 'The product name',
    example: 'Premium Developer Plan',
  })
  name: string;
}

export class EntitlementDetailResponseDto extends EntitlementResponseDto {
  @ApiProperty({
    description: 'Number of active customer grants issued from this entitlement',
    example: 42,
  })
  grantsCount: number;

  @ApiProperty({
    description: 'Products that are currently linked to this entitlement',
    type: [LinkedProductDto],
  })
  products: LinkedProductDto[];
}
