import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../prisma.service';

@Injectable()
export class RevenueAnalyticsService {
  private readonly logger = new Logger(RevenueAnalyticsService.name);

  constructor(private prisma: PrismaService) {}

  private getTimeframeWhere(id: string) {
    const now = new Date();
    switch (id) {
      case 'today':
        return { gte: new Date(now.setHours(0, 0, 0, 0)) };
      case 'yesterday':
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        return {
          gte: new Date(yesterday.setHours(0, 0, 0, 0)),
          lt: new Date(now.setHours(0, 0, 0, 0)),
        };
      case '7d':
        return { gte: new Date(now.setDate(now.getDate() - 7)) };
      case 'this_month':
        return { gte: new Date(now.getFullYear(), now.getMonth(), 1) };
      case 'last_month':
        return {
          gte: new Date(now.getFullYear(), now.getMonth() - 1, 1),
          lt: new Date(now.getFullYear(), now.getMonth(), 1),
        };
      case 'this_year':
        return { gte: new Date(now.getFullYear(), 0, 1) };
      case 'last_year':
        return {
          gte: new Date(now.getFullYear() - 1, 0, 1),
          lt: new Date(now.getFullYear(), 0, 1),
        };
      case '30d':
        return { gte: new Date(now.setDate(now.getDate() - 30)) };
      case 'all':
      default:
        return undefined;
    }
  }

