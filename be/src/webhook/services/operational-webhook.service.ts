import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { encrypt, decrypt, generateApiKey } from '../../utils/crypto';
import * as crypto from 'crypto';
import axios from 'axios';
import {
  OperationalWebhookEndpointInDto,
  OperationalWebhookEndpointUpdateDto,
  OperationalWebhookEndpointHeadersInDto,
  OperationalWebhookEndpointSecretInDto,
} from '../dto/operational-webhook.dto';

@Injectable()
export class OperationalWebhookService {
  private readonly logger = new Logger(OperationalWebhookService.name);

  constructor(private readonly prisma: PrismaService) {}

  async list(businessId: string) {
    const endpoints = await this.prisma.operationalWebhookEndpoint.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
    });

    return {
      data: endpoints.map((ep) => this.mapToResponseDto(ep)),
      done: true,
      iterator: null,
      prevIterator: null,
    };
  }

  async create(businessId: string, dto: OperationalWebhookEndpointInDto) {
    const rawSecret = dto.secret || generateApiKey('whsec');
    const encryptedSecret = encrypt(rawSecret);
    const secretHash = crypto
      .createHash('sha256')
      .update(rawSecret)
      .digest('hex');

    if (!encryptedSecret) {
      throw new Error('Failed to encrypt secret');
    }

    const endpointId = generateApiKey('ep');

    // Store custom headers inside metadata
    const metadata = dto.metadata || {};

    const endpoint = await this.prisma.operationalWebhookEndpoint.create({
      data: {
        id: endpointId,
        url: dto.url,
        description: dto.description || '',
        disabled: dto.disabled ?? false,
        filterTypes: dto.filterTypes || [],
        encryptedSecret,
        secretHash,
        uid: dto.uid || null,
        metadata: {
          ...metadata,
          headers: {}, // Initialize empty custom headers
        },
        throttleRate: dto.throttleRate || 0,
        businessId,
      },
    });

    return {
      ...this.mapToResponseDto(endpoint),
      secret: rawSecret,
    };
  }

  async get(businessId: string, id: string) {
    const endpoint = await this.prisma.operationalWebhookEndpoint.findFirst({
      where: { id, businessId },
    });

    if (!endpoint) {
      throw new NotFoundException('Operational Webhook Endpoint not found');
    }

    return this.mapToResponseDto(endpoint);
  }

  async update(
    businessId: string,
    id: string,
    dto: OperationalWebhookEndpointUpdateDto,
  ) {
    const endpoint = await this.prisma.operationalWebhookEndpoint.findFirst({
      where: { id, businessId },
    });

    if (!endpoint) {
      throw new NotFoundException('Operational Webhook Endpoint not found');
    }

    // Merge metadata
    let newMetadata = (endpoint.metadata as Record<string, any>) || {};
    if (dto.metadata) {
      newMetadata = {
        ...newMetadata,
        ...dto.metadata,
      };
    }

    const updated = await this.prisma.operationalWebhookEndpoint.update({
      where: { id },
      data: {
        url: dto.url !== undefined ? dto.url : undefined,
        description: dto.description !== undefined ? dto.description : undefined,
        disabled: dto.disabled !== undefined ? dto.disabled : undefined,
        filterTypes: dto.filterTypes !== undefined ? dto.filterTypes : undefined,
        throttleRate: dto.throttleRate !== undefined ? dto.throttleRate : undefined,
        uid: dto.uid !== undefined ? dto.uid : undefined,
        metadata: newMetadata,
      },
    });

    return this.mapToResponseDto(updated);
  }

  async delete(businessId: string, id: string) {
    const endpoint = await this.prisma.operationalWebhookEndpoint.findFirst({
      where: { id, businessId },
    });

    if (!endpoint) {
      throw new NotFoundException('Operational Webhook Endpoint not found');
    }

    await this.prisma.operationalWebhookEndpoint.delete({
      where: { id },
    });
  }

  async getHeaders(businessId: string, id: string) {
    const endpoint = await this.prisma.operationalWebhookEndpoint.findFirst({
      where: { id, businessId },
    });

    if (!endpoint) {
      throw new NotFoundException('Operational Webhook Endpoint not found');
    }

    const metadata = (endpoint.metadata as Record<string, any>) || {};
    const headers = (metadata.headers as Record<string, string>) || {};

    return {
      headers,
      sensitive: Object.keys(headers).filter(
        (key) => key.toLowerCase() === 'authorization' || key.toLowerCase().includes('key') || key.toLowerCase().includes('secret'),
      ),
    };
  }

  async updateHeaders(
    businessId: string,
    id: string,
    dto: OperationalWebhookEndpointHeadersInDto,
  ) {
    const endpoint = await this.prisma.operationalWebhookEndpoint.findFirst({
      where: { id, businessId },
    });

    if (!endpoint) {
      throw new NotFoundException('Operational Webhook Endpoint not found');
    }

    const metadata = (endpoint.metadata as Record<string, any>) || {};
    metadata.headers = dto.headers;

    await this.prisma.operationalWebhookEndpoint.update({
      where: { id },
      data: { metadata },
    });
  }

  async getSecret(businessId: string, id: string) {
    const endpoint = await this.prisma.operationalWebhookEndpoint.findFirst({
      where: { id, businessId },
    });

    if (!endpoint) {
      throw new NotFoundException('Operational Webhook Endpoint not found');
    }

    const key = decrypt(endpoint.encryptedSecret) || '';
    return { key };
  }

  async rotateSecret(
    businessId: string,
    id: string,
    dto: OperationalWebhookEndpointSecretInDto,
  ) {
    const endpoint = await this.prisma.operationalWebhookEndpoint.findFirst({
      where: { id, businessId },
    });

    if (!endpoint) {
      throw new NotFoundException('Operational Webhook Endpoint not found');
    }

    const rawSecret = dto.key || generateApiKey('whsec');
    const encryptedSecret = encrypt(rawSecret);
    const secretHash = crypto
      .createHash('sha256')
      .update(rawSecret)
      .digest('hex');

    if (!encryptedSecret) {
      throw new Error('Failed to encrypt secret');
    }

    await this.prisma.operationalWebhookEndpoint.update({
      where: { id },
      data: {
        encryptedSecret,
        secretHash,
      },
    });
  }

  /**
   * Helper: Dispatches an operational event to all active endpoints registered by a business.
   */
  async dispatchEvent(businessId: string, eventType: string, payload: any) {
    const endpoints = await this.prisma.operationalWebhookEndpoint.findMany({
      where: {
        businessId,
        disabled: false,
      },
    });

    for (const endpoint of endpoints) {
      // Check if this endpoint filters for this event type (empty filters list means receive all)
      if (
        endpoint.filterTypes &&
        endpoint.filterTypes.length > 0 &&
        !endpoint.filterTypes.includes(eventType)
      ) {
        continue;
      }

      // Run dispatch asynchronously to prevent blocking the main process
      this.sendToUrl(endpoint, eventType, payload).catch((err) => {
        this.logger.error(
          `Failed to dispatch operational webhook ${eventType} to ${endpoint.url}: ${err.message}`,
        );
      });
    }
  }

  private async sendToUrl(
    endpoint: any,
    eventType: string,
    payload: any,
  ): Promise<void> {
    const secret = decrypt(endpoint.encryptedSecret);
    if (!secret) {
      throw new Error('Endpoint secret key cannot be decrypted');
    }

    const msgId = `opmsg_${generateApiKey('')}`;
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const bodyStr = JSON.stringify({
      type: eventType,
      data: payload,
    });

    // Create Svix standard signature
    const toSign = `${msgId}.${timestamp}.${bodyStr}`;
    const signature = crypto
      .createHmac('sha256', secret)
      .update(toSign)
      .digest('base64');

    const metadata = (endpoint.metadata as Record<string, any>) || {};
    const customHeaders = (metadata.headers as Record<string, string>) || {};

    const headers = {
      'Content-Type': 'application/json',
      'svix-id': msgId,
      'svix-timestamp': timestamp,
      'svix-signature': `v1,${signature}`,
      ...customHeaders,
    };

    const startTime = Date.now();
    let responseStatus = 0;
    let responseBody = '';
    let success = false;

    try {
      const response = await axios.post(endpoint.url, bodyStr, {
        headers,
        timeout: 15000, // 15s timeout
      });
      responseStatus = response.status;
      responseBody = JSON.stringify(response.data).substring(0, 1000);
      success = response.status >= 200 && response.status < 300;
    } catch (error: any) {
      responseStatus = error.response?.status || 500;
      responseBody = (error.response?.data ? JSON.stringify(error.response.data) : error.message).substring(0, 1000);
      success = false;
    } finally {
      const durationMs = Date.now() - startTime;

      // Log delivery in local DB
      await this.prisma.operationalWebhookDelivery.create({
        data: {
          endpointId: endpoint.id,
          event: eventType,
          payload: { type: eventType, data: payload },
          responseStatus,
          responseBody,
          durationMs,
          status: success ? 'SUCCESS' : 'FAILED',
        },
      });
    }
  }

  private mapToResponseDto(endpoint: any) {
    // Exclude custom headers from public metadata
    const metadata = (endpoint.metadata as Record<string, any>) || {};
    const { headers, ...publicMetadata } = metadata;

    return {
      id: endpoint.id,
      url: endpoint.url,
      description: endpoint.description,
      disabled: endpoint.disabled,
      filterTypes: endpoint.filterTypes,
      metadata: Object.keys(publicMetadata).length > 0 ? publicMetadata : null,
      throttleRate: endpoint.throttleRate,
      uid: endpoint.uid,
      createdAt: endpoint.createdAt,
      updatedAt: endpoint.updatedAt,
    };
  }
}
