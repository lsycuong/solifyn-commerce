import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { LicenseService } from '../../license/license.service';
import { NotificationDispatcherService } from '../../notification/notification-dispatcher.service';
import { RecoveryService } from '../../recovery/recovery.service';
import { SvixService } from '../svix.service';
import { MailService } from '../../mail/mail.service';
import { upsertMembership } from '../../subscription/utils/membership-sync';
import { GithubService } from '../../github/github.service';
import { DiscordService } from '../../discord/discord.service';

@Injectable()
export class WebhookMembershipService {
  constructor(
    private prisma: PrismaService,
    private licenseService: LicenseService,
    private notificationDispatcher: NotificationDispatcherService,
    private recoveryService: RecoveryService,
    private svixService: SvixService,
    private mailService: MailService,
    private githubService: GithubService,
    private discordService: DiscordService,
  ) {}

  async handleCompanyUpdate(
    body: any,
    eventType: string,
    eventData: any,
    businessId: string,
    business: any,
  ) {
    try {
      console.log(`[Webhook Service] Processing Company Update: ${businessId}`);
      if (businessId) {
        await this.prisma.business.update({
          where: { id: businessId },
          data: {
            verified:
              eventData.verified !== undefined
                ? eventData.verified
                : business?.verified,
            title: eventData.title || business?.title,
            description: eventData.description || business?.description,
            updatedAt: new Date(),
          },
        });
      }
    } catch (err) {
      console.error(`[Webhook Service] Company Update Error:`, err);
    }
  }

