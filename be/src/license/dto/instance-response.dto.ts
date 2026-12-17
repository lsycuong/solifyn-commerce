import { ApiProperty } from '@nestjs/swagger';

export class InstanceResponseDto {
  @ApiProperty({
    description: 'The unique database identifier of this instance record.',
    example: '7f3a1b2c-4d5e-6f7a-8b9c-0d1e2f3a4b5c',
  })
  id: string;

  @ApiProperty({
    description:
      'The internal ID of the parent license key this instance belongs to.',
    example: 'lic_hyQQhhNzfEuvv',
  })
  licenseId: string;

  @ApiProperty({
    description:
      'The unique hardware hash or client-generated identifier of the activated device/machine.',
    nullable: true,
    example: 'machine-uuid-abc123',
  })
  instanceId?: string;

  @ApiProperty({
    description:
      'A human-readable display name for this instance, assigned by the client application.',
    nullable: true,
    example: 'MacBook Pro 16"',
  })
  instanceName?: string;

  @ApiProperty({
    description: 'The IP address recorded at the time of activation.',
    nullable: true,
    example: '203.0.113.42',
  })
  ipAddress?: string;

  @ApiProperty({
    description: 'Timestamp when this device instance was first activated.',
    example: '2026-05-15T10:30:00.000Z',
  })
  activatedAt: string;

  @ApiProperty({
    description:
      'Timestamp of the most recent activation heartbeat or re-activation check from this device.',
    nullable: true,
    example: '2026-05-18T08:00:00.000Z',
  })
  lastSeenAt?: string;
}
