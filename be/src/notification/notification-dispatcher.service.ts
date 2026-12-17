import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class NotificationDispatcherService {
  private readonly logger = new Logger(NotificationDispatcherService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  async dispatch(businessId: string, eventKey: string, payload: any) {
    try {
      this.logger.log(`Dispatching event ${eventKey} for Business ${businessId}`);

      // 1. Fetch active emails with the enabled preference for this eventKey
      let activeEmails = await this.prisma.notificationEmail.findMany({
        where: {
          businessId,
          isActive: true,
          preferences: {
            some: {
              eventKey,
              enabled: true,
            },
          },
        },
        select: {
          email: true,
        },
      });

      if (activeEmails.length === 0) {
        this.logger.log(`No active recipient emails configured for event ${eventKey} in business ${businessId}`);
        return;
      }

      // 2. Fetch business name for email branding
      const business = await this.prisma.business.findUnique({
        where: { id: businessId },
        select: { title: true },
      });
      const businessName = business?.title || 'Solifyn';

      // 3. Dev Mode Safeguard: check environment & filter to prevent spam
      if (process.env.NODE_ENV === 'development') {
        const testEmail = (process.env.TEST_NOTIFICATION_EMAIL || 'lesycuong692003@gmail.com').toLowerCase();
        
        this.logger.log(
          `[DEV MODE] Event: ${eventKey} | Business: ${businessName} (${businessId}) | Configured Emails: ${activeEmails.map(e => e.email).join(', ')}`
        );
        this.logger.log(`[DEV MODE] Extracted Payload Details: ${JSON.stringify(payload, null, 2)}`);

        // Filter active emails to keep ONLY the test email
        activeEmails = activeEmails.filter(e => e.email.toLowerCase() === testEmail);

        if (activeEmails.length === 0) {
          this.logger.log(`[DEV MODE] Skipping queuing for actual merchant emails to prevent inbox spam. Set TEST_NOTIFICATION_EMAIL to test.`);
          return;
        }
      }

      // 4. Push internal notification email jobs to BullMQ (async)
      for (const recipient of activeEmails) {
        this.logger.log(`Queuing internal notification mail job to ${recipient.email} for event ${eventKey}`);
        await this.mailService.sendInternalNotificationEmail(recipient.email, {
          businessName,
          eventKey,
          payload,
        });
      }
    } catch (error) {
      this.logger.error(`Failed to dispatch notification email for event ${eventKey}:`, error);
    }
  }
}
