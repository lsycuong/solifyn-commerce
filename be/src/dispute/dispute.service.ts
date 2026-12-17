import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UserService } from '../user/user.service';
import { WhopService } from '../whop/whop.service';
import { getCurrencyDivisor } from '../utils/currencies';

@Injectable()
export class DisputeService {
  constructor(
    private prisma: PrismaService,
    private userService: UserService,
    private whopService: WhopService,
  ) {}

  async findAll(
    businessId: string,
    page: number = 1,
    limit: number = 10,
    status?: string,
    type?: string,
  ) {
    if (!businessId) {
      return { data: [], meta: { total: 0, page, limit, totalPages: 0 } };
    }

    const skip = (page - 1) * limit;

    const whereClause: any = {
      businessId,
    };

    if (status && status !== 'all') {
      whereClause.status = status;
    } else if (type === 'alert') {
      whereClause.status = { startsWith: 'warning' };
    } else if (type === 'dispute') {
      whereClause.status = { not: { startsWith: 'warning' } };
    }

    const [disputes, total] = await Promise.all([
      (this.prisma as any).dispute.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          payment: true,
        },
      }),
      (this.prisma as any).dispute.count({ where: whereClause }),
    ]);

    // Map BigInt cents → float dollars for frontend display
    const mappedDisputes = disputes.map((d: any) => {
      const divisor = getCurrencyDivisor(d.currency || 'USD');
      return {
        ...d,
        amount: Number(d.amount || 0n) / divisor,
      };
    });

    return {
      data: mappedDisputes,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(businessId: string, disputeId: string) {
    if (!businessId) return null;

    const dispute = await (this.prisma as any).dispute.findFirst({
      where: {
        businessId,
        OR: [{ id: disputeId }, { whopId: disputeId }],
      },
      include: { payment: true },
    });

    if (!dispute) return null;

    // Convert BigInt cents → float dollars for frontend display
    const divisor = getCurrencyDivisor(dispute.currency || 'USD');
    return {
      ...dispute,
      amount: Number(dispute.amount || 0n) / divisor,
    };
  }

  async updateEvidence(
    businessId: string,
    disputeId: string,
    evidence: any,
  ) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });
    if (!business || !business.whopApiKey)
      throw new BadRequestException('Business Whop API Key not configured');

    const dispute = await this.findOne(businessId, disputeId);
    if (!dispute) throw new NotFoundException(`Dispute ${disputeId} not found`);

    try {
      // Sanitize attachments: Whop API only expects { id: string }
      const sanitizedEvidence = { ...evidence };
      const attachmentFields = [
        'cancellation_policy_attachment',
        'customer_communication_attachment',
        'refund_policy_attachment',
        'uncategorized_attachment',
      ];

      attachmentFields.forEach((field) => {
        if (
          sanitizedEvidence[field] &&
          typeof sanitizedEvidence[field] === 'object' &&
          sanitizedEvidence[field].id
        ) {
          sanitizedEvidence[field] = { id: sanitizedEvidence[field].id };
        }
      });

      const updatedWhopDispute = await this.whopService.updateDisputeEvidence(
        dispute.whopId || disputeId,
        business.whopApiKey,
        process.env.NODE_ENV === 'production',
        sanitizedEvidence,
      );

      return this.syncDispute(dispute.id, updatedWhopDispute);
    } catch (error: any) {
      throw new BadRequestException(
        error.message || 'Failed to update dispute evidence',
      );
    }
  }

  async submitEvidence(
    businessId: string,
    disputeId: string,
  ) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });
    if (!business || !business.whopApiKey)
      throw new BadRequestException('Business Whop API Key not configured');

    const dispute = await this.findOne(businessId, disputeId);
    if (!dispute) throw new NotFoundException(`Dispute ${disputeId} not found`);

    try {
      const updatedWhopDispute = await this.whopService.submitDisputeEvidence(
        dispute.whopId || disputeId,
        business.whopApiKey,
        process.env.NODE_ENV === 'production',
      );

      return this.syncDispute(dispute.id, updatedWhopDispute);
    } catch (error: any) {
      throw new BadRequestException(
        error.message || 'Failed to submit dispute evidence',
      );
    }
  }

  private async syncDispute(localId: string, whopData: any) {
    return (this.prisma as any).dispute.update({
      where: { id: localId },
      data: {
        status: whopData.status,
        amount: whopData.amount,
        currency: whopData.currency,
        reason: whopData.reason,
        editable: whopData.editable,
        needsResponseBy: whopData.needs_response_by
          ? new Date(whopData.needs_response_by)
          : null,
        rawWhopData: whopData,
        updatedAt: new Date(),
      },
    });
  }

  async generateReport(
    businessId: string,
    startDate?: string,
    endDate?: string,
    status?: string,
  ) {
    if (!businessId) throw new BadRequestException('No active business found');

    const whereClause: any = {
      businessId,
    };

    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) whereClause.createdAt.gte = new Date(startDate);
      if (endDate) whereClause.createdAt.lte = new Date(endDate);
    }

    if (status && status !== 'all') {
      whereClause.status = status;
    }

    const disputes = await (this.prisma as any).dispute.findMany({
      where: whereClause,
      include: { payment: true },
      orderBy: { createdAt: 'desc' },
    });

    // Generate CSV
    const headers = [
      'Dispute ID',
      'Whop Dispute ID',
      'Payment ID',
      'Amount',
      'Currency',
      'Status',
      'Reason',
      'Created At',
      'Needs Response By',
    ];
    const rows = disputes.map((d: any) => [
      d.id,
      d.whopId || '',
      d.payment?.whopId || d.paymentId,
      d.amount,
      d.currency,
      d.status,
      `"${d.reason || ''}"`,
      new Date(d.createdAt).toISOString(),
      d.needsResponseBy ? new Date(d.needsResponseBy).toISOString() : '',
    ]);

    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  }

  async uploadFile(businessId: string, file: Express.Multer.File) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });
    if (!business || !business.whopApiKey)
      throw new BadRequestException('Business Whop API Key not configured');

    try {
      const result = await this.whopService.uploadFile(
        business.whopApiKey,
        process.env.NODE_ENV === 'production',
        file.buffer,
        file.originalname,
      );
      return result;
    } catch (error: any) {
      throw new BadRequestException(
        error.message || 'Failed to upload file to Whop',
      );
    }
  }
}
