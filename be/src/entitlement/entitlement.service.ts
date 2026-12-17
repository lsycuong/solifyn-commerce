import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateEntitlementDto } from './dto/create-entitlement.dto';
import { UpdateEntitlementDto } from './dto/update-entitlement.dto';
import * as crypto from 'crypto';

@Injectable()
export class EntitlementService {
  constructor(private prisma: PrismaService) {}

  private generateId(prefix: string) {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const randomPart = Array.from(
      { length: 21 },
      () => chars[Math.floor(Math.random() * chars.length)],
    ).join('');
    return `${prefix}_${randomPart}`;
  }

  async findAll(businessId: string) {
    const items = await this.prisma.entitlement.findMany({
      where: { businessId },
      include: {
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        _count: {
          select: {
            grants: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return items.map((item) => ({
      ...item,
      grantsCount: item._count.grants,
      products: item.products.map((p) => p.product),
    }));
  }

  async findOne(id: string, businessId: string, client: any = this.prisma) {
    const item = await client.entitlement.findFirst({
      where: { id, businessId },
      include: {
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        _count: {
          select: {
            grants: true,
          },
        },
      },
    });

    if (!item) {
      throw new NotFoundException(`Entitlement with ID ${id} not found`);
    }

    return {
      ...item,
      grantsCount: item._count.grants,
      products: item.products.map((p) => p.product),
    };
  }

  async create(businessId: string, dto: CreateEntitlementDto & { productIds?: string[] }) {
    const { productIds, ...data } = dto;
    const entitlementId = this.generateId('ent');

    return this.prisma.$transaction(async (tx) => {
      if (data.type === 'DISCORD' && !data.discordGuildId) {
        const business = await tx.business.findUnique({
          where: { id: businessId },
          select: { discordGuildId: true },
        });
        data.discordGuildId = business?.discordGuildId || undefined;
      }

      const entitlement = await tx.entitlement.create({
        data: {
          id: entitlementId,
          businessId,
          ...data,
        },
      });

      if (productIds && productIds.length > 0) {
        await tx.productEntitlement.createMany({
          data: productIds.map((productId) => ({
            productId,
            entitlementId,
          })),
        });
      }

      return this.findOne(entitlementId, businessId, tx);
    });
  }

  async update(id: string, businessId: string, dto: UpdateEntitlementDto & { productIds?: string[] }) {
    // Ensure entitlement exists
    await this.findOne(id, businessId);

    const { productIds, ...data } = dto;

    return this.prisma.$transaction(async (tx) => {
      if (data.type === 'DISCORD' && !data.discordGuildId) {
        const business = await tx.business.findUnique({
          where: { id: businessId },
          select: { discordGuildId: true },
        });
        data.discordGuildId = business?.discordGuildId || undefined;
      }

      await tx.entitlement.update({
        where: { id },
        data: {
          ...data,
          businessId, // Keep scoped
        },
      });

      if (productIds !== undefined) {
        // Clear existing product mappings
        await tx.productEntitlement.deleteMany({
          where: { entitlementId: id },
        });

        // Add new mappings
        if (productIds.length > 0) {
          await tx.productEntitlement.createMany({
            data: productIds.map((productId) => ({
              productId,
              entitlementId: id,
            })),
          });
        }
      }

      return this.findOne(id, businessId, tx);
    });
  }

  async remove(id: string, businessId: string) {
    const item = await this.findOne(id, businessId);
    
    return this.prisma.$transaction(async (tx) => {
      // Clean up linked mappings
      await tx.productEntitlement.deleteMany({
        where: { entitlementId: id },
      });

      // Delete the entitlement
      await tx.entitlement.delete({
        where: { id },
      });

      return item;
    });
  }
}
