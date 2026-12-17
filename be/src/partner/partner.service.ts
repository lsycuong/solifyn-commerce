import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { WhopService } from '../whop/whop.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class PartnerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly whopService: WhopService,
  ) {}

  private async generateUniquePartnerCode(title: string): Promise<string> {
    let code = title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .substring(0, 15);
    if (code.length < 3) {
      code = 'partner' + Math.floor(Math.random() * 1000);
    }
    let uniqueCode = code;
    let counter = 1;
    while (
      (await this.prisma.business.findUnique({
        where: { partnerCode: uniqueCode },
      })) ||
      (await this.prisma.business.findUnique({
        where: { id: uniqueCode },
      }))
    ) {
      uniqueCode = `${code}${counter}`;
      counter++;
    }
    return uniqueCode;
  }

  async getPartnerStats(businessId: string) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });
    if (!business) {
      throw new NotFoundException('Business not found');
    }

    let partnerCode = business.partnerCode;
    if (!partnerCode) {
      partnerCode = await this.generateUniquePartnerCode(business.title);
      await this.prisma.business.update({
        where: { id: businessId },
        data: { partnerCode },
      });
    }

    // Passive availability check and release
    await this.prisma.commissionLedger.updateMany({
      where: {
        partnerBusinessId: businessId,
        status: 'PENDING',
        availableAt: { lte: new Date() },
      },
      data: {
        status: 'AVAILABLE',
      },
    });

    // Optimize: Aggregate stats using database-level groupBy
    const commissionGroups = await this.prisma.commissionLedger.groupBy({
      by: ['status'],
      where: { partnerBusinessId: businessId },
      _sum: {
        commissionAmount: true,
      },
    });

    let pending = new Prisma.Decimal(0);
    let available = new Prisma.Decimal(0);
    let transferred = new Prisma.Decimal(0);

    commissionGroups.forEach((g) => {
      const sum = g._sum.commissionAmount || 0n;
      if (g.status === 'PENDING') {
        pending = new Prisma.Decimal(sum.toString());
      } else if (g.status === 'AVAILABLE') {
        available = new Prisma.Decimal(sum.toString());
      } else if (g.status === 'TRANSFERRED') {
        transferred = new Prisma.Decimal(sum.toString());
      }
    });

    const totalEarned = pending.plus(available).plus(transferred);

    // Optimize: Fetch only commissions from the last 30 days for chart data
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const recentCommissions = await this.prisma.commissionLedger.findMany({
      where: {
        partnerBusinessId: businessId,
        status: { not: 'CANCELLED' },
        createdAt: { gte: thirtyDaysAgo },
      },
      select: {
        createdAt: true,
        commissionAmount: true,
      },
    });

    const history30Days: { [date: string]: Prisma.Decimal } = {};
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      history30Days[dateStr] = new Prisma.Decimal(0);
    }

    recentCommissions.forEach((c) => {
      const dateStr = c.createdAt.toISOString().split('T')[0];
      if (history30Days[dateStr] !== undefined) {
        history30Days[dateStr] = history30Days[dateStr].plus(c.commissionAmount.toString());
      }
    });

    const chartData = Object.keys(history30Days).map((date) => ({
      date,
      amount: history30Days[date].toNumber(),
    }));

    return {
      partnerCode,
      pending: pending.toNumber(),
      available: available.toNumber(),
      transferred: transferred.toNumber(),
      totalEarned: totalEarned.toNumber(),
      partnerClicksCount: business.partnerClicksCount || 0,
      partnerSignupsCount: business.partnerSignupsCount || 0,
      chartData,
    };
  }

  async getReferredBusinesses(businessId: string) {
    // Optimize: Pre-aggregate commission totals per referred business directly in database
    const commissionSums = await this.prisma.commissionLedger.groupBy({
      by: ['businessId'],
      where: {
        partnerBusinessId: businessId,
        status: { not: 'CANCELLED' },
      },
      _sum: {
        commissionAmount: true,
      },
    });

    const sumMap = new Map<string, number>();
    commissionSums.forEach((item) => {
      sumMap.set(item.businessId, item._sum.commissionAmount ? Number(item._sum.commissionAmount) : 0);
    });

    const businesses = await this.prisma.business.findMany({
      where: { referredByBusinessId: businessId },
      select: {
        id: true,
        title: true,
        createdAt: true,
      },
    });

    return businesses.map((b) => {
      return {
        id: b.id,
        title: b.title,
        createdAt: b.createdAt,
        totalEarned: sumMap.get(b.id) || 0,
      };
    });
  }

  async getPartnerCommissions(businessId: string) {
    return this.prisma.commissionLedger.findMany({
      where: { partnerBusinessId: businessId },
      include: {
        business: {
          select: {
            title: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
