import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

export const ALL_EVENT_KEYS = [
  'payments.payment_failed',
  'payments.payment_received',
  'payouts.payout_failed',
  'payouts.payout_in_progress',
  'payouts.payout_initiated',
  'payouts.payout_on_hold',
  'payouts.payout_processed',
  'refunds.refund_completed',
  'refunds.refund_failed',
  'subscriptions.subscription_started',
  'disputes.dispute_created',
  'disputes.dispute_challenged',
  'disputes.dispute_won',
  'disputes.dispute_lost',
];

@Injectable()
export class NotificationEmailService {
  constructor(private prisma: PrismaService) {}

  async getNotificationEmails(businessId: string) {
    return this.prisma.notificationEmail.findMany({
      where: { businessId },
      include: {
        preferences: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createNotificationEmail(
    businessId: string,
    merchantId: string,
    email: string,
    preferences: Record<string, boolean> = {},
    meta: { ipAddress?: string; userAgent?: string } = {},
  ) {
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Prevent duplicate email in same business
    const existing = await this.prisma.notificationEmail.findUnique({
      where: {
        businessId_email: {
          businessId,
          email: normalizedEmail,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('This email address is already added to this business');
    }

    // 2. Create email & seed all event keys
    const newEmail = await this.prisma.notificationEmail.create({
      data: {
        businessId,
        email: normalizedEmail,
        createdBy: merchantId,
        preferences: {
          create: ALL_EVENT_KEYS.map((key) => ({
            eventKey: key,
            enabled: preferences?.[key] ?? true,
          })),
        },
      },
      include: {
        preferences: true,
      },
    });

    // 3. Write AuditLog
    await (this.prisma as any).auditLog.create({
      data: {
        merchantId,
        businessId,
        action: 'NOTIFICATION_EMAIL_ADDED',
        entityType: 'NOTIFICATION_EMAIL',
        entityId: newEmail.id,
        metadata: { email: normalizedEmail, preferencesCount: newEmail.preferences.length },
        status: 'SUCCESS',
        ipAddress: meta.ipAddress || null,
        userAgent: meta.userAgent || null,
      },
    });

    return newEmail;
  }

  async updateNotificationEmail(
    businessId: string,
    emailId: string,
    data: { isActive?: boolean; preferences?: Record<string, boolean> },
  ) {
    const emailRecord = await this.prisma.notificationEmail.findFirst({
      where: { id: emailId, businessId },
    });

    if (!emailRecord) {
      throw new NotFoundException('Notification email not found for this business');
    }

    // Update active status if provided
    if (typeof data.isActive === 'boolean') {
      await this.prisma.notificationEmail.update({
        where: { id: emailId },
        data: { isActive: data.isActive },
      });
    }

    // Update preferences if provided
    if (data.preferences) {
      for (const [key, enabled] of Object.entries(data.preferences)) {
        if (ALL_EVENT_KEYS.includes(key)) {
          await this.prisma.notificationPreference.upsert({
            where: {
              notificationEmailId_eventKey: {
                notificationEmailId: emailId,
                eventKey: key,
              },
            },
            update: { enabled },
            create: {
              notificationEmailId: emailId,
              eventKey: key,
              enabled,
            },
          });
        }
      }
    }

    return this.prisma.notificationEmail.findUnique({
      where: { id: emailId },
      include: { preferences: true },
    });
  }

  async deleteNotificationEmail(
    businessId: string,
    emailId: string,
    merchantId: string,
    meta: { ipAddress?: string; userAgent?: string } = {},
  ) {
    const emailRecord = await this.prisma.notificationEmail.findFirst({
      where: { id: emailId, businessId },
    });

    if (!emailRecord) {
      throw new NotFoundException('Notification email not found for this business');
    }

    await this.prisma.notificationEmail.delete({
      where: { id: emailId },
    });

    // Write AuditLog
    await (this.prisma as any).auditLog.create({
      data: {
        merchantId,
        businessId,
        action: 'NOTIFICATION_EMAIL_REMOVED',
        entityType: 'NOTIFICATION_EMAIL',
        entityId: emailId,
        metadata: { email: emailRecord.email },
        status: 'SUCCESS',
        ipAddress: meta.ipAddress || null,
        userAgent: meta.userAgent || null,
      },
    });

    return { success: true };
  }
}
