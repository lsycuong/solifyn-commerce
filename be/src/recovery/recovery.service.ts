import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { RecoveryFlowType, RecoveryTriggerType } from '@prisma/client';

@Injectable()
export class RecoveryService {
  private readonly logger = new Logger(RecoveryService.name);

  constructor(
    private prisma: PrismaService,
    @InjectQueue('recovery_queue') private recoveryQueue: Queue,
  ) { }

  async getOrInitializeSettings(businessId: string) {
    let settings = await this.prisma.recoverySetting.findUnique({
      where: { businessId },
    });

    if (!settings) {
      settings = await this.prisma.recoverySetting.create({
        data: {
          businessId,
          abandonedCartEnabled: true,
          dunningEnabled: true,
        },
      });

      // Seed 14 default templates
      const defaultTemplates = [
        // ABANDONED_CART - PAYMENT_FAILED
        {
          flowType: RecoveryFlowType.ABANDONED_CART,
          triggerType: RecoveryTriggerType.PAYMENT_FAILED,
          delayHours: 1,
          subject: 'We couldn’t process the payment for your recent order',
          body: 'It looks like there was an issue completing your transaction. Don’t worry—we’ve safely saved the items in your cart so you can resume your purchase whenever you’re ready.',
          sortOrder: 1,
        },
        {
          flowType: RecoveryFlowType.ABANDONED_CART,
          triggerType: RecoveryTriggerType.PAYMENT_FAILED,
          delayHours: 24,
          subject: 'Transaction failed, but your cart is still waiting!',
          body: 'Your recent transaction did not go through. This is a quick reminder that your cart will expire soon. Your order details are still secure if you wish to finish checking out.',
          sortOrder: 2,
        },
        {
          flowType: RecoveryFlowType.ABANDONED_CART,
          triggerType: RecoveryTriggerType.PAYMENT_FAILED,
          delayHours: 72,
          subject: 'Last chance—your shopping cart is about to expire...',
          body: 'Time is running out to secure your items. Please update your payment information now to complete your order.',
          sortOrder: 3,
        },
        // ABANDONED_CART - CHECKOUT_INCOMPLETE
        {
          flowType: RecoveryFlowType.ABANDONED_CART,
          triggerType: RecoveryTriggerType.CHECKOUT_INCOMPLETE,
          delayHours: 1,
          subject: 'Did you forget something in your shopping cart?',
          body: 'We noticed you left during checkout before completing your purchase. No need to worry—everything in your cart has been saved so you can pick up right where you left off.',
          sortOrder: 4,
        },
        {
          flowType: RecoveryFlowType.ABANDONED_CART,
          triggerType: RecoveryTriggerType.CHECKOUT_INCOMPLETE,
          delayHours: 24,
          subject: 'Your items are still reserved—finish checkout at your convenience',
          body: 'Just a quick follow-up: your checkout session remains active and your selected items are saved exactly as you left them.',
          sortOrder: 5,
        },
        {
          flowType: RecoveryFlowType.ABANDONED_CART,
          triggerType: RecoveryTriggerType.CHECKOUT_INCOMPLETE,
          delayHours: 72,
          subject: 'Final notice: Your shopping cart will expire shortly',
          body: 'This is your last reminder before your cart is cleared. We’ve kept your order details intact so you can easily finalize your purchase if you’re still interested.',
          sortOrder: 6,
        },
        // DUNNING - SUBSCRIPTION_ON_HOLD
        {
          flowType: RecoveryFlowType.DUNNING,
          triggerType: RecoveryTriggerType.SUBSCRIPTION_ON_HOLD,
          delayHours: 24,
          subject: 'Action required: Your subscription has been temporarily paused',
          body: 'We tried to renew your subscription, but the payment failed to process. Consequently, your account is temporarily on hold. Simply update your billing info to instantly restore your service.',
          sortOrder: 7,
        },
        {
          flowType: RecoveryFlowType.DUNNING,
          triggerType: RecoveryTriggerType.SUBSCRIPTION_ON_HOLD,
          delayHours: 72,
          subject: 'Subscription on hold—please update your payment method',
          body: 'Friendly reminder: your subscription remains paused because we were unable to process the renewal charge.\n Your full access will be reinstated immediately once your billing details are updated.',
          sortOrder: 8,
        },
        {
          flowType: RecoveryFlowType.DUNNING,
          triggerType: RecoveryTriggerType.SUBSCRIPTION_ON_HOLD,
          delayHours: 120,
          subject: 'Final reminder: Update your billing info to prevent cancellation',
          body: 'This is our final notice to update your payment details. To avoid total cancellation of your subscription, please review your billing profile as soon as possible.',
          sortOrder: 9,
        },
        {
          flowType: RecoveryFlowType.DUNNING,
          triggerType: RecoveryTriggerType.SUBSCRIPTION_ON_HOLD,
          delayHours: 168,
          subject: 'Urgent notice: Your subscription is at risk of cancellation',
          body: 'We are still unable to successfully charge your renewal. If your payment information isn’t updated shortly, your subscription will be permanently cancelled.',
          sortOrder: 10,
        },
        // DUNNING - SUBSCRIPTION_CANCELLED
        {
          flowType: RecoveryFlowType.DUNNING,
          triggerType: RecoveryTriggerType.SUBSCRIPTION_CANCELLED,
          delayHours: 24,
          subject: 'Your subscription has been cancelled—renew whenever you like',
          body: 'Due to repeated failed renewal charges, your subscription has now been cancelled. \n You can easily restart your service at any time by updating your payment details.',
          sortOrder: 11,
        },
        {
          flowType: RecoveryFlowType.DUNNING,
          triggerType: RecoveryTriggerType.SUBSCRIPTION_CANCELLED,
          delayHours: 72,
          subject: 'Reactivate your subscription with just one click',
          body: 'Your subscription is currently inactive following a failed payment. Getting back on board is simple—just update your billing method to resume your access.',
          sortOrder: 12,
        },
        {
          flowType: RecoveryFlowType.DUNNING,
          triggerType: RecoveryTriggerType.SUBSCRIPTION_CANCELLED,
          delayHours: 120,
          subject: 'Don’t miss out—restore your subscription today',
          body: 'We wanted to remind you that your service remains cancelled. If you want to regain access to your benefits, you can instantly reactivate by providing a valid payment method.',
          sortOrder: 13,
        },
        {
          flowType: RecoveryFlowType.DUNNING,
          triggerType: RecoveryTriggerType.SUBSCRIPTION_CANCELLED,
          delayHours: 168,
          subject: 'Final notice: Last chance to reactivate your subscription',
          body: 'This is our last communication regarding your cancelled account. If you’d like to continue using our services, simply update your payment details to get started again.',
          sortOrder: 14,
        },
      ];

      await this.prisma.recoveryEmailTemplate.createMany({
        data: defaultTemplates.map((t) => ({
          ...t,
          businessId,
        })),
      });
    }

    return settings;
  }