  async handleMembership(
    body: any,
    eventType: string,
    eventData: any,
    businessId: string,
    business: any,
  ) {
    try {
      const membershipId = eventData.id;
      const status = eventData.status;

      console.log(
        `[Webhook Service] Processing Membership Event: ${eventType} for ${membershipId} (Status: ${status})`,
      );

      // Query old state of the membership before syncing to detect pause/resume/uncancel events
      const oldMembership = membershipId
        ? await this.prisma.membership.findUnique({ where: { id: membershipId } })
        : null;

      // Sync membership to our localized database table
      await upsertMembership(this.prisma, eventData, businessId).catch((err) => {
        console.error(`[Webhook Service] Failed to sync membership ${membershipId} to local DB:`, err);
      });

      // Link the membershipId to the plan in our database
      const planId = eventData.plan?.id || eventData.plan_id || (typeof eventData.plan === 'string' ? eventData.plan : null);
      if (planId && membershipId) {
        await this.prisma.plan.updateMany({
          where: { id: planId },
          data: { lastMembershipId: membershipId } as any,
        });
      }

      // Hard-Revoke if membership is deactivated (cancelled or expired)
      if (
        eventType === 'membership.deactivated' ||
        status === 'deactivated' ||
        status === 'expired'
      ) {
        await this.licenseService.revokeByMembershipId(membershipId);
        try {
          await this.githubService.revokeByMembershipId(membershipId);
        } catch (err: any) {
          console.error(
            `[Webhook Service] Failed to revoke github access for membership ${membershipId}: ${err.message}`,
          );
        }
        try {
          await this.discordService.revokeByMembershipId(membershipId);
        } catch (err: any) {
          console.error(
            `[Webhook Service] Failed to revoke discord role for membership ${membershipId}: ${err.message}`,
          );
        }
      }

      // Suspend/Resume licenses based on membership status
      if (status === 'paused') {
        await this.licenseService.suspendByMembershipId(membershipId);
      } else if (status === 'active') {
        await this.licenseService.resumeByMembershipId(membershipId);
      }

      // Trigger Internal Notification Email Dispatcher for Subscriptions
      if (eventType === 'membership.activated') {
        await this.notificationDispatcher.dispatch(businessId, 'subscriptions.subscription_started', {
          membershipId,
          status,
          customerEmail: eventData.user?.email || null,
          productTitle: eventData.product?.title || null,
          price: eventData.price || null,
          currency: eventData.currency?.toUpperCase() || 'USD',
        });
      }

      // Schedule delayed Trial Ending email if status is trialing
      if (status === 'trialing' && eventData.user?.email) {
        const trialEnd = eventData.renewal_period_end
          ? (typeof eventData.renewal_period_end === 'number'
            ? new Date(eventData.renewal_period_end * 1000)
            : new Date(eventData.renewal_period_end))
          : null;

        if (trialEnd && !isNaN(trialEnd.getTime())) {
          const now = Date.now();
          const trialEndMs = trialEnd.getTime();
          const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
          let delayMs = trialEndMs - now - threeDaysMs;

          if (delayMs < 0) {
            if (trialEndMs > now) {
              delayMs = 0; // Send immediately if trial ends in < 3 days but hasn't expired yet
            } else {
              delayMs = -1; // Skip if trial has already expired
            }
          }

          if (delayMs >= 0) {
            this.mailService.sendSubscriptionTrialEnding(eventData.user.email, {
              customerName: eventData.user.name || 'Customer',
              storeName: business?.title || 'Our Store',
              productName: eventData.product?.title || 'Subscription Plan',
              trialEnd: trialEnd.toLocaleDateString(),
              membershipId: eventData.id,
            }, delayMs).catch((err) => {
              console.error('Failed to schedule subscription trial ending email:', err);
            });
          }
        }
      }

       // Trigger Dunning Recovery emails
      if (eventData.user?.email) {
        await this.recoveryService.handleMembershipEvent(
          businessId,
          eventData.user.email,
          status,
          eventData.user.name || undefined,
        );

        // Send pause/resume/uncancel or cancellation emails
        if (status === 'paused' && oldMembership && oldMembership.status !== 'paused') {
          if (business?.notifyOnSubscriptionPaused !== false) {
            this.mailService.sendSubscriptionPaused(eventData.user.email, {
              customerName: eventData.user.name || 'Customer',
              storeName: business.title || 'Our Store',
              productName: eventData.product?.title || 'Subscription Plan',
            }).catch(err => console.error('Failed to send subscription paused email:', err));
          }
        } else if (oldMembership && oldMembership.status === 'paused' && status === 'active') {
          if (business?.notifyOnSubscriptionPaused !== false) {
            this.mailService.sendSubscriptionResumed(eventData.user.email, {
              customerName: eventData.user.name || 'Customer',
              storeName: business.title || 'Our Store',
              productName: eventData.product?.title || 'Subscription Plan',
            }).catch(err => console.error('Failed to send subscription resumed email:', err));
          }
        } else if (
          eventType === 'membership.cancel_at_period_end_changed' &&
          eventData.cancel_at_period_end === false &&
          oldMembership?.cancelAtPeriodEnd === true
        ) {
          if (business?.notifyOnSubscriptionSetToCancel !== false) {
            this.mailService.sendSubscriptionUncancelled(eventData.user.email, {
              customerName: eventData.user.name || 'Customer',
              storeName: business.title || 'Our Store',
              productName: eventData.product?.title || 'Subscription Plan',
            }).catch(err => console.error('Failed to send subscription uncancelled email:', err));
          }
        } else if (
          eventType === 'membership.cancel_at_period_end_changed' &&
          eventData.cancel_at_period_end === true
        ) {
          if (business?.notifyOnSubscriptionSetToCancel) {
            const cancelAtDate = eventData.renewal_period_end
              ? new Date(eventData.renewal_period_end * 1000).toLocaleDateString()
              : 'next billing date';
            this.mailService.sendSubscriptionSetToCancel(eventData.user.email, {
              customerName: eventData.user.name || 'Customer',
              storeName: business.title || 'Our Store',
              productName: eventData.product?.title || 'Subscription Plan',
              cancelAt: cancelAtDate,
            }).catch(err => console.error('Failed to send subscription set to cancel email:', err));
          }
        } else if (eventType === 'membership.deactivated') {
          if (business?.notifyOnSubscriptionCancelled) {
            this.mailService.sendSubscriptionCancelled(eventData.user.email, {
              customerName: eventData.user.name || 'Customer',
              storeName: business.title || 'Our Store',
              productName: eventData.product?.title || 'Subscription Plan',
            }).catch(err => console.error('Failed to send subscription cancelled email:', err));
          }
        }
      }

      // Forward subscription event to merchant via Svix
      if (membershipId) {
        let svixEventType = 'subscription.created';
        if (eventType === 'membership.deactivated') {
          svixEventType = 'subscription.deactivated';
        } else if (eventType === 'membership.cancel_at_period_end_changed') {
          svixEventType = 'subscription.updated';
        } else if (eventType === 'membership.activated') {
          svixEventType = 'subscription.created';
        }

        const customerEmail = eventData.user?.email || null;
        const customerName = eventData.user?.name || null;

        // Try to locate internal customer ID in database
        let customerId: string | null = null;
        if (customerEmail) {
          try {
            const customer = await this.prisma.customer.findFirst({
              where: { businessId, email: customerEmail },
            });
            if (customer) {
              customerId = customer.id;
            }
          } catch (e) {
            console.error('[Webhook Service] Error locating customer for subscription event:', e);
          }
        }

        const subscriptionPayload = {
          id: membershipId,
          status: status,
          cancelAtPeriodEnd: !!eventData.cancel_at_period_end,
          renewalPeriodStart: eventData.renewal_period_start || null,
          renewalPeriodEnd: eventData.renewal_period_end || null,
          currency: eventData.currency?.toUpperCase() || 'USD',
          amount: eventData.price ? eventData.price / 100 : 0,
          customerId: customerId || eventData.user?.id || null,
          customerEmail,
          customerName,
          productId: eventData.product?.id || null,
          productTitle: eventData.product?.title || null,
          createdAt: eventData.created_at || null,
          updatedAt: eventData.updated_at || null,
        };

        await this.svixService
          .sendMessage(businessId, svixEventType, subscriptionPayload)
          .catch((svixErr) => {
            console.error(
              `[Webhook Service] Failed to send subscription webhook via Svix:`,
              svixErr.message,
            );
          });
      }
    } catch (err) {
      console.error(`[Webhook Service] Membership Error:`, err);
    }
  }
}
