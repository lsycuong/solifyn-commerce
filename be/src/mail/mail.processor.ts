import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { MailService } from './mail.service';

@Processor('mail_queue')
export class MailProcessor extends WorkerHost {
  constructor(private readonly mailService: MailService) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { type, to, data } = job.data;

    try {
      if (type === 'order_confirmation') {
        // Here we call the original sendMail logic but without recursion
        // We might need to expose a direct send method in MailService or just use the transporter
        await this.mailService.executeSendOrderConfirmation(to, data);
      } else if (type === 'otp') {
        await this.mailService.executeSendOtpEmail(to, data.code);
      } else if (type === 'team_invite') {
        await this.mailService.executeSendTeamInviteEmail(to, data);
      } else if (type === 'team_joined') {
        await this.mailService.executeSendTeamJoinedNotificationEmail(to, data);
      } else if (type === 'internal_notification') {
        await this.mailService.executeSendInternalNotificationEmail(to, data);
      } else if (type === 'subscription_migration') {
        await this.mailService.executeSendSubscriptionMigrationEmail(to, data);
      } else if (type === 'payment_request') {
        await this.mailService.executeSendPaymentRequestEmail(to, data);
      } else if (type === 'ticket_notification') {
        await this.mailService.executeSendTicketNotification(to, data);
      } else if (type === 'subscription_plan_changed') {
        await this.mailService.executeSendSubscriptionPlanChanged(to, data);
      } else if (type === 'subscription_set_to_cancel') {
        await this.mailService.executeSendSubscriptionSetToCancel(to, data);
      } else if (type === 'subscription_cancelled') {
        await this.mailService.executeSendSubscriptionCancelled(to, data);
      } else if (type === 'refund_successful') {
        await this.mailService.executeSendRefundSuccessful(to, data);
      } else if (type === 'payment_failed') {
        await this.mailService.executeSendPaymentFailed(to, data);
      } else if (type === 'subscription_renewal_failed') {
        await this.mailService.executeSendSubscriptionRenewalFailed(to, data);
      } else if (type === 'subscription_trial_ending') {
        await this.mailService.executeSendSubscriptionTrialEnding(to, data);
      } else if (type === 'subscription_paused') {
        await this.mailService.executeSendSubscriptionPaused(to, data);
      } else if (type === 'subscription_resumed') {
        await this.mailService.executeSendSubscriptionResumed(to, data);
      } else if (type === 'subscription_uncancelled') {
        await this.mailService.executeSendSubscriptionUncancelled(to, data);
      }
    } catch (error) {
      console.error(`[MailProcessor] Job ${job.id} failed:`, error);
      throw error; // BullMQ will retry based on config
    }
  }
}