  async updateSettings(businessId: string, data: { abandonedCartEnabled?: boolean; dunningEnabled?: boolean }) {
    await this.getOrInitializeSettings(businessId);
    return this.prisma.recoverySetting.update({
      where: { businessId },
      data,
    });
  }

  async getEmailTemplates(businessId: string) {
    await this.getOrInitializeSettings(businessId);
    return this.prisma.recoveryEmailTemplate.findMany({
      where: { businessId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async updateEmailTemplate(
    businessId: string,
    emailId: string,
    data: {
      subject?: string;
      body?: string;
      isActive?: boolean;
      delayHours?: number;
      replyTo?: string | null;
    },
  ) {
    await this.getOrInitializeSettings(businessId);

    if (data.delayHours !== undefined) {
      const template = await this.prisma.recoveryEmailTemplate.findUnique({
        where: { id: emailId, businessId },
      });
      if (!template) {
        throw new NotFoundException('Recovery email template not found');
      }

      const existing = await this.prisma.recoveryEmailTemplate.findFirst({
        where: {
          businessId,
          triggerType: template.triggerType,
          delayHours: data.delayHours,
          id: { not: emailId },
        },
      });

      if (existing) {
        throw new BadRequestException(
          `A template with a delay of ${data.delayHours} hours already exists for this trigger flow.`,
        );
      }
    }

    return this.prisma.recoveryEmailTemplate.update({
      where: {
        id: emailId,
        businessId,
      },
      data,
    });
  }

  async handlePaymentFailed(businessId: string, customerEmail: string, customerName?: string) {
    const settings = await this.getOrInitializeSettings(businessId);
    if (!settings.abandonedCartEnabled) return;

    const customer = await this.prisma.customer.upsert({
      where: { businessId_email: { businessId, email: customerEmail } },
      update: { name: customerName || undefined },
      create: { businessId, email: customerEmail, name: customerName },
    });

    const templates = await this.prisma.recoveryEmailTemplate.findMany({
      where: {
        businessId,
        triggerType: RecoveryTriggerType.PAYMENT_FAILED,
        isActive: true,
      },
    });

    for (const template of templates) {
      const delayMs = template.delayHours * 60 * 60 * 1000;
      await this.recoveryQueue.add(
        'send-recovery-email',
        {
          businessId,
          customerId: customer.id,
          templateId: template.id,
          triggerType: template.triggerType,
        },
        {
          delay: delayMs,
          jobId: `recovery:${businessId}:${customer.id}:${template.id}`,
        },
      );
      this.logger.log(`Scheduled recovery email job: recovery:${businessId}:${customer.id}:${template.id} in ${template.delayHours}h`);
    }
  }

  async handleCheckoutIncomplete(businessId: string, customerEmail: string, customerName?: string) {
    const settings = await this.getOrInitializeSettings(businessId);
    if (!settings.abandonedCartEnabled) return;

    const customer = await this.prisma.customer.upsert({
      where: { businessId_email: { businessId, email: customerEmail } },
      update: { name: customerName || undefined },
      create: { businessId, email: customerEmail, name: customerName },
    });

    const templates = await this.prisma.recoveryEmailTemplate.findMany({
      where: {
        businessId,
        triggerType: RecoveryTriggerType.CHECKOUT_INCOMPLETE,
        isActive: true,
      },
    });

    for (const template of templates) {
      const delayMs = template.delayHours * 60 * 60 * 1000;
      await this.recoveryQueue.add(
        'send-recovery-email',
        {
          businessId,
          customerId: customer.id,
          templateId: template.id,
          triggerType: template.triggerType,
        },
        {
          delay: delayMs,
          jobId: `recovery:${businessId}:${customer.id}:${template.id}`,
        },
      );
      this.logger.log(`Scheduled recovery email job: recovery:${businessId}:${customer.id}:${template.id} in ${template.delayHours}h`);
    }
  }

  async handleMembershipEvent(businessId: string, customerEmail: string, status: string, customerName?: string) {
    const settings = await this.getOrInitializeSettings(businessId);
    if (!settings.dunningEnabled) return;

    if (status === 'active') {
      await this.cancelPendingRecoveryEmails(businessId, customerEmail);
      return;
    }

    let triggerType: RecoveryTriggerType;
    if (status === 'unpaid' || status === 'on_hold') {
      triggerType = RecoveryTriggerType.SUBSCRIPTION_ON_HOLD;
    } else if (status === 'cancelled' || status === 'deactivated' || status === 'expired') {
      triggerType = RecoveryTriggerType.SUBSCRIPTION_CANCELLED;
    } else {
      return;
    }

    const customer = await this.prisma.customer.upsert({
      where: { businessId_email: { businessId, email: customerEmail } },
      update: { name: customerName || undefined },
      create: { businessId, email: customerEmail, name: customerName },
    });

    const templates = await this.prisma.recoveryEmailTemplate.findMany({
      where: {
        businessId,
        triggerType,
        isActive: true,
      },
    });

    for (const template of templates) {
      const delayMs = template.delayHours * 60 * 60 * 1000;
      await this.recoveryQueue.add(
        'send-recovery-email',
        {
          businessId,
          customerId: customer.id,
          templateId: template.id,
          triggerType: template.triggerType,
        },
        {
          delay: delayMs,
          jobId: `recovery:${businessId}:${customer.id}:${template.id}`,
        },
      );
      this.logger.log(`Scheduled recovery email job: recovery:${businessId}:${customer.id}:${template.id} in ${template.delayHours}h`);
    }
  }

  async cancelPendingRecoveryEmails(businessId: string, customerEmail: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { businessId_email: { businessId, email: customerEmail } },
    });
    if (!customer) return;

    const prefix = `recovery:${businessId}:${customer.id}:`;
    const jobs = await this.recoveryQueue.getJobs(['delayed', 'waiting', 'active']);
    let count = 0;
    for (const job of jobs) {
      if (job.id?.startsWith(prefix)) {
        await job.remove();
        count++;
      }
    }
    if (count > 0) {
      this.logger.log(`Cancelled ${count} delayed recovery email jobs for customer ${customerEmail}`);
    }
  }
}
