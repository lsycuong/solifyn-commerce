import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../prisma.service';

@Injectable()
export class CustomerAnalyticsService {
  private readonly logger = new Logger(CustomerAnalyticsService.name);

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

  async getCustomersSummary(
    businessId: string,
    productId?: string,
    timeframe?: string,
    productType?: string,
    start?: string,
    end?: string,
  ) {
    try {
      const where: any = { businessId };
      if (productId && productId !== 'undefined' && productId !== '') {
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

      const payments = await (this.prisma as any).payment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });

      if (payments.length === 0) {
        return {
          arpu: 0,
          activeCustomers: 0,
          split: { newPercentage: 0, existingPercentage: 0 },
          topCustomers: [],
          customers: [],
        };
      }

      const customerMap = new Map<
        string,
        {
          name: string;
          email: string;
          total: number;
          count: number;
          whop_user_id?: string;
        }
      >();
      const countryMap = new Map<string, number>();
      let totalRevenue = 0;

      payments.forEach((p: any) => {
        const email = p.customerEmail || 'unknown';
        // Always use usdTotal for cross-currency aggregation (already normalized to USD cents)
        // Only fall back to amount if currency is USD (divisor=100 matches)
        const amount = p.usdTotal 
          ? Number(p.usdTotal)
          : (p.currency?.toUpperCase() === 'USD' ? Number(p.amount) : 0);
        totalRevenue += amount;

        // Customer aggregation
        if (customerMap.has(email)) {
          const existing = customerMap.get(email)!;
          existing.total += amount;
          existing.count += 1;
          if (!existing.whop_user_id && p.customerWhopId) {
            existing.whop_user_id = p.customerWhopId;
          }
        } else {
          customerMap.set(email, {
            name: p.customerName || p.customerUsername || 'Unknown',
            email: email,
            total: amount,
            count: 1,
            whop_user_id: p.customerWhopId,
          });
        }

        // Country aggregation from billingAddress
        const billingAddress = p.billingAddress;
        if (billingAddress && billingAddress.country) {
          const countryCode = billingAddress.country;
          countryMap.set(
            countryCode,
            (countryMap.get(countryCode) || 0) + amount,
          );
        }
      });

      const customersList = Array.from(customerMap.values()).map((c) => ({
        customer_id: c.email,
        name: c.name,
        email: c.email,
        total: Number((c.total / 100).toFixed(2)),
        whop_user_id: c.whop_user_id,
        count: c.count,
      }));

      const topCountries = Array.from(countryMap.entries())
        .map(([code, total]) => ({
          code,
          total: Number((total / 100).toFixed(2)),
        }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5);

      const activeCustomers = customersList.length;
      const arpu =
        activeCustomers > 0
          ? Number((totalRevenue / activeCustomers / 100).toFixed(2))
          : 0;

      // Simple new vs existing split based on frequency in this dataset
      const newCount = customersList.filter(
        (c) => customerMap.get(c.email)!.count === 1,
      ).length;
      const existingCount = activeCustomers - newCount;

      return {
        arpu,
        activeCustomers,
        split: {
          newPercentage:
            activeCustomers > 0
              ? Math.round((newCount / activeCustomers) * 100)
              : 0,
          existingPercentage:
            activeCustomers > 0
              ? Math.round((existingCount / activeCustomers) * 100)
              : 0,
        },
        topCustomers: [...customersList]
          .sort((a, b) => b.total - a.total)
          .slice(0, 5),
        topCountries,
        customers: customersList,
      };
    } catch (error) {
      this.logger.error(
        `[PaymentAnalyticsService] Error getting customers summary:`,
        error,
      );
      return {
        arpu: 0,
        activeCustomers: 0,
        split: { newPercentage: 0, existingPercentage: 0 },
        topCustomers: [],
        customers: [],
      };
    }
  }
}
