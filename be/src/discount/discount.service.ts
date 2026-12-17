import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { generateId } from '../utils/crypto';
import { getCurrencyDivisor } from '../utils/currencies';

@Injectable()
export class DiscountService {
  constructor(private prisma: PrismaService) { }

  private formatDiscount(item: any) {
    const isExpired = item.expiresAt && new Date(item.expiresAt) < new Date();
    const isExhausted =
      item.usageLimit !== null && item.timesUsed >= item.usageLimit;
    const status = isExpired || isExhausted ? 'expired' : 'active';
    const businessId = item.business?.whopId ?? item.businessId;

    const { business, ...rest } = item;
    const divisor = item.type === 'percentage'
      ? 100
      : getCurrencyDivisor(item.currency || 'USD');

    return {
      ...rest,
      amount: Number(item.amount) / divisor,
      businessId,
      discount_id: item.id,
      times_used: item.timesUsed,
      usage_limit: item.usageLimit,
      expires_at: item.expiresAt,
      status,
      created_at: item.createdAt,
      updated_at: item.updatedAt,
    };
  }

  async findAll(merchantId: string, businessId: string, query: any) {
    const items = await this.prisma.discount.findMany({
      where: { businessId },
      include: { business: { select: { whopId: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const formattedItems = items.map((item) => this.formatDiscount(item));

    return {
      items: formattedItems,
      total: items.length,
      total_count: items.length,
    };
  }

  async findAllPaged(merchantId: string, businessId: string, filters: any) {
    const { id, query, page = 1, limit = 10, sorting } = filters;
    const skip = (page - 1) * limit;

    const where: any = {
      businessId,
    };

    if (id) {
      where.id = id;
    }

    if (query) {
      where.code = {
        contains: query,
        mode: 'insensitive',
      };
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sorting) {
      const isDesc = sorting.startsWith('-');
      const field = isDesc ? sorting.substring(1) : sorting;
      const prismaFieldMap: any = {
        created_at: 'createdAt',
        code: 'code',
        name: 'name',
      };
      const prismaField = prismaFieldMap[field];
      if (prismaField) {
        orderBy = { [prismaField]: isDesc ? 'desc' : 'asc' };
      }
    }

    const [items, totalCount] = await this.prisma.$transaction([
      this.prisma.discount.findMany({
        where,
        include: { business: { select: { whopId: true } } },
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.discount.count({ where }),
    ]);

    const formattedItems = items.map((item) => this.formatDiscount(item));

    return {
      items: formattedItems,
      total: totalCount,
      total_count: totalCount,
      pagination: {
        total: totalCount,
        total_count: totalCount,
        max_page: Math.ceil(totalCount / limit),
      },
    };
  }

  async findOne(merchantId: string, businessId: string, id: string) {
    const item = await this.prisma.discount.findFirst({
      where: { id, businessId },
      include: { business: { select: { whopId: true } } },
    });

    if (!item) throw new NotFoundException('Discount not found');

    return this.formatDiscount(item);
  }

  async create(merchantId: string, businessId: string, body: any) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
      select: { defaultCurrency: true },
    });
    const currency = business?.defaultCurrency || 'USD';
    const divisor = getCurrencyDivisor(currency);

    const item = await this.prisma.discount.create({
      data: {
        id: generateId('disc'),
        code: body.code.toUpperCase(),
        name: body.name,
        type: body.type,
        amount: body.type === 'percentage'
          ? Math.round(parseFloat(body.amount) * 100)  // basis points e.g. 10% -> 1000
          : Math.round(parseFloat(body.amount) * divisor), // subunit-cents e.g. $10.00 USD -> 1000
        // currency is only meaningful for fixed_amount but always stored for correctness
        currency,
        usageLimit: body.usage_limit ? parseInt(body.usage_limit) : null,
        expiresAt: body.expires_at ? new Date(body.expires_at) : null,
        businessId,
      },
      include: { business: { select: { whopId: true } } },
    });

    return this.formatDiscount(item);
  }

  async update(merchantId: string, businessId: string, id: string, body: any) {
    const discount = await this.prisma.discount.findFirst({
      where: { id, businessId },
    });

    if (!discount) throw new NotFoundException('Discount not found');

    let updatedAmount: number | undefined = undefined;
    let currency = discount.currency || 'USD';
    if (body.amount) {
      const business = await this.prisma.business.findUnique({
        where: { id: businessId },
        select: { defaultCurrency: true },
      });
      currency = business?.defaultCurrency || 'USD';
      const divisor = getCurrencyDivisor(currency);
      const discountType = body.type || discount.type;
      updatedAmount = discountType === 'percentage'
        ? Math.round(parseFloat(body.amount) * 100)
        : Math.round(parseFloat(body.amount) * divisor);
    }

    const item = await this.prisma.discount.update({
      where: { id },
      data: {
        name: body.name,
        type: body.type,
        amount: updatedAmount,
        // Update currency if amount/type is being changed (fixed discount currency follows business default)
        ...(updatedAmount !== undefined ? { currency } : {}),
        usageLimit:
          body.usage_limit !== undefined
            ? body.usage_limit
              ? parseInt(body.usage_limit)
              : null
            : undefined,
        expiresAt:
          body.expires_at !== undefined
            ? body.expires_at
              ? new Date(body.expires_at)
              : null
            : undefined,
      },
      include: { business: { select: { whopId: true } } },
    });

    return this.formatDiscount(item);
  }

  async remove(merchantId: string, businessId: string, id: string) {
    const discount = await this.prisma.discount.findFirst({
      where: { id, businessId },
    });

    if (!discount) throw new NotFoundException('Discount not found');

    await this.prisma.discount.delete({ where: { id } });
    return { success: true };
  }

  async validateDiscount(businessId: string, code: string) {
    const business = await this.prisma.business.findFirst({
      where: {
        OR: [
          { id: businessId },
          { whopId: businessId }
        ]
      }
    });

    if (!business) return { valid: false, message: 'Business not found' };

    const discount = await this.prisma.discount.findFirst({
      where: {
        businessId: business.id,
        code: code.toUpperCase(),
      },
    });

    if (!discount) return { valid: false, message: 'Invalid discount code' };

    if (discount.expiresAt && new Date(discount.expiresAt) < new Date()) {
      return { valid: false, message: 'Discount code has expired' };
    }

    if (discount.usageLimit && discount.timesUsed >= discount.usageLimit) {
      return { valid: false, message: 'Discount code usage limit reached' };
    }

    const divisor = discount.type === 'percentage' ? 100 : getCurrencyDivisor(discount.currency || 'USD');
    return {
      valid: true,
      discount: {
        id: discount.id,
        code: discount.code,
        type: discount.type,
        amount: Number(discount.amount) / divisor,
        // currency is needed by checkout.service.ts to compute fixed discount divisor correctly
        currency: discount.currency,
      },
    };
  }

  /**
   * Atomically increments the timesUsed counter for a discount.
   * Uses a conditional UPDATE to prevent exceeding usageLimit even under concurrent load.
   * Returns true if increment succeeded, false if usageLimit was already reached.
   * [FIN-01] Prevents race-condition double-spend on limited discount codes.
   * [FIN-02] Ensures timesUsed is actually tracked.
   */
  async incrementUsage(discountId: string): Promise<boolean> {
    const result = await this.prisma.$executeRaw`
      UPDATE "discounts"
      SET "timesUsed" = "timesUsed" + 1
      WHERE id = ${discountId}
        AND ("usageLimit" IS NULL OR "timesUsed" < "usageLimit")
    `;
    return result > 0;
  }
}