  async getRevenueBreakdown(
    businessId: string,
    productId?: string,
    productType?: string,
  ) {
    try {
      const where: any = { businessId };
      if (
        productId &&
        productId !== 'all' &&
        productId !== 'undefined' &&
        productId !== ''
      ) {
        where.whopProductId = productId;
      }
      if (
        productType &&
        productType !== 'all' &&
        productType !== 'undefined' &&
        productType !== ''
      ) {
        if (productType === 'subscription') {
          where.billingReason = { contains: 'subscription' };
        } else if (productType === 'one_time') {
          where.OR = [
            { billingReason: { not: { contains: 'subscription' } } },
            { billingReason: null },
          ];
        }
      }

      // Fetch all payments (succeeded or refunded) to do chronological calculations
      const payments = await this.prisma.payment.findMany({
        where,
        orderBy: { createdAt: 'asc' },
        include: { refunds: true },
      });

      // Get the list of last 3-4 months to show
      // For instance, let's find the current month and the past 2 months
      const now = new Date();
      const months: Date[] = [];
      for (let i = 2; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push(d);
      }

      // Helper to format year-month key e.g. "2026-05"
      const getMonthKey = (date: Date) => {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      };

      const monthKeys = months.map((m) => getMonthKey(m));

      // We'll calculate New, Expansion, Churned, Net New MRR for each month.
      // customerMonthRevenueMap: customerEmail -> { [monthKey]: revenue }
      const customerMonthRev = new Map<string, { [key: string]: number }>();

      payments.forEach((p: any) => {
        if (!p.createdAt) return;
        const pDate = new Date(p.createdAt);
        const mKey = getMonthKey(pDate);
        const email = p.customerEmail || 'unknown';
        // Always use usdTotal for cross-currency aggregation (already normalized to USD cents).
        // Only fall back to amount if currency is USD (divisor=100 matches).
        // Invariant I-3: usdTotal is always stored in USD cents (divisor=100).
        const amount = p.usdTotal
          ? Number(p.usdTotal)
          : (p.currency?.toUpperCase() === 'USD' ? Number(p.amount) : 0);

        // Subtract refunded amount using usdTotal (USD cents) for currency-consistency.
        // r.usdTotal is BigInt USD cents (I-3). Fallback to r.amount only if refund is USD-native.
        // This prevents cross-currency drift (e.g. JPY refund r.amount ≠ USD cents).
        const refunded = (p.refunds || [])
          .filter((r: any) => r.status === 'succeeded')
          .reduce((sum: number, r: any) => {
            if (r.usdTotal != null) return sum + Number(r.usdTotal);
            if (r.currency?.toUpperCase() === 'USD') return sum + Number(r.amount);
            return sum; // Non-USD refund without usdTotal: skip to avoid currency mismatch
          }, 0);
        const netAmount = Math.max(0, amount - refunded);

        if (!customerMonthRev.has(email)) {
          customerMonthRev.set(email, {});
        }
        const userRev = customerMonthRev.get(email)!;
        userRev[mKey] = (userRev[mKey] || 0) + netAmount;
      });

      // Now compute metrics month by month
      const monthlyMetrics = monthKeys.map((mKey, idx) => {
        let newMrr = 0;
        let expansionMrr = 0;
        let churnedMrr = 0;

        const prevMonthKey = idx > 0 ? monthKeys[idx - 1] : null;

        // Iterate all customers
        for (const [, revs] of customerMonthRev.entries()) {
          const currentRev = revs[mKey] || 0;
          const prevRev = prevMonthKey ? revs[prevMonthKey] || 0 : 0;

          if (currentRev > 0) {
            if (prevRev === 0) {
              // Paid this month but not last month -> New MRR
              newMrr += currentRev;
            } else if (currentRev > prevRev) {
              // Paid more this month than last month -> Expansion MRR
              expansionMrr += currentRev - prevRev;
            }
          } else if (prevRev > 0) {
            // Paid last month but not this month -> Churned MRR
            churnedMrr += prevRev;
          }
        }

        const netNewMrr = newMrr + expansionMrr - churnedMrr;

        return {
          monthKey: mKey,
          newMrr,
          expansionMrr,
          churnedMrr,
          netNewMrr,
        };
      });

      // Let's extract values for current month (latest month)
      const currentMetrics = monthlyMetrics[monthlyMetrics.length - 1] || {
        newMrr: 0,
        expansionMrr: 0,
        churnedMrr: 0,
        netNewMrr: 0,
      };

      const prevMetrics = monthlyMetrics[monthlyMetrics.length - 2] || {
        newMrr: 0,
        expansionMrr: 0,
        churnedMrr: 0,
        netNewMrr: 0,
      };

      // Calculate percentage changes
      const getChange = (curr: number, prev: number) => {
        if (prev === 0) return curr > 0 ? 100 : 0;
        return ((curr - prev) / prev) * 100;
      };

      // Let's compute Projected ARR
      let totalCurrentMrr = 0;
      for (const [, revs] of customerMonthRev.entries()) {
        totalCurrentMrr += revs[monthKeys[monthKeys.length - 1]] || 0;
      }
      const projectedARR = totalCurrentMrr * 12;

      // Projected ARR change vs last month
      let totalPrevMrr = 0;
      if (monthKeys.length > 1) {
        for (const [, revs] of customerMonthRev.entries()) {
          totalPrevMrr += revs[monthKeys[monthKeys.length - 2]] || 0;
        }
      }
      const prevProjectedARR = totalPrevMrr * 12;
      const arrChange = getChange(projectedARR, prevProjectedARR);

      const monthNames = months.map((m) => {
        return m.getMonth() + 1; // 1-indexed month
      });

      // Prepare histories for line charts (last 3 months)
      const newMrrHistory = monthlyMetrics.map((m) =>
        Number((m.newMrr / 100).toFixed(2)),
      );
      const expansionMrrHistory = monthlyMetrics.map((m) =>
        Number((m.expansionMrr / 100).toFixed(2)),
      );
      const churnedMrrHistory = monthlyMetrics.map((m) =>
        Number((m.churnedMrr / 100).toFixed(2)),
      );
      const netNewMrrHistory = monthlyMetrics.map((m) =>
        Number((m.netNewMrr / 100).toFixed(2)),
      );

      return {
        projectedARR: {
          value: Number((projectedARR / 100).toFixed(2)),
          change: Number(arrChange.toFixed(2)),
        },
        mrrChart: {
          labels: monthNames, // [3, 4, 5]
          datasets: {
            newMrr: newMrrHistory,
            expansionMrr: expansionMrrHistory,
          },
        },
        cards: {
          newMrr: {
            value: Number((currentMetrics.newMrr / 100).toFixed(2)),
            change: Number(
              getChange(currentMetrics.newMrr, prevMetrics.newMrr).toFixed(2),
            ),
            history: newMrrHistory,
          },
          expansionMrr: {
            value: Number((currentMetrics.expansionMrr / 100).toFixed(2)),
            change: Number(
              getChange(
                currentMetrics.expansionMrr,
                prevMetrics.expansionMrr,
              ).toFixed(2),
            ),
            history: expansionMrrHistory,
          },
          churnedMrr: {
            value: Number((currentMetrics.churnedMrr / 100).toFixed(2)),
            change: Number(
              getChange(
                currentMetrics.churnedMrr,
                prevMetrics.churnedMrr,
              ).toFixed(2),
            ),
            history: churnedMrrHistory,
          },
          netNewMrr: {
            value: Number((currentMetrics.netNewMrr / 100).toFixed(2)),
            change: Number(
              getChange(
                currentMetrics.netNewMrr,
                prevMetrics.netNewMrr,
              ).toFixed(2),
            ),
            history: netNewMrrHistory,
          },
        },
      };
    } catch (error) {
      this.logger.error(
        `[PaymentAnalyticsService] Error getting revenue breakdown:`,
        error,
      );
      return {
        projectedARR: { value: 0, change: 0 },
        mrrChart: { labels: [], datasets: { newMrr: [], expansionMrr: [] } },
        cards: {
          newMrr: { value: 0, change: 0, history: [] },
          expansionMrr: { value: 0, change: 0, history: [] },
          churnedMrr: { value: 0, change: 0, history: [] },
          netNewMrr: { value: 0, change: 0, history: [] },
        },
      };
    }
  }
}
