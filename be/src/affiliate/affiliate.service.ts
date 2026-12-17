import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { WhopService } from '../whop/whop.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class AffiliateService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly whopService: WhopService,
  ) {}

  // --- MARKETPLACE ---

  async getMarketplace(currentBusinessId: string) {
    const promoterBiz = await this.prisma.business.findUnique({
      where: { id: currentBusinessId },
      select: { partnerCode: true },
    });
    const partnerCode = promoterBiz?.partnerCode || 'affiliate';

    // Find all active affiliate programs configured to show on marketplace
    const programs = await this.prisma.affiliateProgram.findMany({
      where: {
        isActive: true,
        showOnMarketplace: true,
        businessId: { not: currentBusinessId }, // don't show own business
      },
      include: {
        business: {
          select: {
            id: true,
            title: true,
            whopId: true,
            storePages: {
              select: {
                avatarUrl: true,
                storeName: true,
                subdomain: true,
              },
            },
          },
        },
        product: {
          select: {
            id: true,
            name: true,
            imageUrl: true,
            price: true,
          },
        },
        collection: {
          select: {
            id: true,
            name: true,
            imageUrl: true,
          },
        },
      },
    });

    // Check connections status for current user's business
    const connections = await this.prisma.affiliateConnection.findMany({
      where: { affiliateBusinessId: currentBusinessId },
    });

    const connectionMap = new Map<string, string>();
    connections.forEach((conn) => {
      connectionMap.set(conn.businessId, conn.status);
    });

    const result: any[] = [];
    for (const prog of programs) {
      // Calculate GMV for the target business in the last 30 days (mock metric using actual payments if available)
      const payments30Days = await this.prisma.payment.findMany({
        where: {
          businessId: prog.businessId,
          status: 'succeeded',
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
        select: { amount: true },
      });

      const gmv = payments30Days.reduce((sum, pay) => sum.plus((pay.amount ?? 0n).toString()), new Prisma.Decimal(0)).toNumber();
      
      const avatarUrl = prog.business.storePages[0]?.avatarUrl || null;
      const storeName = prog.business.storePages[0]?.storeName || prog.business.title;
      const subdomain = prog.business.storePages[0]?.subdomain || 'store';

      const ageInDays = Math.max(0, (Date.now() - new Date(prog.createdAt).getTime()) / (24 * 60 * 60 * 1000));
      const freshnessBoost = ageInDays < 7 ? (7 - ageInDays) * 20 : 0;
      const cappedCommission = Math.min(Number(prog.commissionRate), 50);
      const qualityScore = (gmv * 0.6) + (cappedCommission * 8) + freshnessBoost;

      if (prog.productId) {
        result.push({
          type: 'product',
          businessId: prog.businessId,
          storeName,
          avatarUrl: prog.product?.imageUrl || avatarUrl,
          productName: prog.product?.name,
          productId: prog.product?.id,
          price: prog.product ? Number(prog.product.price) : 0,
          commissionRate: Number(prog.commissionRate),
          calculationMode: prog.calculationMode,
          gmv,
          status: connectionMap.get(prog.businessId) || 'NOT_JOINED',
          subdomain,
          partnerCode,
          qualityScore,
        });
      } else if (prog.collectionId) {
        result.push({
          type: 'collection',
          businessId: prog.businessId,
          storeName,
          avatarUrl: prog.collection?.imageUrl || avatarUrl,
          collectionName: prog.collection?.name,
          collectionId: prog.collectionId,
          commissionRate: Number(prog.commissionRate),
          calculationMode: prog.calculationMode,
          gmv,
          status: connectionMap.get(prog.businessId) || 'NOT_JOINED',
          subdomain,
          partnerCode,
          qualityScore,
        });
      } else {
        result.push({
          type: 'store',
          businessId: prog.businessId,
          storeName,
          avatarUrl,
          commissionRate: Number(prog.commissionRate),
          calculationMode: prog.calculationMode,
          gmv,
          status: connectionMap.get(prog.businessId) || 'NOT_JOINED',
          subdomain,
          partnerCode,
          qualityScore,
        });
      }
    }

    // Sort by default qualityScore descending
    result.sort((a, b) => b.qualityScore - a.qualityScore);

    return result;
  }

  async joinProgram(currentBusinessId: string, targetBusinessId: string) {
    if (currentBusinessId === targetBusinessId) {
      throw new BadRequestException('Cannot join your own affiliate program');
    }

    const targetProgram = await this.prisma.affiliateProgram.findFirst({
      where: {
        businessId: targetBusinessId,
        isActive: true,
        showOnMarketplace: true,
      },
    });

    if (!targetProgram) {
      throw new BadRequestException('This store does not have any active public affiliate program');
    }

    // Check if connection already exists
    const existingConnection = await this.prisma.affiliateConnection.findUnique({
      where: {
        businessId_affiliateBusinessId: {
          businessId: targetBusinessId,
          affiliateBusinessId: currentBusinessId,
        },
      },
    });

    if (existingConnection) {
      throw new BadRequestException(`Connection already exists with status: ${existingConnection.status}`);
    }

    // Determine initial status based on program's approval mode
    const status = targetProgram.approvalMode === 'AUTO' ? 'ACTIVE' : 'PENDING_APPROVAL';

    // Ensure the current affiliate business has a partnerCode generated (re-use generatedPartnerCode helper)
    const currentBusiness = await this.prisma.business.findUnique({
      where: { id: currentBusinessId },
    });

    if (!currentBusiness?.partnerCode) {
      const generatedCode = await this.generateUniquePartnerCode(currentBusiness?.title || 'affiliate');
      await this.prisma.business.update({
        where: { id: currentBusinessId },
        data: { partnerCode: generatedCode },
      });
    }

    return this.prisma.affiliateConnection.create({
      data: {
        businessId: targetBusinessId,
        affiliateBusinessId: currentBusinessId,
        status,
      },
    });
  }

  // --- PROGRAM MANAGEMENT (OWNER) ---

  async getProgramSettings(businessId: string) {
    const programs = await this.prisma.affiliateProgram.findMany({
      where: { businessId },
      include: {
        product: { select: { id: true, name: true, price: true } },
        collection: { select: { id: true, name: true } },
      },
    });

    // Extract default/business-wide
    const defaultProgram = programs.find((p) => p.productId === null && p.collectionId === null) || {
      id: null,
      businessId,
      productId: null,
      collectionId: null,
      isActive: false,
      commissionRate: new Prisma.Decimal(30.0),
      calculationMode: 'BEFORE_FEES',
      showOnMarketplace: false,
      approvalMode: 'AUTO',
    };

    const overrides = programs.filter((p) => p.productId !== null || p.collectionId !== null);

    return {
      defaultProgram,
      overrides,
    };
  }

  async saveProgramSettings(
    businessId: string,
    data: {
      commissionRate: number;
      calculationMode: string;
      showOnMarketplace: boolean;
      approvalMode: string;
      isActive: boolean;
    },
  ) {
    const existing = await this.prisma.affiliateProgram.findFirst({
      where: {
        businessId,
        productId: null,
        collectionId: null,
      },
    });

    const payload = {
      commissionRate: new Prisma.Decimal(data.commissionRate),
      calculationMode: data.calculationMode,
      showOnMarketplace: data.showOnMarketplace,
      approvalMode: data.approvalMode,
      isActive: data.isActive,
    };

    if (existing) {
      return this.prisma.affiliateProgram.update({
        where: { id: existing.id },
        data: payload,
      });
    } else {
      return this.prisma.affiliateProgram.create({
        data: {
          businessId,
          ...payload,
        },
      });
    }
  }

  async saveOverride(
    businessId: string,
    data: {
      productId?: string;
      collectionId?: string;
      commissionRate: number;
      calculationMode: string;
      isActive: boolean;
      showOnMarketplace?: boolean;
      approvalMode?: string;
    },
  ) {
    if (!data.productId && !data.collectionId) {
      throw new BadRequestException('Either productId or collectionId is required for overrides');
    }

    let prodId: string | null = null;
    let collId: string | null = null;

    if (data.productId) {
      const product = await this.prisma.product.findFirst({
        where: {
          businessId,
          OR: [
            { id: data.productId },
            { whopId: data.productId },
          ],
        },
        select: { id: true },
      });
      if (!product) {
        throw new NotFoundException(`Product not found or access denied for ID: ${data.productId}`);
      }
      prodId = product.id;
    }

    if (data.collectionId) {
      const collection = await this.prisma.collection.findFirst({
        where: {
          id: data.collectionId,
          businessId,
        },
        select: { id: true },
      });
      if (!collection) {
        throw new NotFoundException(`Collection not found or access denied for ID: ${data.collectionId}`);
      }
      collId = collection.id;
    }

    const existing = await this.prisma.affiliateProgram.findFirst({
      where: {
        businessId,
        productId: prodId,
        collectionId: collId,
      },
    });

    const payload = {
      commissionRate: new Prisma.Decimal(data.commissionRate),
      calculationMode: data.calculationMode,
      isActive: data.isActive,
      showOnMarketplace: data.showOnMarketplace ?? false,
      approvalMode: data.approvalMode ?? 'AUTO',
    };

    if (existing) {
      return this.prisma.affiliateProgram.update({
        where: { id: existing.id },
        data: payload,
      });
    } else {
      return this.prisma.affiliateProgram.create({
        data: {
          businessId,
          productId: prodId,
          collectionId: collId,
          ...payload,
        },
      });
    }
  }

  async deleteOverride(businessId: string, overrideId: string) {
    const prog = await this.prisma.affiliateProgram.findUnique({
      where: { id: overrideId },
    });

    if (!prog || prog.businessId !== businessId) {
      throw new NotFoundException('Override program configuration not found');
    }

    return this.prisma.affiliateProgram.delete({
      where: { id: overrideId },
    });
  }

  async getProgramConnections(businessId: string) {
    const connections = await this.prisma.affiliateConnection.findMany({
      where: { businessId },
      include: {
        affiliateBusiness: {
          select: {
            id: true,
            title: true,
            partnerCode: true,
            storePages: { select: { avatarUrl: true, storeName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Optimize: Pre-aggregate gross sales and commission paid directly in the database
    const ledgerStats = await this.prisma.affiliateLedger.groupBy({
      by: ['affiliateBusinessId'],
      where: {
        businessId,
        status: { not: 'CANCELLED' },
      },
      _sum: {
        grossAmount: true,
        commissionAmount: true,
      },
    });

    const statsMap = new Map<string, { totalSales: number; totalCommission: number }>();
    ledgerStats.forEach((stat) => {
      statsMap.set(stat.affiliateBusinessId, {
        totalSales: stat._sum.grossAmount ? Number(stat._sum.grossAmount) : 0,
        totalCommission: stat._sum.commissionAmount ? Number(stat._sum.commissionAmount) : 0,
      });
    });

    return connections.map((conn) => {
      const stats = statsMap.get(conn.affiliateBusinessId) || { totalSales: 0, totalCommission: 0 };
      return {
        id: conn.id,
        affiliateBusinessId: conn.affiliateBusinessId,
        storeName: conn.affiliateBusiness.storePages[0]?.storeName || conn.affiliateBusiness.title,
        avatarUrl: conn.affiliateBusiness.storePages[0]?.avatarUrl || null,
        partnerCode: conn.affiliateBusiness.partnerCode,
        status: conn.status,
        createdAt: conn.createdAt,
        totalSalesAmount: stats.totalSales,
        totalCommissionPaid: stats.totalCommission,
        clicksCount: conn.clicksCount || 0,
        signupsCount: conn.signupsCount || 0,
      };
    });
  }

  async approveConnection(businessId: string, connectionId: string) {
    const conn = await this.prisma.affiliateConnection.findUnique({
      where: { id: connectionId },
    });

    if (!conn || conn.businessId !== businessId) {
      throw new NotFoundException('Connection record not found');
    }

    return this.prisma.affiliateConnection.update({
      where: { id: connectionId },
      data: { status: 'ACTIVE' },
    });
  }

  async rejectConnection(businessId: string, connectionId: string) {
    const conn = await this.prisma.affiliateConnection.findUnique({
      where: { id: connectionId },
    });

    if (!conn || conn.businessId !== businessId) {
      throw new NotFoundException('Connection record not found');
    }

    return this.prisma.affiliateConnection.update({
      where: { id: connectionId },
      data: { status: 'REJECTED' },
    });
  }

  async archiveConnection(businessId: string, connectionId: string) {
    const conn = await this.prisma.affiliateConnection.findUnique({
      where: { id: connectionId },
    });

    if (!conn || conn.businessId !== businessId) {
      throw new NotFoundException('Connection record not found');
    }

    return this.prisma.affiliateConnection.update({
      where: { id: connectionId },
      data: { status: 'ARCHIVED' },
    });
  }

  async getProgramLedger(businessId: string) {
    return this.prisma.affiliateLedger.findMany({
      where: { businessId },
      include: {
        affiliateBusiness: {
          select: {
            title: true,
            storePages: { select: { storeName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // --- AFFILIATE EARNINGS (PROMOTER) ---

  async getEarningsStats(businessId: string) {
    // Passive availability check and release
    await this.prisma.affiliateLedger.updateMany({
      where: {
        affiliateBusinessId: businessId,
        status: 'PENDING',
        availableAt: { lte: new Date() },
      },
      data: {
        status: 'AVAILABLE',
      },
    });

    // Optimize: Aggregate stats using database-level groupBy
    const ledgerGroups = await this.prisma.affiliateLedger.groupBy({
      by: ['status'],
      where: { affiliateBusinessId: businessId },
      _sum: {
        commissionAmount: true,
      },
    });

    let pending = new Prisma.Decimal(0);
    let available = new Prisma.Decimal(0);
    let transferred = new Prisma.Decimal(0);

    ledgerGroups.forEach((g) => {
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

    // Optimize: Fetch only ledgers from the last 30 days for chart data
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const recentLedgers = await this.prisma.affiliateLedger.findMany({
      where: {
        affiliateBusinessId: businessId,
        status: { not: 'CANCELLED' },
        createdAt: { gte: thirtyDaysAgo },
      },
      select: {
        createdAt: true,
        commissionAmount: true,
      },
    });

    // Build 30-day chart history
    const history30Days: { [date: string]: Prisma.Decimal } = {};
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      history30Days[dateStr] = new Prisma.Decimal(0);
    }

    recentLedgers.forEach((l) => {
      const dateStr = l.createdAt.toISOString().split('T')[0];
      if (history30Days[dateStr] !== undefined) {
        history30Days[dateStr] = history30Days[dateStr].plus(l.commissionAmount.toString());
      }
    });

    const chartData = Object.keys(history30Days).map((date) => ({
      date,
      amount: history30Days[date].toNumber(),
    }));

    return {
      pending: pending.toNumber(),
      available: available.toNumber(),
      transferred: transferred.toNumber(),
      totalEarned: totalEarned.toNumber(),
      chartData,
    };
  }

  async getEarningsConnections(businessId: string) {
    const connections = await this.prisma.affiliateConnection.findMany({
      where: { affiliateBusinessId: businessId },
      include: {
        business: {
          select: {
            id: true,
            title: true,
            whopId: true,
            storePages: { select: { avatarUrl: true, storeName: true, subdomain: true } },
            affiliatePrograms: {
              where: { productId: null, collectionId: null },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const myBusiness = await this.prisma.business.findUnique({
      where: { id: businessId },
      select: { partnerCode: true },
    });

    // Optimize: Pre-aggregate affiliate earnings directly in the database
    const earningsStats = await this.prisma.affiliateLedger.groupBy({
      by: ['businessId'],
      where: {
        affiliateBusinessId: businessId,
        status: { not: 'CANCELLED' },
      },
      _sum: {
        commissionAmount: true,
      },
    });

    const earningsMap = new Map<string, number>();
    earningsStats.forEach((stat) => {
      earningsMap.set(stat.businessId, stat._sum.commissionAmount ? Number(stat._sum.commissionAmount) : 0);
    });

    return connections.map((conn) => {
      const program = conn.business.affiliatePrograms[0];
      const commissionRate = program ? Number(program.commissionRate) : 30;
      
      const storeName = conn.business.storePages[0]?.storeName || conn.business.title;
      const avatarUrl = conn.business.storePages[0]?.avatarUrl || null;
      
      // Build unique referral link e.g. subdomain.solifyn.com/?aff=code or store.solifyn.com/?aff=code
      const sub = conn.business.storePages[0]?.subdomain || 'store';
      const referralLink = `${sub}.solifyn.com/?aff=${myBusiness?.partnerCode || 'affiliate'}`;

      const totalEarned = earningsMap.get(conn.businessId) || 0;

      return {
        id: conn.id,
        businessId: conn.businessId,
        storeName,
        avatarUrl,
        commissionRate,
        status: conn.status,
        referralLink,
        totalEarned,
        clicksCount: conn.clicksCount || 0,
        signupsCount: conn.signupsCount || 0,
        createdAt: conn.createdAt,
      };
    });
  }

  async getEarningsLedger(businessId: string) {
    return this.prisma.affiliateLedger.findMany({
      where: { affiliateBusinessId: businessId },
      include: {
        business: {
          select: {
            title: true,
            storePages: { select: { storeName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // --- UTILS ---

  private async generateUniquePartnerCode(title: string): Promise<string> {
    let code = title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .substring(0, 15);
    if (code.length < 3) {
      code = 'affiliate' + Math.floor(Math.random() * 1000);
    }
    let uniqueCode = code;
    let counter = 1;
    while (
      await this.prisma.business.findUnique({
        where: { partnerCode: uniqueCode },
      })
    ) {
      uniqueCode = `${code}${counter}`;
      counter++;
    }
    return uniqueCode;
  }
}
