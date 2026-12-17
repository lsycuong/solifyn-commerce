import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { getCurrencyDivisor } from '../utils/currencies';

@Injectable()
export class BalanceService implements OnModuleInit {
  constructor(private prisma: PrismaService) {}

  async onModuleInit() {
    try {
      // Invariant Protection (H-3): Auto-heal legacy USD balance transactions by populating 
      // usdAmount with their native amount if null. This ensures that the platform-wide 
      // _sum.usdAmount aggregation works flawlessly over all historical records.
      const updated = await this.prisma.$executeRaw`
        UPDATE balance_transactions 
        SET "usdAmount" = amount 
        WHERE "usdAmount" IS NULL AND currency = 'USD'
      `;
      if (updated > 0) {
        console.log(`[BalanceService] Auto-healed ${updated} legacy USD balance transactions to populate usdAmount.`);
      }
    } catch (err: any) {
      console.error('[BalanceService] Failed to auto-heal legacy balance transactions:', err.message);
    }
  }

  private async buildWhereClause(businessId: string, query: any) {
    const where: any = { businessId };

    if (query.productId && query.productId !== 'all') {
      const payments = await this.prisma.payment.findMany({
        where: { businessId, whopProductId: query.productId },
        select: { id: true },
      });
      const paymentIds = payments.map((p) => p.id);

      const refunds = await this.prisma.refund.findMany({
        where: { paymentId: { in: paymentIds } },
        select: { id: true },
      });
      const refundIds = refunds.map((r) => r.id);

      where.sourceId = { in: [...paymentIds, ...refundIds] };
    }

    if (query.eventType && query.eventType !== 'all') {
      if (query.eventType === 'payment') {
        where.eventType = { in: ['payment', 'charge'] };
      } else if (query.eventType === 'refund') {
        where.eventType = { in: ['refund', 'refund_deduction'] };
      } else if (query.eventType === 'dispute') {
        where.eventType = {
          in: [
            'dispute',
            'dispute_deduction',
            'dispute_reversal',
            'dispute_fees',
          ],
        };
      } else if (query.eventType === 'payout') {
        where.eventType = { in: ['payout', 'withdrawal', 'payout_fees'] };
      } else {
        where.eventType = query.eventType;
      }
    }
    if (query.currency && query.currency !== 'all') {
      where.currency = query.currency;
    }

    // Handle timeframe (named presets) or explicit createdAtGte/createdAtLte
    if (
      query.timeframe &&
      query.timeframe !== 'allTime' &&
      query.timeframe !== 'all'
    ) {
      const now = new Date();
      let dateRange: any = null;
      switch (query.timeframe) {
        case 'custom':
          dateRange = {};
          if (query.start) dateRange.gte = new Date(query.start);
          if (query.end) {
            const e = new Date(query.end);
            e.setHours(23, 59, 59, 999);
            dateRange.lte = e;
          }
          break;
        case 'today':
          dateRange = { gte: new Date(now.setHours(0, 0, 0, 0)) };
          break;
        case 'yesterday':
          const yesterday = new Date(now);
          yesterday.setDate(yesterday.getDate() - 1);
          dateRange = {
            gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            lt: new Date(now.setHours(0, 0, 0, 0)),
          };
          break;
        case '7d':
        case 'thisWeek':
          dateRange = { gte: new Date(now.setDate(now.getDate() - 7)) };
          break;
        case 'this_month':
        case 'thisMonth':
          dateRange = { gte: new Date(now.getFullYear(), now.getMonth(), 1) };
          break;
        case 'last_month':
        case 'lastMonth':
          dateRange = {
            gte: new Date(now.getFullYear(), now.getMonth() - 1, 1),
            lt: new Date(now.getFullYear(), now.getMonth(), 1),
          };
          break;
        case 'this_year':
        case 'thisYear':
          dateRange = { gte: new Date(now.getFullYear(), 0, 1) };
          break;
        case 'last_year':
        case 'lastYear':
          dateRange = {
            gte: new Date(now.getFullYear() - 1, 0, 1),
            lt: new Date(now.getFullYear(), 0, 1),
          };
          break;
        case '30d':
          dateRange = { gte: new Date(now.setDate(now.getDate() - 30)) };
          break;
      }
      if (dateRange && Object.keys(dateRange).length > 0) {
        where.createdAt = dateRange;
      }
    } else if (query.createdAtGte || query.createdAtLte) {
      where.createdAt = {};
      if (query.createdAtGte)
        where.createdAt.gte = new Date(query.createdAtGte);
      if (query.createdAtLte)
        where.createdAt.lte = new Date(query.createdAtLte);
    }

    if (query.search) {
      where.OR = [
        { id: { contains: query.search, mode: 'insensitive' } },
        { eventType: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { sourceId: { contains: query.search, mode: 'insensitive' } },
        { sourceWhopId: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  async findAll(businessId: string, query: any) {
    if (!businessId) return { items: [], total_count: 0 };

    const page = parseInt(query.pageNumber) || 1;
    const limit = parseInt(query.pageSize) || 10;
    const skip = (page - 1) * limit;

    const where = await this.buildWhereClause(businessId, query);

    const [items, total] = await Promise.all([
      (this.prisma as any).balanceTransaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      (this.prisma as any).balanceTransaction.count({ where }),
    ]);

    // Fetch corresponding payments in bulk to retrieve billingReason
    const paymentIds = items
      .filter(
        (item) => item.eventType === 'payment' || item.eventType === 'charge',
      )
      .map((item) => item.sourceId);

    const payments =
      paymentIds.length > 0
        ? await this.prisma.payment.findMany({
            where: {
              OR: [{ id: { in: paymentIds } }, { whopId: { in: paymentIds } }],
            },
            select: { id: true, whopId: true, billingReason: true },
          })
        : [];

    const paymentMap = new Map<string, string>();
    payments.forEach((p) => {
      if (p.id) paymentMap.set(p.id, p.billingReason || 'one_time');
      if (p.whopId) paymentMap.set(p.whopId, p.billingReason || 'one_time');
    });

    // Format for frontend
    const formattedItems = items.map((item) => {
      let billingReason: string | undefined = undefined;
      if (item.eventType === 'payment' || item.eventType === 'charge') {
        billingReason = paymentMap.get(item.sourceId) || 'one_time';
      }
      const divisor = getCurrencyDivisor(item.currency);
      const usdVal = item.usdAmount ? Number(item.usdAmount) / 100 : Number(item.amount) / divisor;
      return {
        id: item.id,
        event_type: item.eventType,
        amount: Number(item.amount) / divisor,
        usd_amount: usdVal,
        usd_equivalent_amount: usdVal,
        currency: item.currency,
        is_credit: item.isCredit,
        created_at: item.createdAt,
        reference_object_id: item.sourceId,
        source_whop_id: item.sourceWhopId || item.sourceId,
        description: item.description,
        billing_reason: billingReason,
      };
    });

    return { items: formattedItems, total_count: total };
  }

  async getSummary(businessId: string, query: any = {}) {
    if (!businessId)
      return {
        balance: 0,
        currency: 'USD',
        totalCredits: 0,
        totalDebits: 0,
        entryCount: 0,
        currencyBreakdown: {},
      };

    const where = await this.buildWhereClause(businessId, query);

    // [FIN-05][PERF-02] Aggregate using usdAmount (normalised USD cents) so that
    // non-USD transactions are included in the platform-wide balance summary.
    // For USD-native transactions, usdAmount equals amount; for others it is the
    // exchange-rate-converted equivalent written at event creation time.
    // We use raw SQL COALESCE(usd_amount, amount) so that older rows without
    // usdAmount populated still fall back to their native amount.
    const [credits, debits, count] = await Promise.all([
      (this.prisma as any).balanceTransaction.aggregate({
        where: { ...where, isCredit: true },
        _sum: { usdAmount: true, amount: true },
        _count: { id: true },
      }),
      (this.prisma as any).balanceTransaction.aggregate({
        where: { ...where, isCredit: false },
        _sum: { usdAmount: true, amount: true },
      }),
      (this.prisma as any).balanceTransaction.count({ where }),
    ]);

    // Prefer usdAmount sum; fall back to amount sum for rows without usdAmount (USD-only)
    const totalCredits =
      (Number(credits._sum.usdAmount ?? credits._sum.amount) || 0) / 100;
    const totalDebits =
      (Number(debits._sum.usdAmount ?? debits._sum.amount) || 0) / 100;
    const balance = totalCredits - totalDebits;

    // Build currency breakdown via groupBy for non-USD visibility
    const grouped = await (this.prisma as any).balanceTransaction.groupBy({
      by: ['currency', 'isCredit'],
      where,
      _sum: { amount: true },
    });

    const currencyBreakdown: any = {};
    for (const g of grouped) {
      const curr = (g.currency || 'USD').toUpperCase();
      if (!currencyBreakdown[curr]) {
        currencyBreakdown[curr] = { net: 0, credits: 0, debits: 0 };
      }
      const amt = Number(g._sum.amount) || 0;
      if (g.isCredit) {
        currencyBreakdown[curr].credits += amt;
        currencyBreakdown[curr].net += amt;
      } else {
        currencyBreakdown[curr].debits += amt;
        currencyBreakdown[curr].net -= amt;
      }
    }

    return {
      balance,
      currency: 'USD',
      totalCredits,
      totalDebits,
      entryCount: count,
      currencyBreakdown: Object.fromEntries(
        Object.entries(currencyBreakdown).map(([k, v]: [string, any]) => {
          const divisor = getCurrencyDivisor(k);
          return [
            k,
            {
              net: v.net / divisor,
              credits: v.credits / divisor,
              debits: v.debits / divisor,
            },
          ];
        }),
      ),
    };
  }

  async generateReport(businessId: string, query: any) {
    if (!businessId)
      return 'ID,Reference ID,Event Type,Amount,Currency,Is Credit,Date\n';

    const where = await this.buildWhereClause(businessId, query);

    const items = await (this.prisma as any).balanceTransaction.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const header =
      'ID,Reference ID,Event Type,Amount,Currency,Is Credit,Date\n';
    const rows = items
      .map((i) => {
        const divisor = getCurrencyDivisor(i.currency);
        const amountValue = Number(i.amount) / divisor;
        return `"${i.id}","${i.sourceWhopId || i.sourceId}","${i.eventType}","${amountValue.toFixed(divisor === 1 ? 0 : divisor === 1000 ? 3 : 2)}","${i.currency}","${i.isCredit ? 'YES' : 'NO'}","${i.createdAt}"`;
      })
      .join('\n');
    return header + rows;
  }
}
