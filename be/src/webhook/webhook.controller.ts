import {
  Body,
  Controller,
  Headers,
  Post,
  Query,
  Req,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { PrismaService } from '../prisma.service';
import { WebhookService } from './webhook.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import Whop from '@whop/sdk';
import * as express from 'express';
import { Webhook as SvixWebhook } from 'svix';

// Exempt from global rate limiting — these are server-to-server calls from Whop
@SkipThrottle()
@Controller('webhook')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(
    private prisma: PrismaService,
    private webhookService: WebhookService,
    @InjectQueue('webhook-processing') private webhookQueue: Queue,
  ) {}

  @Post()
  async handleWebhook(
    @Body() body: any,
    @Headers() headers: any,
    @Req() req: express.Request,
    @Query('businessId') businessId: string,
  ) {
    this.logger.log(
      `Received Webhook for Business ID: ${businessId || 'Unknown'}`,
    );

    // Security: businessId is REQUIRED for all webhooks.
    // ─────────────────────────────────────────────────────────────────────────────
    // NOTE: This does NOT block Whop's webhooks.
    // When we register a webhook URL with Whop (in auth.service.ts completeOnboarding),
    // we always append ?businessId={business.id} to the URL:
    //   e.g. https://api.solifyn.com/webhook?businessId=biz_xxx
    // So every authentic Whop webhook will always have businessId present.
    //
    // The check below only rejects requests WITHOUT a businessId — which are either:
    //   - Attackers sending arbitrary POST requests to /webhook
    //   - Misconfigured external senders
    // It will never affect legitimate Whop delivery.
    // ─────────────────────────────────────────────────────────────────────────────
    if (!businessId) {
      this.logger.error(
        `Security Violation: Webhook received without businessId query param. Rejecting.`,
      );
      throw new UnauthorizedException('businessId is required for webhook verification');
    }

    let business: any = null;
    business = await this.prisma.business.findUnique({
      where: { id: businessId },
      include: { user: true },
    });

    if (!business) {
      this.logger.warn(`Business ${businessId} not found`);
      return { status: 'error', message: 'Business not found' };
    }

      // Security Layer: SDK Verification (Standard Webhooks)
      // Reject the request entirely if the webhook secret is not configured.
      if (!business.whopWebhookSecret) {
        this.logger.error(
          `Security Violation: Business ${businessId} has no whopWebhookSecret configured. Rejecting webhook.`,
        );
        throw new UnauthorizedException(
          'Webhook security not configured for this business',
        );
      }

      try {
        const whopsdk = new Whop({
          apiKey: business.whopApiKey || '',
          webhookKey: Buffer.from(business.whopWebhookSecret).toString(
            'base64',
          ),
        });

        const rawBodyBuffer = (req as any).rawBody;
        if (!rawBodyBuffer) {
          throw new Error(
            'req.rawBody is undefined — ensure no extra express.json() middleware is registered after NestJS rawBody capture',
          );
        }
        const rawBody = rawBodyBuffer.toString();
        const webhookData = whopsdk.webhooks.unwrap(rawBody, { headers });
        body = webhookData;
      } catch (error: any) {
        this.logger.error(
          `Security Violation for ${businessId}: ${error.message}`,
        );
        throw new UnauthorizedException('Invalid webhook signature');
      }

    // Push to Queue for Async processing
    await this.webhookQueue.add(
      'process-webhook',
      {
        body,
        businessId,
        // We pass only businessId because the processor can fetch fresh business data if needed
        // and business objects might be too large/circular for Redis serialization
      },
      {
        jobId: headers['webhook-id'] || `webhook-${Date.now()}`, // Deduplication
        removeOnComplete: true,
      },
    );

    this.logger.log(`Webhook queued for Business: ${businessId}`);

    return { status: 'queued', message: 'Webhook received and queued' };
  }

  @Post('svix')
  async handleSvixWebhook(
    @Body() body: any,
    @Headers() headers: any,
    @Req() req: express.Request,
  ) {
    this.logger.log(`Received Svix Operational Webhook`);

    const secret = process.env.SVIX_OPERATIONAL_WEBHOOK_SECRET;
    if (!secret) {
      this.logger.error(
        `Security Violation: SVIX_OPERATIONAL_WEBHOOK_SECRET is not configured. Rejecting.`,
      );
      throw new UnauthorizedException('Svix operational webhook not configured');
    }

    try {
      const wh = new SvixWebhook(secret);
      const rawBodyBuffer = (req as any).rawBody;
      if (!rawBodyBuffer) {
        throw new Error(
          'req.rawBody is undefined — ensure no extra express.json() middleware is registered after NestJS rawBody capture',
        );
      }
      const rawBody = rawBodyBuffer.toString();
      const verified = wh.verify(rawBody, headers) as any;

      await this.webhookService.processSvixOperationalWebhook(verified);
      return { status: 'success' };
    } catch (error: any) {
      this.logger.error(
        `Svix Operational Webhook verification failed: ${error.message}`,
      );
      throw new UnauthorizedException('Invalid Svix webhook signature');
    }
  }
}
