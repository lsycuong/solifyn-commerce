import { ApiProperty } from '@nestjs/swagger';

export class LicenseResponseDto {
  @ApiProperty({
    description: 'The unique prefix-based identifier of the license key.',
    example: 'lic_hyQQhhNzfEuvv',
  })
  id: string;

  @ApiProperty({
    description:
      'The cryptographically generated license key string delivered to the customer.',
    example: 'A184-99C2-8CBE',
  })
  key: string;

  @ApiProperty({
    description:
      'Lifecycle status of the license. ACTIVE = active. DISABLED = suspended. REVOKED = hard-revoked.',
    enum: ['ACTIVE', 'DISABLED', 'REVOKED'],
    example: 'ACTIVE',
  })
  status: string;

  @ApiProperty({
    description:
      'The unique identifier associated with the business this license belongs to.',
    example: 'biz_345TUESrCDPvrb',
  })
  businessId: string;

  @ApiProperty({
    description:
      'The unique ID of the product this license key is associated with.',
    nullable: true,
    example: 'prod_hyQQhhNzfEuvv',
  })
  productId?: string;

  @ApiProperty({
    description:
      'The unique payment identifier that triggered the issuance of this license key.',
    nullable: true,
    example: 'pay_3r2FgHXp9',
  })
  paymentId?: string;

  @ApiProperty({
    description:
      'The unique customer identifier (UUID) who received this license key.',
    nullable: true,
    example: 'cust_3r2FgHXp9',
  })
  customerId?: string;

  @ApiProperty({
    description:
      'Maximum number of simultaneous active device instances allowed for this license. Null means unlimited.',
    nullable: true,
    example: 3,
  })
  activationLimit?: number;

  @ApiProperty({
    description:
      'Optional message displayed to the customer upon successful activation.',
    nullable: true,
    example: 'Thank you! Your license is now active.',
  })
  activationMessage?: string;

  @ApiProperty({
    description:
      'Running count of how many times this license key has been activated.',
    example: 1,
  })
  instancesCount: number;

  @ApiProperty({
    description: 'Relative expiry duration in hours from the time of issuance.',
    nullable: true,
    example: 720,
  })
  expiryHours?: number;

  @ApiProperty({
    description:
      'Absolute expiration timestamp. The license becomes invalid after this point.',
    nullable: true,
    example: '2027-01-01T00:00:00.000Z',
  })
  expiresAt?: string;

  @ApiProperty({
    description:
      'Optional custom metadata filters associated with the license.',
    nullable: true,
    example: null,
  })
  filters?: any;

  @ApiProperty({
    description: 'Indicates if the license key is archived.',
    example: false,
  })
  archived: boolean;

  @ApiProperty({
    description:
      'Timestamp indicating exactly when the license key was issued.',
    example: '2026-05-11T01:12:25.764Z',
  })
  createdAt: string;

  @ApiProperty({
    description: 'Timestamp indicating when the license key was last modified.',
    example: '2026-05-18T09:45:37.166Z',
  })
  updatedAt: string;
}
