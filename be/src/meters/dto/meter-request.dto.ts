import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

export class CreateMeterDto {
  @ApiProperty({
    description: 'Meter display name.',
    example: 'API Request Count',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({
    description: 'Meter description.',
    example: 'Counts successful API requests for usage-based billing.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(2000)
  description?: string;

  @ApiProperty({
    description: 'The event name tracked by this meter.',
    example: 'api.request',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  eventName!: string;

  @ApiProperty({
    description: 'Aggregation strategy for usage events.',
    enum: ['COUNT', 'SUM', 'MAX', 'LAST'],
    example: 'COUNT',
  })
  @IsEnum(['COUNT', 'SUM', 'MAX', 'LAST'])
  @IsNotEmpty()
  aggregationType!: 'COUNT' | 'SUM' | 'MAX' | 'LAST';

  @ApiPropertyOptional({
    description: 'Metadata key used by SUM, MAX, or LAST aggregation modes.',
    example: 'tokens',
  })
  @IsString()
  @IsOptional()
  @MaxLength(120)
  aggregationKey?: string;

  @ApiPropertyOptional({
    description: 'Measurement unit label.',
    example: 'requests',
  })
  @IsString()
  @IsOptional()
  @MaxLength(40)
  unit?: string;

  @ApiPropertyOptional({
    description: 'Optional filter definition for advanced matching.',
    type: 'object',
    additionalProperties: true,
    example: {
      event_type: 'premium',
      region: 'asia',
    },
  })
  @IsObject()
  @IsOptional()
  filters?: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Enable filtering on usage event ingestion.',
    default: false,
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  enableFiltering?: boolean;
}

export class UpdateMeterDto {
  @ApiPropertyOptional({
    description: 'Meter display name.',
    example: 'API Request Count',
  })
  @IsString()
  @IsOptional()
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({
    description: 'Meter description.',
    example: 'Counts successful API requests for usage-based billing.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({
    description: 'The event name tracked by this meter.',
    example: 'api.request',
  })
  @IsString()
  @IsOptional()
  @MaxLength(120)
  eventName?: string;

  @ApiPropertyOptional({
    description: 'Aggregation strategy for usage events.',
    enum: ['COUNT', 'SUM', 'MAX', 'LAST'],
    example: 'COUNT',
  })
  @IsEnum(['COUNT', 'SUM', 'MAX', 'LAST'])
  @IsOptional()
  aggregationType?: 'COUNT' | 'SUM' | 'MAX' | 'LAST';

  @ApiPropertyOptional({
    description: 'Metadata key used by SUM, MAX, or LAST aggregation modes.',
    example: 'tokens',
  })
  @IsString()
  @IsOptional()
  @MaxLength(120)
  aggregationKey?: string;

  @ApiPropertyOptional({
    description: 'Measurement unit label.',
    example: 'requests',
  })
  @IsString()
  @IsOptional()
  @MaxLength(40)
  unit?: string;

  @ApiPropertyOptional({
    description: 'Optional filter definition for advanced matching.',
    type: 'object',
    additionalProperties: true,
    example: {
      event_type: 'premium',
      region: 'asia',
    },
  })
  @IsObject()
  @IsOptional()
  filters?: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Enable filtering on usage event ingestion.',
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  enableFiltering?: boolean;
}

export class MeterIngestEventDto {
  @ApiProperty({
    description: 'Unique usage event ID for idempotency.',
    example: 'evt_9Y3kP4qR7tU1vW2xZ5aB6c',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  event_id!: string;

  @ApiProperty({
    description: 'Unique customer ID associated with the event.',
    example: 'cus_8n7m6l5k4j3h2g1f0e9d8c',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  customer_id!: string;

  @ApiProperty({
    description: 'Event name that should match a meter eventName.',
    example: 'api.request',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  event_name!: string;

  @ApiPropertyOptional({
    description: 'Event quantity value.',
    example: 1,
    default: 1,
  })
  @IsNumber()
  @IsOptional()
  value?: number;

  @ApiPropertyOptional({
    description: 'Metadata attached to the usage event.',
    type: 'object',
    additionalProperties: true,
    example: {
      plan: 'enterprise',
      region: 'asia-southeast-1',
    },
  })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Timestamp of the event in ISO 8601 format.',
    example: '2026-05-23T10:00:00.000Z',
  })
  @IsString()
  @IsOptional()
  timestamp?: string;
}

export class MeterIngestRequestDto {
  @ApiProperty({
    description: 'List of usage events to ingest.',
    type: [MeterIngestEventDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MeterIngestEventDto)
  events!: MeterIngestEventDto[];
}
