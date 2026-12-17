import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Svix } from 'svix';

@Injectable()
export class SvixService {
  private readonly logger = new Logger(SvixService.name);
  private svixClient: Svix | null = null;

  constructor(private readonly prisma: PrismaService) {}

  private getClient(): Svix {
    if (this.svixClient) {
      return this.svixClient;
    }

    const apiKey = process.env.SVIX_API_KEY;
    if (!apiKey) {
      this.logger.error('SVIX_API_KEY is not defined in environment variables');
      throw new Error('Svix API Key is not configured');
    }

    // Since the key ends with .eu, route to EU server
    const isEu = apiKey.endsWith('.eu');
    const options = isEu ? { serverUrl: 'https://api.eu.svix.com' } : {};

    this.logger.log(`Initializing Svix client (EU region: ${isEu})`);
    this.svixClient = new Svix(apiKey, options);
    return this.svixClient;
  }

  async getOrCreateApplication(businessId: string, name: string) {
    const svix = this.getClient();
    try {
      this.logger.log(`Ensuring Svix Application exists for Business ${businessId}`);
      return await svix.application.getOrCreate({
        name: name || `Business ${businessId}`,
        uid: businessId,
      });
    } catch (error: any) {
      this.logger.error(`Failed to get/create Svix Application for ${businessId}: ${error.message}`);
      throw error;
    }
  }

  async getAppPortalUrl(businessId: string): Promise<string> {
    const svix = this.getClient();
    try {
      // Fetch business details to pass name to getOrCreate
      const business = await this.prisma.business.findUnique({
        where: { id: businessId },
        select: { title: true },
      });
      
      const title = business?.title || `Business ${businessId}`;
      await this.getOrCreateApplication(businessId, title);

      this.logger.log(`Generating App Portal Access URL for Business ${businessId}`);
      const portalAccess = await svix.authentication.appPortalAccess(businessId, {});
      return portalAccess.url;
    } catch (error: any) {
      this.logger.error(`Failed to generate Svix App Portal URL for ${businessId}: ${error.message}`);
      throw error;
    }
  }

  async sendMessage(businessId: string, eventType: string, payload: any) {
    const svix = this.getClient();
    try {
      // 1. Ensure the application exists in Svix
      const business = await this.prisma.business.findUnique({
        where: { id: businessId },
        select: { title: true },
      });
      const title = business?.title || `Business ${businessId}`;
      await this.getOrCreateApplication(businessId, title);

      this.logger.log(`Sending webhook event ${eventType} to Business ${businessId} via Svix`);

      // 2. Dispatch the message
      const msg = await svix.message.create(businessId, {
        eventType,
        payload,
      });

      // 3. Log the message in our local database
      await this.prisma.svixMessage.create({
        data: {
          id: msg.id,
          businessId,
          eventType,
          payload,
        },
      });

      return msg;
    } catch (error: any) {
      this.logger.error(`Failed to send webhook event ${eventType} to Business ${businessId} via Svix: ${error.message}`);
      throw error;
    }
  }

  async getEndpoint(businessId: string, endpointId: string) {
    const svix = this.getClient();
    try {
      this.logger.log(`Fetching Svix Endpoint ${endpointId} for Business ${businessId}`);
      return await svix.endpoint.get(businessId, endpointId);
    } catch (error: any) {
      this.logger.error(`Failed to get Svix Endpoint ${endpointId} for ${businessId}: ${error.message}`);
      throw error;
    }
  }

  async getEndpointSecret(businessId: string, endpointId: string) {
    const svix = this.getClient();
    try {
      this.logger.log(`Fetching Svix Endpoint Secret ${endpointId} for Business ${businessId}`);
      return await svix.endpoint.getSecret(businessId, endpointId);
    } catch (error: any) {
      this.logger.error(`Failed to get Svix Endpoint Secret ${endpointId} for ${businessId}: ${error.message}`);
      throw error;
    }
  }
}
