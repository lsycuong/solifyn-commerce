import { Injectable, Logger } from '@nestjs/common';
import { WebhookPaymentService } from './services/webhook-payment.service';
import { WebhookRefundService } from './services/webhook-refund.service';
import { WebhookDisputeService } from './services/webhook-dispute.service';
import { WebhookPayoutService } from './services/webhook-payout.service';
import { WebhookMembershipService } from './services/webhook-membership.service';
import { PrismaService } from '../prisma.service';
import { SvixService } from './svix.service';
import { encrypt } from '../utils/crypto';
import * as crypto from 'crypto';

import { OperationalWebhookService } from './services/operational-webhook.service';

/**
 * WebhookService — Backward-compatible Facade.
 * Delegates all incoming events to specialized sub-services.
 */
@Injectable()
export class WebhookService {
  constructor(
    private readonly webhookPayment: WebhookPaymentService,
    private readonly webhookRefund: WebhookRefundService,
    private readonly webhookDispute: WebhookDisputeService,
    private readonly webhookPayout: WebhookPayoutService,
    private readonly webhookMembership: WebhookMembershipService,
    private readonly prisma: PrismaService,
    private readonly svixService: SvixService,
    private readonly operationalWebhookService: OperationalWebhookService,
  ) {}

  private readonly logger = new Logger(WebhookService.name);

  async processWebhook(body: any, businessId: string, business: any) {
    // [SEC-05] Log only the event type, NOT the full payload to prevent PII/financial data leakage into logs
    this.logger.log(`[Webhook] Processing event type: ${body.type} for business: ${businessId}`);
    const eventType = body.type;
    const eventData = body.data;

    // --- GROUP 1: PAYMENT EVENTS ---
    const paymentEvents = [
      'payment.created',
      'payment.pending',
      'payment.succeeded',
      'payment.failed',
      'setup_intent.succeeded',
    ];
    if (paymentEvents.includes(eventType)) {
      await this.webhookPayment.handlePayment(
        body,
        eventType,
        eventData,
        businessId,
        business,
      );
    }

    // --- GROUP 1.5: CHECKOUT EVENTS ---
    const checkoutEvents = ['checkout.incomplete'];
    if (checkoutEvents.includes(eventType)) {
      await this.webhookPayment.handleCheckoutIncomplete(
        body,
        eventType,
        eventData,
        businessId,
        business,
      );
    }

    // --- GROUP 2: REFUND EVENTS ---
    const refundEvents = ['refund.created', 'refund.updated'];
    if (refundEvents.includes(eventType)) {
      await this.webhookRefund.handleRefund(
        body,
        eventType,
        eventData,
        businessId,
        business,
      );
    }

    // --- GROUP 3: DISPUTE EVENTS ---
    const disputeEvents = [
      'dispute.created',
      'dispute.updated',
      'dispute_alert.created',
    ];
    if (disputeEvents.includes(eventType)) {
      await this.webhookDispute.handleDispute(
        body,
        eventType,
        eventData,
        businessId,
        business,
      );
    }

    // --- GROUP 4: PAYOUT/WITHDRAWAL EVENTS ---
    const payoutEvents = [
      'withdrawal.created',
      'withdrawal.updated',
      'payout_method.created',
      'payout_account.status_updated',
      'verification.succeeded',
      'transfer.created',
      'transfer.succeeded',
    ];
    if (payoutEvents.includes(eventType)) {
      await this.webhookPayout.handlePayout(
        body,
        eventType,
        eventData,
        businessId,
        business,
      );
    }

    // --- GROUP 5: MEMBERSHIP/INVOICE EVENTS ---
    const membershipEvents = [
      'membership.activated',
      'membership.deactivated',
      'membership.cancel_at_period_end_changed',
      'membership.updated',
    ];
    if (membershipEvents.includes(eventType)) {
      await this.webhookMembership.handleMembership(
        body,
        eventType,
        eventData,
        businessId,
        business,
      );
    }

    // --- GROUP 6: COMPANY/BUSINESS EVENTS ---
    const companyEvents = ['company.updated'];
    if (companyEvents.includes(eventType)) {
      await this.webhookMembership.handleCompanyUpdate(
        body,
        eventType,
        eventData,
        businessId,
        business,
      );
    }

    return { status: 'success' };
  }

