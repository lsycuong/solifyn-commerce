import { ApiProperty } from '@nestjs/swagger';

export class CustomerResponseDto {
  @ApiProperty({ description: 'The customer ID', example: 'user_123' })
  id: string;

  @ApiProperty({
    description: 'The Membership ID associated with this customer',
    example: 'mem_123',
    required: false,
    nullable: true,
  })
  memberId?: string;

  @ApiProperty({
    description: 'The email address of the customer',
    example: 'customer@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'The name of the customer',
    example: 'John Doe',
    required: false,
    nullable: true,
  })
  name?: string;

  @ApiProperty({
    description: 'The username of the customer',
    example: 'johndoe',
    required: false,
    nullable: true,
  })
  username?: string;

  @ApiProperty({
    description: 'The phone number of the customer',
    example: '+1234567890',
    required: false,
    nullable: true,
  })
  phone?: string;

  @ApiProperty({
    description: 'The phone number of the customer',
    example: '+1234567890',
    required: false,
    nullable: true,
  })
  phone_number?: string;

  @ApiProperty({
    description: 'Additional metadata associated with the customer',
    example: { key: 'value' },
    required: false,
    nullable: true,
    type: Object,
  })
  metadata?: any;

  @ApiProperty({
    description: 'Timestamp when the customer was created',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the customer was created',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Timestamp when the customer was last updated',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'The business ID associated with the customer',
    example: '537825c3-14d6-4173-b072-33f921416efc',
  })
  businessId: string;
}

export class CustomerListResponseDto {
  @ApiProperty({
    description: 'List of customers',
    type: [CustomerResponseDto],
  })
  items: CustomerResponseDto[];

  @ApiProperty({
    description: 'Total count of customers matching the filters',
    example: 1,
  })
  total_count: number;
}

export class CustomerSharedInviteResponseDto {
  @ApiProperty({
    description: 'The generated invite token',
    example: '2jb5bp8bq0jfucv7rtt9a8',
  })
  token: string;

  @ApiProperty({
    description: 'The expiration timestamp of the token',
    example: '2025-01-02T12:00:00Z',
    format: 'date-time',
  })
  expiresAt: Date;

  @ApiProperty({
    description: 'The self-service shared portal URL',
    example: 'http://localhost:3000/shared/2jb5bp8bq0jfucv7rtt9a8',
    required: false,
  })
  url?: string;
}

export class CustomerMessageResponseDto {
  @ApiProperty({
    description: 'Response message indicating the outcome of the action.',
    example: 'Customer updated successfully',
  })
  message: string;
}
