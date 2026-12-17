import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { WebhookService } from './webhook.service';
import { PrismaService } from '../prisma.service';

@Processor('webhook-processing', {
  concurrency: 5, // Process up to 5 webhooks at once
})
export class WebhookProcessor extends WorkerHost {
  private readonly logger = new Logger(WebhookProcessor.name);

  constructor(
    private readonly webhookService: WebhookService,
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  async process(job: Job): Promise<void> {
    const { body, businessId } = job.data;

    this.logger.log(
      `Processing webhook job: ${job.id} for business: ${businessId}`,
    );

    try {
      let business: any = null;
      if (businessId) {
        business = await this.prisma.business.findUnique({
          where: { id: businessId },
          include: { user: true },
        });
      }

      await this.webhookService.processWebhook(body, businessId, business);
      this.logger.log(`Successfully processed webhook job: ${job.id}`);
    } catch (error: any) {
      this.logger.error(
        `Failed to process webhook job ${job.id}: ${error.message}`,
      );
      // BullMQ will automatically retry based on default queue settings
      throw error;
    }
  }
}
