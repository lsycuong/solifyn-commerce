import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Min,
  Max,
} from 'class-validator';

export class OperationalWebhookEndpointInDto {
  @ApiProperty({
    description: 'The URL to send webhook events to.',
    example: 'https://example.com/webhook/',
    maxLength: 65536,
  })
  @IsNotEmpty()
  @IsUrl()
  url: string;

  @ApiPropertyOptional({
    description: 'Optional description for the endpoint.',
    example: 'Production monitoring endpoint',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Whether the endpoint is disabled.',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  disabled?: boolean;

  @ApiPropertyOptional({
    description: 'The operational event types this endpoint will receive.',
    example: ['message.attempt.failing', 'message.attempt.exhausted'],
    type: [String],
  })
  @IsOptional()
  @IsString({ each: true })
  filterTypes?: string[];

  @ApiPropertyOptional({
    description: 'Metadata key-value pairs associated with the endpoint.',
    example: { environment: 'production' },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Optional custom endpoint signing secret (base64 encoded random bytes optionally prefixed with whsec_). If not set, the server will generate one.',
    example: 'whsec_C2FVsBQIhrscChlQIMV+b5sSYspob7oD',
  })
  @IsOptional()
  @IsString()
  @Matches(/^(whsec_)?[a-zA-Z0-9+/=]{32,100}$/, {
    message: 'Secret must be base64 encoded random bytes optionally prefixed with whsec_',
  })
  secret?: string;

  @ApiPropertyOptional({
    description: 'Maximum messages per second to send to this endpoint (outgoing messages will be throttled to this rate).',
    example: 5,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  throttleRate?: number;

  @ApiPropertyOptional({
    description: 'Optional unique user-defined identifier for the endpoint.',
    example: 'monitoring-prod-endpoint',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[a-zA-Z0-9\-_.]+$/, {
    message: 'UID can only contain alphanumeric characters, hyphens, underscores, and dots',
  })
  uid?: string;
}

export class OperationalWebhookEndpointUpdateDto {
  @ApiProperty({
    description: 'The URL to send webhook events to.',
    example: 'https://example.com/new-webhook/',
    maxLength: 65536,
  })
  @IsNotEmpty()
  @IsUrl()
  url: string;

  @ApiPropertyOptional({
    description: 'Optional description for the endpoint.',
    example: 'Updated monitoring endpoint',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Whether the endpoint is disabled.',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  disabled?: boolean;

  @ApiPropertyOptional({
    description: 'The operational event types this endpoint will receive.',
    example: ['message.attempt.failing', 'message.attempt.exhausted', 'endpoint.disabled'],
    type: [String],
  })
  @IsOptional()
  @IsString({ each: true })
  filterTypes?: string[];

  @ApiPropertyOptional({
    description: 'Metadata key-value pairs associated with the endpoint.',
    example: { environment: 'staging' },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Maximum messages per second to send to this endpoint.',
    example: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  throttleRate?: number;

  @ApiPropertyOptional({
    description: 'Optional unique user-defined identifier for the endpoint.',
    example: 'monitoring-updated-endpoint',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[a-zA-Z0-9\-_.]+$/, {
    message: 'UID can only contain alphanumeric characters, hyphens, underscores, and dots',
  })
  uid?: string;
}

export class OperationalWebhookEndpointResponseDto {
  @ApiProperty({ example: 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2' })
  id: string;

  @ApiProperty({ example: 'https://example.com/webhook/' })
  url: string;

  @ApiProperty({ example: 'Production monitoring endpoint' })
  description: string;

  @ApiProperty({ example: false })
  disabled: boolean;

  @ApiProperty({ example: ['message.attempt.failing'] })
  filterTypes: string[];

  @ApiPropertyOptional({ example: { environment: 'production' } })
  metadata?: Record<string, any> | null;

  @ApiProperty({ example: 0 })
  throttleRate: number;

  @ApiPropertyOptional({ example: 'monitoring-prod-endpoint' })
  uid?: string | null;

  @ApiProperty({ example: '2026-05-30T14:11:29.071Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-05-30T14:11:29.071Z' })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'The endpoint\'s raw secret (only returned on POST creation).',
    example: 'whsec_C2FVsBQIhrscChlQIMV+b5sSYspob7oD',
  })
  secret?: string;
}

export class OperationalWebhookEndpointListResponseDto {
  @ApiProperty({ type: [OperationalWebhookEndpointResponseDto] })
  data: OperationalWebhookEndpointResponseDto[];

  @ApiProperty({ example: true })
  done: boolean;

  @ApiPropertyOptional({ example: 'iterator-token-abc' })
  iterator?: string | null;

  @ApiPropertyOptional({ example: 'prev-iterator-token-abc' })
  prevIterator?: string | null;
}

export class OperationalWebhookEndpointHeadersResponseDto {
  @ApiProperty({
    description: 'Key-value headers sent with the webhook.',
    example: { 'X-Example': '123', 'X-Foobar': 'Bar' },
  })
  headers: Record<string, string>;

  @ApiProperty({
    description: 'List of sensitive header keys (e.g. Authorization) that are masked.',
    example: ['Authorization'],
  })
  sensitive: string[];
}

export class OperationalWebhookEndpointHeadersInDto {
  @ApiProperty({
    description: 'Custom key-value headers to send with the webhook.',
    example: { 'X-Example': '123', 'X-Foobar': 'Bar' },
  })
  @IsNotEmpty()
  @IsObject()
  headers: Record<string, string>;
}

export class OperationalWebhookEndpointSecretResponseDto {
  @ApiProperty({ example: 'whsec_C2FVsBQIhrscChlQIMV+b5sSYspob7oD' })
  key: string;
}

export class OperationalWebhookEndpointSecretInDto {
  @ApiPropertyOptional({
    description: 'Optional custom endpoint signing secret (base64 encoded random bytes optionally prefixed with whsec_). If not set, a new random secret is generated.',
    example: 'whsec_C2FVsBQIhrscChlQIMV+b5sSYspob7oD',
  })
  @IsOptional()
  @IsString()
  @Matches(/^(whsec_)?[a-zA-Z0-9+/=]{32,100}$/, {
    message: 'Secret must be base64 encoded random bytes optionally prefixed with whsec_',
  })
  key?: string;
}
