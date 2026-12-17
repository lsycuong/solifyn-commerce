import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class MetersService {
  constructor(private prisma: PrismaService) {}

  async findAll(businessId: string, status?: string) {
    const where: any = { businessId };
    if (status === 'active') {
      where.archived = false;
    } else if (status === 'archived') {
      where.archived = true;
    }

    return this.prisma.meter.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(
    id: string,
    businessId: string,
    startDate?: string,
    endDate?: string,
  ) {
    const whereEvents: any = {};
    if (startDate || endDate) {
      whereEvents.timestamp = {};
      if (startDate) {
        whereEvents.timestamp.gte = new Date(startDate);
      }
      if (endDate) {
        whereEvents.timestamp.lte = new Date(endDate);
      }
    }

    return this.prisma.meter.findFirst({
      where: { id, businessId },
      include: {
        usageEvents: {
          where: whereEvents,
          orderBy: { timestamp: 'desc' },
          take: (startDate || endDate) ? undefined : 100,
        },
        _count: {
          select: {
            usageEvents: {
              where: whereEvents,
            },
          },
        },
      },
    });
  }

  private generateId(prefix: string) {
    const chars =
      'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const randomPart = Array.from(
      { length: 21 },
      () => chars[Math.floor(Math.random() * chars.length)],
    ).join('');
    return `${prefix}_${randomPart}`;
  }

  async create(
    businessId: string,
    data: {
      name: string;
      description?: string;
      eventName: string;
      aggregationType: any;
      aggregationKey?: string;
      unit?: string;
      filters?: any;
      enableFiltering?: boolean;
    },
  ) {
    const { enableFiltering, ...prismaData } = data;
    return this.prisma.meter.create({
      data: {
        id: this.generateId('mtr'),
        ...prismaData,
        businessId,
      },
    });
  }

  async update(
    id: string,
    businessId: string,
    data: {
      name?: string;
      description?: string;
      eventName?: string;
      aggregationType?: any;
      aggregationKey?: string;
      unit?: string;
      filters?: any;
      enableFiltering?: boolean;
    },
  ) {
    const meter = await this.prisma.meter.findFirst({
      where: { id, businessId },
    });

    if (!meter) {
      throw new Error('Meter not found');
    }

    const { enableFiltering, ...prismaData } = data;
    return this.prisma.meter.update({
      where: { id },
      data: {
        ...prismaData,
        businessId,
      },
    });
  }

  async getEvents(id: string, businessId: string, limit?: string) {
    const meter = await this.prisma.meter.findFirst({
      where: { id, businessId },
    });

    if (!meter) {
      throw new Error('Meter not found');
    }

    const take = limit
      ? Math.min(Math.max(parseInt(limit, 10) || 100, 1), 100)
      : 100;

    const items = await this.prisma.usageEvent.findMany({
      where: { meterId: id },
      orderBy: { timestamp: 'desc' },
      take,
    });

    return {
      meterId: id,
      items,
      count: items.length,
    };
  }

  async getQuantities(
    id: string,
    businessId: string,
    startDate?: string,
    endDate?: string,
  ) {
    const meter = await this.prisma.meter.findFirst({
      where: { id, businessId },
    });

    if (!meter) {
      throw new Error('Meter not found');
    }

    const now = new Date();
    const start = startDate ? new Date(startDate) : new Date(0);
    const end = endDate ? new Date(endDate) : now;

    return this.calculateUsage(meter.businessId, id, start, end);
  }

  async archive(id: string, businessId: string) {
    return this.prisma.meter.updateMany({
      where: { id, businessId },
      data: { archived: true },
    });
  }

  async unarchive(id: string, businessId: string) {
    return this.prisma.meter.updateMany({
      where: { id, businessId },
      data: { archived: false },
    });
  }

  async ingestEvents(businessId: string, events: any[]) {
    const results = {
      processed: 0,
      failed: 0,
      errors: [] as any[],
    };

    for (const event of events) {
      try {
        const {
          event_id,
          customer_id,
          event_name,
          value = 1,
          metadata = {},
          timestamp,
        } = event;

        const meter = await this.prisma.meter.findFirst({
          where: { businessId, eventName: event_name, archived: false },
        });

        if (!meter) {
          throw new Error(`Meter not found for event: ${event_name}`);
        }

        if (meter.filters) {
          // TODO: Implement complex filter evaluation logic
        }

        const existingEvent = await this.prisma.usageEvent.findUnique({
          where: { id: event_id },
        });

        if (existingEvent) {
          continue;
        }

        await this.prisma.usageEvent.create({
          data: {
            id: event_id,
            meterId: meter.id,
            customerId: customer_id,
            value: Number(value),
            metadata: metadata,
            timestamp: timestamp ? new Date(timestamp) : new Date(),
          },
        });

        results.processed++;
      } catch (error: any) {
        results.failed++;
        results.errors.push({ event: event.event_id, error: error.message });
      }
    }

    return results;
  }

  async calculateUsage(
    customerId: string,
    meterId: string,
    startDate: Date,
    endDate: Date,
    planId?: string,
  ) {
    const meter = await this.prisma.meter.findUnique({
      where: { id: meterId },
      include: { productMeters: true },
    });

    if (!meter) throw new Error('Meter not found');

    const whereClause: any = {
      meterId,
      timestamp: {
        gte: startDate,
        lte: endDate,
      },
    };

    if (customerId && customerId !== meter.businessId) {
      const customerObj = await this.prisma.customer.findFirst({
        where: {
          businessId: meter.businessId,
          OR: [
            { id: customerId },
            { whopId: customerId },
            { email: customerId },
          ],
        },
      });

      if (customerObj) {
        const possibleIds = [customerObj.id];
        if (customerObj.whopId) possibleIds.push(customerObj.whopId);
        if (customerObj.email) possibleIds.push(customerObj.email);
        whereClause.customerId = { in: possibleIds };
      } else {
        whereClause.customerId = customerId;
      }
    }

    const aggregation = await this.prisma.usageEvent.aggregate({
      where: whereClause,
      _sum: { value: true },
      _count: { id: true },
      _max: { value: true },
    });

    let totalUsage = 0;
    switch (meter.aggregationType) {
      case 'SUM':
        totalUsage = aggregation._sum.value || 0;
        break;
      case 'COUNT':
        totalUsage = aggregation._count.id || 0;
        break;
      case 'MAX':
        totalUsage = aggregation._max.value || 0;
        break;
      case 'LAST': {
        const lastEvent = await this.prisma.usageEvent.findFirst({
          where: whereClause,
          orderBy: { timestamp: 'desc' },
        });
        totalUsage = lastEvent?.value || 0;
        break;
      }
    }

    let costs: any[] = [];
    if (planId) {
      const planMeter = await this.prisma.planMeter.findUnique({
        where: {
          planId_meterId: {
            planId,
            meterId,
          },
        },
        include: {
          plan: true,
        },
      });

      if (planMeter) {
        const billableUsage = Math.max(0, totalUsage - planMeter.freeThreshold);
        const cost = billableUsage * Number(planMeter.pricePerUnit);

        costs = [
          {
            productId: planMeter.plan.productId,
            totalUsage,
            billableUsage,
            cost: parseFloat(cost.toFixed(4)),
            currency: 'USD',
          },
        ];
      }
    }

    if (costs.length === 0) {
      costs = meter.productMeters.map((pm) => {
        const billableUsage = Math.max(0, totalUsage - pm.freeThreshold);
        const cost = billableUsage * Number(pm.pricePerUnit);

        return {
          productId: pm.productId,
          totalUsage,
          billableUsage,
          cost: parseFloat(cost.toFixed(4)),
          currency: 'USD',
        };
      });
    }

    return {
      meterId,
      name: meter.name,
      totalUsage,
      costs,
    };
  }
}