  async processSvixOperationalWebhook(event: any) {
    const { type, data } = event;
    console.log(
      `[Svix Operational Webhook] Event Type: ${type}`,
      JSON.stringify(data, null, 2),
    );

    if (type === 'endpoint.created' || type === 'endpoint.updated') {
      const businessId = data.appUid;
      const endpointId = data.endpointId;

      if (!businessId || !endpointId) {
        console.warn(`[Svix Operational Webhook] Missing appUid or endpointId for endpoint created/event.`);
        return;
      }

      try {
        // Fetch endpoint details from Svix
        const endpoint = await this.svixService.getEndpoint(businessId, endpointId);
        // Fetch endpoint secret from Svix
        const secretOut = await this.svixService.getEndpointSecret(businessId, endpointId);
        const secret = secretOut.key;
        const encryptedSecret = encrypt(secret);
        if (!encryptedSecret) {
          throw new Error('Failed to encrypt webhook secret');
        }
        const secretHash = crypto.createHash('sha256').update(secret).digest('hex');

        await this.prisma.webhookEndpoint.upsert({
          where: { id: endpointId },
          update: {
            url: endpoint.url,
            description: endpoint.description || '',
            events: endpoint.filterTypes || [],
            status: endpoint.disabled ? 'INACTIVE' : 'ACTIVE',
            encryptedSecret,
            secretHash,
            updatedAt: endpoint.updatedAt,
          },
          create: {
            id: endpointId,
            url: endpoint.url,
            description: endpoint.description || '',
            events: endpoint.filterTypes || [],
            status: endpoint.disabled ? 'INACTIVE' : 'ACTIVE',
            encryptedSecret,
            secretHash,
            businessId,
            createdAt: endpoint.createdAt,
            updatedAt: endpoint.updatedAt,
          },
        });
        console.log(`[Svix Operational Webhook] Successfully synchronized endpoint ${endpointId} to database.`);
      } catch (error: any) {
        console.error(`[Svix Operational Webhook] Failed to synchronize endpoint ${endpointId}: ${error.message}`);
      }
    } else if (type === 'endpoint.deleted') {
      const endpointId = data.endpointId;
      if (!endpointId) {
        console.warn(`[Svix Operational Webhook] Missing endpointId for endpoint deleted event.`);
        return;
      }
      try {
        await this.prisma.webhookEndpoint.deleteMany({
          where: { id: endpointId },
        });
        console.log(`[Svix Operational Webhook] Deleted endpoint ${endpointId} from local DB.`);
      } catch (error: any) {
        console.error(`[Svix Operational Webhook] Failed to delete endpoint ${endpointId} from local DB: ${error.message}`);
      }
    } else if (
      type === 'message.attempt.succeeded' ||
      type === 'message.attempt.failed' ||
      type === 'message.attempt.exhausted' ||
      type === 'message.attempt.failing'
    ) {
      const messageId = data.msgId || data.messageId;
      if (!messageId) {
        console.warn(`[Svix Operational Webhook] Missing msgId or messageId in operational webhook payload.`);
        return;
      }
      const isSuccess = type === 'message.attempt.succeeded';

      // Find if we have logged the message locally
      const dbMsg = await this.prisma.svixMessage.findUnique({
        where: { id: messageId },
      });

      if (dbMsg) {
        await this.prisma.svixDelivery.create({
          data: {
            messageId,
            endpointId: data.endpointId,
            responseStatus: data.attempt?.response?.status ?? null,
            responseBody: data.attempt?.response?.body ?? null,
            status: isSuccess ? 'SUCCESS' : 'FAILED',
            createdAt: new Date(data.attempt?.timestamp || Date.now()),
          },
        });
      } else {
        console.warn(
          `[Svix Operational Webhook] Message ${messageId} not found in local db. Skipping attempt log.`,
        );
      }
    }

    // Resolve businessId for dispatching the operational event
    let businessId = data.appUid || data.app_uid;
    if (!businessId && data.endpointId) {
      const endpoint = await this.prisma.webhookEndpoint.findUnique({
        where: { id: data.endpointId },
        select: { businessId: true },
      });
      if (endpoint) {
        businessId = endpoint.businessId;
      }
    }

    if (businessId) {
      await this.operationalWebhookService.dispatchEvent(businessId, type, data);
    } else {
      console.warn(
        `[Svix Operational Webhook] Could not resolve businessId for event of type ${type}`,
      );
    }
  }
}
