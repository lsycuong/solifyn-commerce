import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../prisma.service';

@Injectable()
export class SuccessRateAnalyticsService {
  private readonly logger = new Logger(SuccessRateAnalyticsService.name);

  constructor(private prisma: PrismaService) {}

  private getTimeframeWhere(id: string, start?: string, end?: string) {
    const now = new Date();
    if (id === 'custom' && (start || end)) {
      const range: any = {};
      if (start) range.gte = new Date(start);
      if (end) {
        const e = new Date(end);
        e.setHours(23, 59, 59, 999);
        range.lte = e;
      }
      return range;
    }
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
      case 'thisWeek':
        return { gte: new Date(now.setDate(now.getDate() - 7)) };
      case 'this_month':
      case 'thisMonth':
        return { gte: new Date(now.getFullYear(), now.getMonth(), 1) };
      case 'last_month':
      case 'lastMonth':
        return {
          gte: new Date(now.getFullYear(), now.getMonth() - 1, 1),
          lt: new Date(now.getFullYear(), now.getMonth(), 1),
        };
      case 'this_year':
      case 'thisYear':
        return { gte: new Date(now.getFullYear(), 0, 1) };
      case 'last_year':
      case 'lastYear':
        return {
          gte: new Date(now.getFullYear() - 1, 0, 1),
          lt: new Date(now.getFullYear(), 0, 1),
        };
      case '30d':
        return { gte: new Date(now.setDate(now.getDate() - 30)) };
      case 'all':
      case 'allTime':
      default:
        return undefined;
    }
  }

  async getSuccessRate(
    businessId: string,
    productId?: string,
    productType?: string,
    timeframe?: string,
    start?: string,
    end?: string,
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
      if (timeframe) {
        const dateRange = this.getTimeframeWhere(timeframe, start, end);
        if (dateRange) {
          where.createdAt = dateRange;
        }
      }

      const payments = await this.prisma.payment.findMany({
        where,
        include: { refunds: true },
      });

      const total = payments.length;
      const success = payments.filter(
        (p: any) => p.status === 'succeeded' || p.status === 'refunded',
      ).length;
      const failed = payments.filter((p: any) => p.status === 'failed').length;
      const pending = payments.filter(
        (p: any) => p.status === 'pending',
      ).length;

      const failedNetwork = payments.filter(
        (p: any) =>
          p.status === 'failed' &&
          p.failureMessage?.toLowerCase().includes('network'),
      ).length;
      const failedCustomer = failed - failedNetwork;
      const notInitiated = pending;

      const failureReasonMap = new Map<string, number>();
      payments.forEach((p: any) => {
        if (p.status === 'failed') {
          const reason = p.failureMessage || 'Unknown Error';
          failureReasonMap.set(reason, (failureReasonMap.get(reason) || 0) + 1);
        }
      });

      const refunds = await this.prisma.refund.findMany({
        where: { businessId },
      });

      const succeededRefunds = refunds.filter(
        (r: any) => r.status === 'succeeded',
      ).length;
      const failedRefunds = refunds.filter(
        (r: any) => r.status === 'failed',
      ).length;

      const paymentSuccessRate =
        success + failed > 0 ? (success / (success + failed)) * 100 : 100.0;
      const refundSuccessRate =
        succeededRefunds + failedRefunds > 0
          ? (succeededRefunds / (succeededRefunds + failedRefunds)) * 100
          : 100.0;

      const failureReasons = Array.from(failureReasonMap.entries())
        .map(([reason, count]) => ({
          reason,
          count,
          percentage: failed > 0 ? Math.round((count / failed) * 100) : 0,
        }))
        .sort((a, b) => b.count - a.count);

      const getTrendIntervals = (tf: string) => {
        const now = new Date();
        const intervals: { start: Date; end: Date; label: string }[] = [];

        if (tf === 'today') {
          const startOfDay = new Date(now.setHours(0, 0, 0, 0));
          for (let i = 0; i < 24; i++) {
            const start = new Date(startOfDay);
            start.setHours(i);
            const end = new Date(startOfDay);
            end.setHours(i + 1);
            intervals.push({
              start,
              end,
              label: `${String(i).padStart(2, '0')}:00`,
            });
          }
        } else if (tf === 'yesterday') {
          const yesterday = new Date(now);
          yesterday.setDate(yesterday.getDate() - 1);
          yesterday.setHours(0, 0, 0, 0);
          for (let i = 0; i < 24; i++) {
            const start = new Date(yesterday);
            start.setHours(i);
            const end = new Date(yesterday);
            end.setHours(i + 1);
            intervals.push({
              start,
              end,
              label: `${String(i).padStart(2, '0')}:00`,
            });
          }
        } else if (tf === '7d' || tf === 'thisWeek') {
          for (let i = 6; i >= 0; i--) {
            const start = new Date(now);
            start.setDate(start.getDate() - i);
            start.setHours(0, 0, 0, 0);
            const end = new Date(start);
            end.setDate(end.getDate() + 1);
            const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            intervals.push({ start, end, label: names[start.getDay()] });
          }
        } else if (tf === '30d') {
          for (let i = 29; i >= 0; i--) {
            const start = new Date(now);
            start.setDate(start.getDate() - i);
            start.setHours(0, 0, 0, 0);
            const end = new Date(start);
            end.setDate(end.getDate() + 1);
            intervals.push({
              start,
              end,
              label: `${start.getDate()}/${start.getMonth() + 1}`,
            });
          }
        } else if (tf === 'this_month' || tf === 'thisMonth') {
          const daysInMonth = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            0,
          ).getDate();
          for (let i = 1; i <= daysInMonth; i++) {
            const start = new Date(now.getFullYear(), now.getMonth(), i);
            const end = new Date(now.getFullYear(), now.getMonth(), i + 1);
            intervals.push({ start, end, label: `${i}` });
          }
        } else if (tf === 'last_month' || tf === 'lastMonth') {
          const daysInMonth = new Date(
            now.getFullYear(),
            now.getMonth(),
            0,
          ).getDate();
          for (let i = 1; i <= daysInMonth; i++) {
            const start = new Date(now.getFullYear(), now.getMonth() - 1, i);
            const end = new Date(now.getFullYear(), now.getMonth() - 1, i + 1);
            intervals.push({ start, end, label: `${i}` });
          }
        } else if (tf === 'this_year' || tf === 'thisYear') {
          for (let i = 0; i < 12; i++) {
            const start = new Date(now.getFullYear(), i, 1);
            const end = new Date(now.getFullYear(), i + 1, 1);
            const names = [
              'Jan',
              'Feb',
              'Mar',
              'Apr',
              'May',
              'Jun',
              'Jul',
              'Aug',
              'Sep',
              'Oct',
              'Nov',
              'Dec',
            ];
            intervals.push({ start, end, label: names[i] });
          }
        } else if (tf === 'last_year' || tf === 'lastYear') {
          for (let i = 0; i < 12; i++) {
            const start = new Date(now.getFullYear() - 1, i, 1);
            const end = new Date(now.getFullYear() - 1, i + 1, 1);
            const names = [
              'Jan',
              'Feb',
              'Mar',
              'Apr',
              'May',
              'Jun',
              'Jul',
              'Aug',
              'Sep',
              'Oct',
              'Nov',
              'Dec',
            ];
            intervals.push({ start, end, label: names[i] });
          }
        } else {
          // 'all', 'allTime', or default: show last 12 months
          for (let i = 11; i >= 0; i--) {
            const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
            const names = [
              'Jan',
              'Feb',
              'Mar',
              'Apr',
              'May',
              'Jun',
              'Jul',
              'Aug',
              'Sep',
              'Oct',
              'Nov',
              'Dec',
            ];
            intervals.push({ start, end, label: names[start.getMonth()] });
          }
        }
        return intervals;
      };

      const intervals = getTrendIntervals(timeframe || '30d');
      const trendLabels = intervals.map((i) => i.label);

      const trendData = intervals.map((interval) => {
        const intervalPayments = payments.filter((p: any) => {
          if (!p.createdAt) return false;
          const d = new Date(p.createdAt);
          return d >= interval.start && d < interval.end;
        });
        const mSuccess = intervalPayments.filter(
          (p: any) => p.status === 'succeeded' || p.status === 'refunded',
        ).length;
        const mFailed = intervalPayments.filter(
          (p: any) => p.status === 'failed',
        ).length;
        return mSuccess + mFailed > 0
          ? (mSuccess / (mSuccess + mFailed)) * 100
          : 100.0;
      });

      // Reliability = how often the payment infrastructure succeeds (excludes customer-caused failures)
      const paymentReliabilityRate =
        success + failedNetwork > 0
          ? (success / (success + failedNetwork)) * 100
          : 100.0;
      const refundReliabilityRate =
        succeededRefunds + failedRefunds > 0
          ? (succeededRefunds / (succeededRefunds + failedRefunds)) * 100
          : 100.0;

      if (total === 0) {
        return {
          paymentSuccessRate: 100.0,
          refundSuccessRate: 100.0,
          paymentReliabilityRate: 100.0,
          refundReliabilityRate: 100.0,
          failureReasons: [],
          paymentsBreakdown: {
            total: 0,
            success: 0,
            failedNetwork: 0,
            failedCustomer: 0,
            notInitiated: 0,
          },
          successRateTrend: {
            labels: trendLabels,
            data: trendLabels.map(() => 100.0),
          },
        };
      }

      return {
        paymentSuccessRate,
        refundSuccessRate,
        paymentReliabilityRate,
        refundReliabilityRate,
        failureReasons: failureReasons.length > 0 ? failureReasons : [],
        paymentsBreakdown: {
          total,
          success,
          failedNetwork,
          failedCustomer,
          notInitiated,
        },
        successRateTrend: {
          labels: trendLabels,
          data: trendData,
        },
      };
    } catch (error) {
      this.logger.error(
        `[PaymentAnalyticsService] Error getting success rate:`,
        error,
      );
      return {
        paymentSuccessRate: 100.0,
        refundSuccessRate: 100.0,
        paymentReliabilityRate: 100.0,
        refundReliabilityRate: 100.0,
        failureReasons: [],
        paymentsBreakdown: {
          total: 0,
          success: 0,
          failedNetwork: 0,
          failedCustomer: 0,
          notInitiated: 0,
        },
        successRateTrend: { labels: [], data: [] },
      };
    }
  }
}
