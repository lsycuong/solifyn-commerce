import { ApiProperty } from '@nestjs/swagger';

export class MeterUsageEventDto {
  @ApiProperty({
    description: 'The unique usage event ID.',
    example: 'evt_9Y3kP4qR7tU1vW2xZ5aB6c',
  })
  id!: string;

  @ApiProperty({
    description: 'The meter ID this event belongs to.',
    example: 'mtr_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  meterId!: string;

  @ApiProperty({
    description: 'The customer ID associated with the usage event.',
    example: 'cus_8n7m6l5k4j3h2g1f0e9d8c',
  })
  customerId!: string;

  @ApiProperty({
    description: 'Numeric usage value recorded for the event.',
    example: 1,
  })
  value!: number;

  @ApiProperty({
    description: 'Optional event metadata.',
    required: false,
    nullable: true,
    type: Object,
    additionalProperties: true,
    example: {
      plan: 'enterprise',
      region: 'asia-southeast-1',
    },
  })
  metadata?: Record<string, unknown> | null;

  @ApiProperty({
    description: 'Timestamp when the usage event occurred.',
    format: 'date-time',
    example: '2026-05-23T10:00:00.000Z',
  })
  timestamp!: string;

  @ApiProperty({
    description: 'Timestamp when the usage event was processed.',
    format: 'date-time',
    example: '2026-05-23T10:00:01.000Z',
  })
  processedAt!: string;
}

export class MeterResponseDto {
  @ApiProperty({
    description: 'The unique meter ID.',
    example: 'mtr_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  id!: string;

  @ApiProperty({
    description: 'The business ID that owns this meter.',
    example: 'biz_4r5t6y7u8i9o',
  })
  businessId!: string;

  @ApiProperty({
    description: 'Meter display name.',
    example: 'API Request Count',
  })
  name!: string;

  @ApiProperty({
    description: 'Meter description.',
    required: false,
    nullable: true,
    example: 'Counts successful API requests for usage-based billing.',
  })
  description?: string | null;

  @ApiProperty({
    description: 'The event name tracked by this meter.',
    example: 'api.request',
  })
  eventName!: string;

  @ApiProperty({
    description: 'Aggregation strategy for usage events.',
    enum: ['COUNT', 'SUM', 'MAX', 'LAST'],
    example: 'COUNT',
  })
  aggregationType!: 'COUNT' | 'SUM' | 'MAX' | 'LAST';

  @ApiProperty({
    description: 'Metadata key used for aggregation.',
    required: false,
    nullable: true,
    example: 'tokens',
  })
  aggregationKey?: string | null;

  @ApiProperty({
    description: 'Measurement unit label.',
    required: false,
    nullable: true,
    example: 'requests',
  })
  unit?: string | null;

  @ApiProperty({
    description: 'Optional filter definition for advanced matching.',
    required: false,
    nullable: true,
    type: Object,
    additionalProperties: true,
    example: {
      event_type: 'premium',
      region: 'asia',
    },
  })
  filters?: Record<string, unknown> | null;

  @ApiProperty({
    description: 'Whether the meter is archived.',
    example: false,
  })
  archived!: boolean;

  @ApiProperty({
    description: 'Creation timestamp.',
    format: 'date-time',
    example: '2026-05-23T10:00:00.000Z',
  })
  createdAt!: string;

  @ApiProperty({
    description: 'Last update timestamp.',
    format: 'date-time',
    example: '2026-05-23T10:00:00.000Z',
  })
  updatedAt!: string;
}

export class MeterDetailResponseDto extends MeterResponseDto {
  @ApiProperty({
    description: 'Most recent usage events recorded for the meter.',
    type: [MeterUsageEventDto],
  })
  usageEvents!: MeterUsageEventDto[];

  @ApiProperty({
    description: 'Total usage event count for the meter.',
    example: 1284,
  })
  totalUsageEvents!: number;
}

export class MeterEventsResponseDto {
  @ApiProperty({
    description: 'The unique meter ID.',
    example: 'mtr_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  meterId!: string;

  @ApiProperty({
    description: 'List of recent usage events.',
    type: [MeterUsageEventDto],
  })
  items!: MeterUsageEventDto[];

  @ApiProperty({
    description: 'Number of returned usage events.',
    example: 100,
  })
  count!: number;
}

export class MeterQuantitiesCostDto {
  @ApiProperty({
    description: 'The product ID attached to the meter.',
    example: 'prod_9z8x7c6v5b4n',
  })
  productId!: string;

  @ApiProperty({
    description: 'Total usage in the requested date range.',
    example: 1540,
  })
  totalUsage!: number;

  @ApiProperty({
    description: 'Billable usage after free threshold is applied.',
    example: 1500,
  })
  billableUsage!: number;

  @ApiProperty({
    description: 'Calculated cost for this product.',
    example: 19.5,
  })
  cost!: number;

  @ApiProperty({
    description: 'Currency used for the cost calculation.',
    example: 'USD',
  })
  currency!: string;
}

export class MeterQuantitiesResponseDto {
  @ApiProperty({
    description: 'The unique meter ID.',
    example: 'mtr_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  meterId!: string;

  @ApiProperty({
    description: 'Meter display name.',
    example: 'API Request Count',
  })
  name!: string;

  @ApiProperty({
    description: 'Total usage within the selected time range.',
    example: 1540,
  })
  totalUsage!: number;

  @ApiProperty({
    description: 'Cost breakdown for products attached to the meter.',
    type: [MeterQuantitiesCostDto],
  })
  costs!: MeterQuantitiesCostDto[];
}

export class MeterIngestResponseDto {
  @ApiProperty({
    description: 'Number of successfully processed events.',
    example: 5,
  })
  processed!: number;

  @ApiProperty({
    description: 'Number of failed events.',
    example: 1,
  })
  failed!: number;

  @ApiProperty({
    description: 'List of errors encountered during ingestion.',
    type: [Object],
    example: [{ event: 'evt_9Y3kP4qR7tU1vW2xZ5aB6c', error: 'Meter not found' }],
  })
  errors!: Record<string, unknown>[];
}
