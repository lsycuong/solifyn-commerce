import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { encrypt, decrypt, generateApiKey } from '../utils/crypto';
import * as crypto from 'crypto';
import { SvixService } from '../webhook/svix.service';

@Injectable()
export class DeveloperService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private svixService: SvixService,
  ) {}

  // ---------------------------------------------------------------------------
  // API KEYS MANAGEMENT
  // ---------------------------------------------------------------------------

  async listApiKeys(businessId: string) {
    const keys = await this.prisma.apiKey.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
    });

    return keys.map((key) => {
      return {
        id: key.id,
        name: key.name,
        prefix: key.prefix,
        status: key.status,
        allowWrite: key.allowWrite,
        expiresAt: key.expiresAt,
        lastUsedAt: key.lastUsedAt,
        createdAt: key.createdAt,
      };
    });
  }

  async createApiKey(
    businessId: string,
    body: { name: string; allowWrite?: boolean },
    merchantId?: string,
    meta: { ipAddress?: string; userAgent?: string } = {},
  ) {
    if (!body.name) {
      throw new BadRequestException('API Key name is required');
    }

    const prefix = 'fyn';
    const rawKey = generateApiKey(prefix);

    // Generate SHA-256 hash of the raw key for fast database lookups
    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

    // Encrypt the raw key for secure storage
    const encryptedKey = encrypt(rawKey);
    if (!encryptedKey) {
      throw new Error('Failed to encrypt API key');
    }

    const allowWrite = body.allowWrite !== false;

    // API Key expires in 10 years
    const expiresAt = new Date();
    expiresAt.setFullYear(expiresAt.getFullYear() + 10);

    const newKey = await this.prisma.apiKey.create({
      data: {
        name: body.name,
        prefix,
        keyHash,
        encryptedKey,
        businessId,
        allowWrite,
        expiresAt,
      },
    });

    // Write audit log
    if (merchantId) {
      await (this.prisma as any).auditLog.create({
        data: {
          merchantId,
          businessId,
          action: 'API_KEY_CREATED',
          entityType: 'API_KEY',
          entityId: newKey.id,
          metadata: { name: newKey.name, allowWrite: newKey.allowWrite },
          status: 'SUCCESS',
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
      });
    }

    return {
      id: newKey.id,
      name: newKey.name,
      prefix: newKey.prefix,
      status: newKey.status,
      apiKey: rawKey, // Raw key returned ONCE to the user
      allowWrite: newKey.allowWrite,
      expiresAt: newKey.expiresAt,
      createdAt: newKey.createdAt,
    };
  }

  async deleteApiKey(
    businessId: string,
    id: string,
    merchantId?: string,
    meta: { ipAddress?: string; userAgent?: string } = {},
  ) {
    const key = await this.prisma.apiKey.findFirst({
      where: { id, businessId },
    });

    if (!key) {
      throw new NotFoundException('API Key not found');
    }

    await this.prisma.apiKey.delete({
      where: { id },
    });

    // Invalidate API Key Redis cache
    const cacheKey = `api_key_hash:${key.keyHash}`;
    await this.redis.del(cacheKey).catch(() => {});

    // Write audit log
    if (merchantId) {
      await (this.prisma as any).auditLog.create({
        data: {
          merchantId,
          businessId,
          action: 'API_KEY_DELETED',
          entityType: 'API_KEY',
          entityId: id,
          metadata: { name: key.name, prefix: key.prefix },
          status: 'SUCCESS',
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
      });
    }

    return { success: true };
  }

  // ---------------------------------------------------------------------------
  // WEBHOOK ENDPOINTS MANAGEMENT
  // ---------------------------------------------------------------------------

  async getAppPortalUrl(businessId: string) {
    const url = await this.svixService.getAppPortalUrl(businessId);
    return { url };
  }

  async listWebhookEndpoints(businessId: string) {
    const endpoints = await this.prisma.webhookEndpoint.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
    });

    return endpoints.map((endpoint) => {
      // Decrypt to show secret masked
      const decryptedSecret = decrypt(endpoint.encryptedSecret) || '';
      const maskedSecret = `${decryptedSecret.substring(0, 8)}...${decryptedSecret.substring(decryptedSecret.length - 4)}`;

      return {
        id: endpoint.id,
        url: endpoint.url,
        description: endpoint.description,
        events: endpoint.events,
        status: endpoint.status,
        maskedSecret,
        createdAt: endpoint.createdAt,
        updatedAt: endpoint.updatedAt,
      };
    });
  }

  async createWebhookEndpoint(
    businessId: string,
    body: { url: string; description?: string; events: string[] },
  ) {
    if (!body.url) {
      throw new BadRequestException('Webhook URL is required');
    }
    if (!body.events || body.events.length === 0) {
      throw new BadRequestException('At least one event must be selected');
    }

    const rawSecret = generateApiKey('whsec');
    const encryptedSecret = encrypt(rawSecret);
    const secretHash = crypto
      .createHash('sha256')
      .update(rawSecret)
      .digest('hex');

    if (!encryptedSecret) {
      throw new Error('Failed to encrypt webhook secret');
    }

    const endpoint = await this.prisma.webhookEndpoint.create({
      data: {
        url: body.url,
        description: body.description || '',
        events: body.events,
        encryptedSecret,
        secretHash,
        businessId,
      },
    });

    return {
      id: endpoint.id,
      url: endpoint.url,
      description: endpoint.description,
      events: endpoint.events,
      status: endpoint.status,
      secret: rawSecret, // Raw secret returned ONCE to the user
      createdAt: endpoint.createdAt,
    };
  }

  async getWebhookEndpoint(businessId: string, id: string) {
    const endpoint = await this.prisma.webhookEndpoint.findFirst({
      where: { id, businessId },
    });

    if (!endpoint) {
      throw new NotFoundException('Webhook Endpoint not found');
    }

    const decryptedSecret = decrypt(endpoint.encryptedSecret) || '';
    const maskedSecret = `${decryptedSecret.substring(0, 8)}...${decryptedSecret.substring(decryptedSecret.length - 4)}`;

    return {
      id: endpoint.id,
      url: endpoint.url,
      description: endpoint.description,
      events: endpoint.events,
      status: endpoint.status,
      maskedSecret,
      createdAt: endpoint.createdAt,
      updatedAt: endpoint.updatedAt,
    };
  }

  async updateWebhookEndpoint(
    businessId: string,
    id: string,
    body: {
      url?: string;
      description?: string;
      events?: string[];
      status?: string;
    },
  ) {
    const endpoint = await this.prisma.webhookEndpoint.findFirst({
      where: { id, businessId },
    });

    if (!endpoint) {
      throw new NotFoundException('Webhook Endpoint not found');
    }

    const updated = await this.prisma.webhookEndpoint.update({
      where: { id },
      data: {
        url: body.url !== undefined ? body.url : undefined,
        description:
          body.description !== undefined ? body.description : undefined,
        events: body.events !== undefined ? body.events : undefined,
        status: body.status !== undefined ? body.status : undefined,
      },
    });

    return {
      id: updated.id,
      url: updated.url,
      description: updated.description,
      events: updated.events,
      status: updated.status,
      updatedAt: updated.updatedAt,
    };
  }

  async deleteWebhookEndpoint(businessId: string, id: string) {
    const endpoint = await this.prisma.webhookEndpoint.findFirst({
      where: { id, businessId },
    });

    if (!endpoint) {
      throw new NotFoundException('Webhook Endpoint not found');
    }

    await this.prisma.webhookEndpoint.delete({
      where: { id },
    });

    return { success: true };
  }

  async listDeliveries(businessId: string, endpointId: string) {
    const endpoint = await this.prisma.webhookEndpoint.findFirst({
      where: { id: endpointId, businessId },
    });

    if (!endpoint) {
      throw new NotFoundException('Webhook Endpoint not found');
    }

    return this.prisma.webhookDelivery.findMany({
      where: { endpointId },
      orderBy: { createdAt: 'desc' },
      take: 50, // Limit to recent 50 logs
    });
  }
}
