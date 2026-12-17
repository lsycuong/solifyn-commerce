import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import { OperationalWebhookService } from './services/operational-webhook.service';
import {
  OperationalWebhookEndpointInDto,
  OperationalWebhookEndpointUpdateDto,
  OperationalWebhookEndpointResponseDto,
  OperationalWebhookEndpointListResponseDto,
  OperationalWebhookEndpointHeadersResponseDto,
  OperationalWebhookEndpointHeadersInDto,
  OperationalWebhookEndpointSecretResponseDto,
  OperationalWebhookEndpointSecretInDto,
} from './dto/operational-webhook.dto';

@ApiTags('Webhook Endpoint')
@ApiBearerAuth()
@UseGuards(JwtOrApiKeyGuard, BusinessGuard)
@Controller('operational-webhook/endpoint')
export class OperationalWebhookController {
  constructor(
    private readonly operationalWebhookService: OperationalWebhookService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List Operational Webhook Endpoints' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: OperationalWebhookEndpointListResponseDto,
  })
  async list(@ActiveBusiness() businessId: string) {
    return this.operationalWebhookService.list(businessId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create Operational Webhook Endpoint' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: OperationalWebhookEndpointResponseDto,
  })
  async create(
    @ActiveBusiness() businessId: string,
    @Body() dto: OperationalWebhookEndpointInDto,
  ) {
    return this.operationalWebhookService.create(businessId, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Operational Webhook Endpoint' })
  @ApiParam({ name: 'id', description: 'The endpoint ID or UID' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: OperationalWebhookEndpointResponseDto,
  })
  async get(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    return this.operationalWebhookService.get(businessId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update Operational Webhook Endpoint' })
  @ApiParam({ name: 'id', description: 'The endpoint ID or UID' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: OperationalWebhookEndpointResponseDto,
  })
  async update(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
    @Body() dto: OperationalWebhookEndpointUpdateDto,
  ) {
    return this.operationalWebhookService.update(businessId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete Operational Webhook Endpoint' })
  @ApiParam({ name: 'id', description: 'The endpoint ID or UID' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Deleted' })
  async delete(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    await this.operationalWebhookService.delete(businessId, id);
  }

  @Get(':id/headers')
  @ApiOperation({ summary: 'Get Operational Webhook Endpoint Headers' })
  @ApiParam({ name: 'id', description: 'The endpoint ID or UID' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: OperationalWebhookEndpointHeadersResponseDto,
  })
  async getHeaders(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    return this.operationalWebhookService.getHeaders(businessId, id);
  }

  @Put(':id/headers')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Set Operational Webhook Endpoint Headers' })
  @ApiParam({ name: 'id', description: 'The endpoint ID or UID' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Headers set' })
  async updateHeaders(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
    @Body() dto: OperationalWebhookEndpointHeadersInDto,
  ) {
    await this.operationalWebhookService.updateHeaders(businessId, id, dto);
  }

  @Get(':id/secret')
  @ApiOperation({ summary: 'Get Operational Webhook Endpoint Secret' })
  @ApiParam({ name: 'id', description: 'The endpoint ID or UID' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: OperationalWebhookEndpointSecretResponseDto,
  })
  async getSecret(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    return this.operationalWebhookService.getSecret(businessId, id);
  }

  @Post(':id/secret/rotate')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Rotate Operational Webhook Endpoint Secret' })
  @ApiParam({ name: 'id', description: 'The endpoint ID or UID' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Secret rotated' })
  async rotateSecret(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
    @Body() dto: OperationalWebhookEndpointSecretInDto,
  ) {
    await this.operationalWebhookService.rotateSecret(businessId, id, dto);
  }
}
