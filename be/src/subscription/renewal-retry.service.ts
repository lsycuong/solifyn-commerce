import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { WhopService } from '../whop/whop.service';

@Injectable()
export class RenewalRetryService implements OnModuleInit {
  private readonly logger = new Logger(RenewalRetryService.name);

  constructor(
    private prisma: PrismaService,
    private whopService: WhopService,
  ) {}

  onModuleInit() {
    this.logger.log('Initializing Renewal Retry Background Worker...');
    // Run retry worker every 10 minutes
    setInterval(() => {
      this.processRenewalRetries().catch((err) => {
        this.logger.error('Error in Renewal Retry Worker:', err.message || err);
      });
    }, 10 * 60 * 1000);

    // Also trigger once on startup after 30 seconds
    setTimeout(() => {
      this.processRenewalRetries().catch((err) => {
        this.logger.error('Startup Error in Renewal Retry Worker:', err.message || err);
      });
    }, 30000);
  }

  async processRenewalRetries() {
    this.logger.log('Running scheduled renewal charges check...');
    const now = new Date();

    const pendingMemberships = await this.prisma.membership.findMany({
      where: {
        pendingPaymentMethodId: { not: null },
        renewalPeriodEnd: { lte: now },
      },
      include: {
        business: true,
      },
    });

    if (pendingMemberships.length === 0) {
      this.logger.log('No pending renewal charges to execute.');
      return;
    }

    this.logger.log(`Found ${pendingMemberships.length} memberships with scheduled card updates past renewal period.`);
    const isLive = process.env.NODE_ENV === 'production';

    for (const membership of pendingMemberships) {
      const whopApiKey = membership.business?.whopApiKey;
      const whopCompanyId = membership.business?.whopId;

      if (!whopApiKey || !whopCompanyId) {
        this.logger.warn(
          `Skipping membership ${membership.id}: Business context not configured with Whop details.`
        );
        continue;
      }

      this.logger.log(
        `Charging membership ${membership.id} (Member: ${membership.memberId}) using new card ${membership.pendingPaymentMethodId}`
      );

      try {
        const whop = this.whopService.getWhopSdkClient(whopApiKey, isLive);

        const payment = await whop.payments.create({
          company_id: whopCompanyId,
          member_id: membership.memberId || '',
          payment_method_id: membership.pendingPaymentMethodId || '',
          plan_id: membership.planId || '',
        });

        this.logger.log(`Successfully charged renewal for membership ${membership.id}: Payment ID = ${payment.id}`);

        await this.prisma.membership.update({
          where: { id: membership.id },
          data: {
            pendingPaymentMethodId: null,
          },
        });
      } catch (err: any) {
        this.logger.error(
          `Failed to charge renewal for membership ${membership.id}: ${err.message || err}`
        );
      }
    }
  }
}
