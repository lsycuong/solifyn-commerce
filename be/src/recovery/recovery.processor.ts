import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma.service';
import { MailService } from '../mail/mail.service';
import { RecoveryFlowType } from '@prisma/client';

@Processor('recovery_queue')
export class RecoveryProcessor extends WorkerHost {
  private readonly logger = new Logger(RecoveryProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    if (job.name !== 'send-recovery-email') {
      this.logger.warn(`Unknown job name: ${job.name}`);
      return;
    }

    const { businessId, customerId, templateId } = job.data;

    try {
      // 1. Fetch template
      const template = await this.prisma.recoveryEmailTemplate.findUnique({
        where: { id: templateId },
      });

      if (!template || !template.isActive) {
        this.logger.log(`Template ${templateId} not found or inactive, skipping`);
        return;
      }

      // 2. Fetch recovery settings for this business
      const settings = await this.prisma.recoverySetting.findUnique({
        where: { businessId },
      });

      if (!settings) {
        this.logger.log(`Recovery settings not found for business ${businessId}, skipping`);
        return;
      }

      // Check if the flow is enabled
      if (template.flowType === RecoveryFlowType.ABANDONED_CART && !settings.abandonedCartEnabled) {
        this.logger.log(`Abandoned cart recovery disabled for business ${businessId}, skipping`);
        return;
      }

      if (template.flowType === RecoveryFlowType.DUNNING && !settings.dunningEnabled) {
        this.logger.log(`Dunning recovery disabled for business ${businessId}, skipping`);
        return;
      }

      // 3. Fetch customer details
      const customer = await this.prisma.customer.findUnique({
        where: { id: customerId },
      });

      if (!customer || !customer.email) {
        this.logger.log(`Customer ${customerId} not found or email missing, skipping`);
        return;
      }

      // 4. Send email
      this.logger.log(`Sending recovery email to ${customer.email} for business ${businessId}`);
      await this.mailService.executeSendRecoveryEmail(customer.email, template.subject, template.body, template.replyTo || undefined);

    } catch (error) {
      this.logger.error(`[RecoveryProcessor] Job ${job.id} failed:`, error);
      throw error;
    }
  }
}
