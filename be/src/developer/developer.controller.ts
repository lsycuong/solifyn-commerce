import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { DeveloperService } from './developer.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { OwnerGuard } from '../auth/owner.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import {
  CreateApiKeyDto,
  ApiKeyResponseDto,
  CreateWebhookEndpointDto,
  UpdateWebhookEndpointDto,
  WebhookEndpointResponseDto,
  AppPortalUrlResponseDto,
  WebhookDeliveryResponseDto,
} from './dto/developer.dto';

@ApiTags('Developer')
@ApiBearerAuth()
@Controller('developer')
export class DeveloperController {
  constructor(private readonly developerService: DeveloperService) {}

  // API KEYS ENDPOINTS
  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('api-keys')
  @ApiOperation({ summary: 'List Developer API Keys', operationId: 'developer:listApiKeys' })
  @ApiResponse({ status: HttpStatus.OK, type: [ApiKeyResponseDto] })
  async getApiKeys(@ActiveBusiness() businessId: string) {
    return this.developerService.listApiKeys(businessId);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard, OwnerGuard)
  @Post('api-keys')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create Developer API Key', operationId: 'developer:createApiKey' })
  @ApiBody({ type: CreateApiKeyDto })
  @ApiResponse({ status: HttpStatus.CREATED, type: ApiKeyResponseDto })
  async createApiKey(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: CreateApiKeyDto,
  ) {
    const meta = { ipAddress: req.ip, userAgent: req.headers['user-agent'] };
    return this.developerService.createApiKey(businessId, body, req.user.id, meta);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard, OwnerGuard)
  @Delete('api-keys/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke API Key', operationId: 'developer:revokeApiKey' })
  @ApiParam({ name: 'id', description: 'The API key ID' })
  @ApiResponse({ status: HttpStatus.OK })
  async deleteApiKey(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    const meta = { ipAddress: req.ip, userAgent: req.headers['user-agent'] };
    return this.developerService.deleteApiKey(businessId, id, req.user.id, meta);
  }

  // WEBHOOK ENDPOINTS
  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('webhooks/app-portal')
  @ApiOperation({ summary: 'Retrieve Hosted Webhooks Portal URL', operationId: 'developer:getAppPortal' })
  @ApiResponse({ status: HttpStatus.OK, type: AppPortalUrlResponseDto })
  async getAppPortalUrl(@ActiveBusiness() businessId: string) {
    return this.developerService.getAppPortalUrl(businessId);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('webhooks')
  @ApiOperation({ summary: 'List Webhook Endpoints', operationId: 'developer:listWebhooks' })
  @ApiResponse({ status: HttpStatus.OK, type: [WebhookEndpointResponseDto] })
  async getWebhookEndpoints(@ActiveBusiness() businessId: string) {
    return this.developerService.listWebhookEndpoints(businessId);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('webhooks/:id')
  @ApiOperation({ summary: 'Retrieve Webhook Endpoint Details', operationId: 'developer:getWebhook' })
  @ApiParam({ name: 'id', description: 'The webhook endpoint ID' })
  @ApiResponse({ status: HttpStatus.OK, type: WebhookEndpointResponseDto })
  async getWebhookEndpoint(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    return this.developerService.getWebhookEndpoint(businessId, id);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard, OwnerGuard)
  @Post('webhooks')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create Webhook Endpoint', operationId: 'developer:createWebhook' })
  @ApiBody({ type: CreateWebhookEndpointDto })
  @ApiResponse({ status: HttpStatus.CREATED, type: WebhookEndpointResponseDto })
  async createWebhookEndpoint(
    @ActiveBusiness() businessId: string,
    @Body() body: CreateWebhookEndpointDto,
  ) {
    return this.developerService.createWebhookEndpoint(businessId, body);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard, OwnerGuard)
  @Patch('webhooks/:id')
  @ApiOperation({ summary: 'Update Webhook Endpoint', operationId: 'developer:updateWebhook' })
  @ApiParam({ name: 'id', description: 'The webhook endpoint ID' })
  @ApiBody({ type: UpdateWebhookEndpointDto })
  @ApiResponse({ status: HttpStatus.OK, type: WebhookEndpointResponseDto })
  async updateWebhookEndpoint(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
    @Body() body: UpdateWebhookEndpointDto,
  ) {
    return this.developerService.updateWebhookEndpoint(businessId, id, body);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard, OwnerGuard)
  @Delete('webhooks/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete Webhook Endpoint', operationId: 'developer:deleteWebhook' })
  @ApiParam({ name: 'id', description: 'The webhook endpoint ID' })
  @ApiResponse({ status: HttpStatus.OK })
  async deleteWebhookEndpoint(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    return this.developerService.deleteWebhookEndpoint(businessId, id);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('webhooks/:id/deliveries')
  @ApiOperation({ summary: 'Retrieve Webhook Delivery Logs', operationId: 'developer:listWebhookDeliveries' })
  @ApiParam({ name: 'id', description: 'The webhook endpoint ID' })
  @ApiResponse({ status: HttpStatus.OK, type: [WebhookDeliveryResponseDto] })
  async getWebhookDeliveries(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    return this.developerService.listDeliveries(businessId, id);
  }
}
