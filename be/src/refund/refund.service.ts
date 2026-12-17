import {
  Injectable,
  BadRequestException,
  Logger,
  NotFoundException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UserService } from '../user/user.service';
import { WhopService } from '../whop/whop.service';
import { Response } from 'express';
import { getCurrencyDivisor } from '../utils/currencies';

@Injectable()
export class RefundService {
  private readonly logger = new Logger(RefundService.name);

  constructor(
    private prisma: PrismaService,
    private userService: UserService,
    private whopService: WhopService,
  ) {}

  async findAll(userId: string, businessId: string, query: any) {
    if (!businessId) return { items: [], total_count: 0 };

    try {
      const page = parseInt(query.pageNumber) || 1;
      const limit = parseInt(query.pageSize) || 10;
      const skip = (page - 1) * limit;

      const whereClause: any = {
        businessId,
      };

      if (query.status && query.status !== 'all') {
        whereClause.status = query.status;
      }

      if (query.createdAtGte || query.createdAtLte) {
        whereClause.createdAt = {};
        if (query.createdAtGte)
          whereClause.createdAt.gte = new Date(query.createdAtGte);
        if (query.createdAtLte)
          whereClause.createdAt.lte = new Date(query.createdAtLte);
      }

      const [refunds, total] = await Promise.all([
        (this.prisma as any).refund.findMany({
          where: whereClause,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: { payment: true },
        }),
        (this.prisma as any).refund.count({ where: whereClause }),
      ]);

      const items = refunds.map((r: any) => {
        const divisor = getCurrencyDivisor(r.currency);
        return {
          id: r.id,
          refund_id: r.whopId,
          paymentId: r.paymentId,
          payment_id: r.payment?.whopId || r.paymentId,
          amount: Number(r.amount || 0) / divisor,
          currency: r.currency,
          status: r.status,
          created_at: r.createdAt,
          customer_email: r.payment?.customerEmail,
          customer_name: r.payment?.customerName,
          is_partial: r.payment
            ? Number(r.amount) < Number(r.payment.amount)
            : false,
          reason: r.reason || 'No reason provided',
        };
      });

      return {
        items,
        total_count: total,
      };
    } catch (error: any) {
      this.logger.error(`Error fetching refunds locally: ${error.message}`);
      return { items: [], total_count: 0 };
    }
  }

  async findOne(userId: string, businessId: string, refundId: string) {
    this.logger.log(
      `Fetching local refund detail for user ${userId}, refund ${refundId}`,
    );
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });
    if (!business) return null;

    try {
      const r = await (this.prisma as any).refund.findFirst({
        where: {
          businessId,
          whopId: refundId,
        },
        include: {
          payment: true,
        },
      });

      if (!r) {
        this.logger.warn(`Local DB returned empty data for refund ${refundId}`);
        return null;
      }

      const divisor = getCurrencyDivisor(r.currency);
      const paymentDivisor = r.payment ? getCurrencyDivisor(r.payment.currency) : 100;

      return {
        id: r.id,
        refund_id: r.whopId,
        paymentId: r.paymentId,
        payment_id: r.payment?.whopId || r.paymentId,
        company_name: business.title || 'User Store',
        amount: Number(r.amount || 0) / divisor,
        currency: r.currency,
        status: r.status,
        created_at: r.createdAt,
        is_partial: r.payment
          ? Number(r.amount) < Number(r.payment.amount)
          : false,
        reason: r.reason || 'No reason provided',
        provider: r.provider || 'stripe',
        customer: {
          email: r.payment?.customerEmail,
          name: r.payment?.customerName,
        },
        payment_details: {
          total: r.payment ? Number(r.payment.amount) / paymentDivisor : 0,
          card_brand: r.payment?.cardBrand,
          card_last4: r.payment?.cardLast4,
          billing: r.payment?.billingAddress || null,
        },
      };
    } catch (error: any) {
      this.logger.error(
        `Error retrieving local refund ${refundId}: ${error.message}`,
      );
      throw new NotFoundException(
        `Refund ${refundId} not found: ${error.message}`,
      );
    }
  }

  async generateReport(userId: string, businessId: string, query: any) {
    if (!businessId)
      return 'Refund ID,Payment ID,Customer Email,Customer Name,Amount,Currency,Status,Date\n';

    try {
      const whereClause: any = { businessId };
      if (query.createdAtGte || query.createdAtLte) {
        whereClause.createdAt = {};
        if (query.createdAtGte)
          whereClause.createdAt.gte = new Date(query.createdAtGte);
        if (query.createdAtLte)
          whereClause.createdAt.lte = new Date(query.createdAtLte);
      }

      const refunds = await (this.prisma as any).refund.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        include: { payment: true },
      });

      const header =
        'Refund ID,Payment ID,Customer Email,Customer Name,Amount,Currency,Status,Date\n';
      const rows = refunds
        .map((r: any) => {
          const divisor = getCurrencyDivisor(r.currency);
          const amountValue = Number(r.amount) / divisor;
          const customerEmail = r.payment?.customerEmail || '';
          const customerName = (r.payment?.customerName || '').replace(
            /"/g,
            '""',
          );
          const status = r.status || '';
          const date = r.createdAt || '';
          return `"${r.whopId}","${r.payment?.whopId || ''}","${customerEmail}","${customerName}","${amountValue.toFixed(divisor === 1 ? 0 : divisor === 1000 ? 3 : 2)}","${r.currency}","${status}","${date}"`;
        })
        .join('\n');

      return header + rows;
    } catch (error: any) {
      this.logger.error(
        `[RefundService] Error generating report: ${error.message}`,
      );
      return 'Refund ID,Payment ID,Customer Email,Customer Name,Amount,Currency,Status,Date\n';
    }
  }

  async getReceipt(
    userId: string,
    businessId: string,
    refundId: string,
    res: Response,
  ) {
    throw new HttpException(
      'Refund receipts are not yet available. Please contact support.',
      HttpStatus.NOT_IMPLEMENTED,
    );
  }
}
