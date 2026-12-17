import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class CreateApiKeyDto {
  @ApiProperty({ description: 'The user-friendly name of the API key.', example: 'Production Key' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ description: 'Whether the API key is allowed to make mutating write requests.', example: true, default: true })
  @IsOptional()
  @IsBoolean()
  allowWrite?: boolean;
}

export class ApiKeyResponseDto {
  @ApiProperty({ example: 'key_019e56a1...' })
  id: string;

  @ApiProperty({ example: 'Production Key' })
  name: string;

  @ApiProperty({ example: 'fyn' })
  prefix: string;

  @ApiProperty({ example: 'ACTIVE' })
  status: string;

  @ApiProperty({ example: true })
  allowWrite: boolean;

  @ApiPropertyOptional({ example: 'fyn_key_123456...', description: 'The raw API key. Only returned once during creation.' })
  apiKey?: string;

  @ApiProperty({ example: '2036-05-30T14:11:29.071Z' })
  expiresAt: Date;

  @ApiPropertyOptional({ example: '2026-05-30T14:11:29.071Z' })
  lastUsedAt?: Date | null;

  @ApiProperty({ example: '2026-05-30T14:11:29.071Z' })
  createdAt: Date;
}

export class CreateWebhookEndpointDto {
  @ApiProperty({ description: 'The URL to send webhook events to.', example: 'https://api.example.com/webhooks' })
  @IsNotEmpty()
  @IsUrl()
  url: string;

  @ApiPropertyOptional({ description: 'Optional description for the webhook endpoint.', example: 'Primary payment listener' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ description: 'The list of subscribed event types.', example: ['payment.created', 'payment.succeeded'], type: [String] })
  @IsNotEmpty()
  @IsString({ each: true })
  events: string[];
}

export class UpdateWebhookEndpointDto {
  @ApiPropertyOptional({ description: 'The URL to send webhook events to.', example: 'https://api.example.com/new-webhooks' })
  @IsOptional()
  @IsUrl()
  url?: string;

  @ApiPropertyOptional({ description: 'Optional description for the webhook endpoint.', example: 'Updated payment listener' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({ description: 'The list of subscribed event types.', example: ['payment.created', 'payment.succeeded', 'refund.succeeded'], type: [String] })
  @IsOptional()
  @IsString({ each: true })
  events?: string[];

  @ApiPropertyOptional({ description: 'The status of the webhook endpoint.', example: 'ACTIVE', enum: ['ACTIVE', 'INACTIVE'] })
  @IsOptional()
  @IsString()
  status?: string;
}

export class WebhookEndpointResponseDto {
  @ApiProperty({ example: 'ep_12345' })
  id: string;

  @ApiProperty({ example: 'https://api.example.com/webhooks' })
  url: string;

  @ApiProperty({ example: 'Primary payment listener' })
  description: string;

  @ApiProperty({ example: ['payment.created', 'payment.succeeded'] })
  events: string[];

  @ApiProperty({ example: 'ACTIVE' })
  status: string;

  @ApiProperty({ example: 'whsec_Ab...xyz', description: 'Masked signing secret for verification.' })
  maskedSecret: string;

  @ApiPropertyOptional({ example: 'whsec_AbCDeFGhiJKlMnOpQrStUvWxYz123456', description: 'Raw signing secret (only returned once during creation).' })
  secret?: string;

  @ApiProperty({ example: '2026-05-30T14:11:29.071Z' })
  createdAt: Date;

  @ApiPropertyOptional({ example: '2026-05-30T14:11:29.071Z' })
  updatedAt?: Date;
}

export class AppPortalUrlResponseDto {
  @ApiProperty({ example: 'https://app.svix.com/login#key=...' })
  url: string;
}

export class WebhookDeliveryResponseDto {
  @ApiProperty({ example: 'dlv_12345' })
  id: string;

  @ApiProperty({ example: 'ep_12345' })
  endpointId: string;

  @ApiProperty({ example: 'payment.succeeded' })
  event: string;

  @ApiProperty({ example: { type: 'payment.succeeded', data: {} } })
  payload: any;

  @ApiPropertyOptional({ example: 200 })
  responseStatus: number | null;

  @ApiPropertyOptional({ example: '{"success":true}' })
  responseBody: string | null;

  @ApiPropertyOptional({ example: 120 })
  durationMs: number | null;

  @ApiProperty({ example: 'SUCCESS' })
  status: string;

  @ApiProperty({ example: '2026-05-30T14:11:29.071Z' })
  createdAt: Date;
}
