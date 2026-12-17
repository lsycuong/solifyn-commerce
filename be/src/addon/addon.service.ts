import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { getCurrencyDivisor } from '../utils/currencies';
import axios from 'axios';

@Injectable()
export class AddonService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAddons(productId: string, userId: string, businessId: string) {
    const parentProduct = await this.prisma.product.findFirst({
      where: {
        OR: [{ id: productId }, { whopId: productId }],
        businessId,
        isPermanentlyDeleted: false,
      },
    });
    if (!parentProduct) throw new NotFoundException('Product not found');

    const addons = await this.prisma.productAddon.findMany({
      where: { parentProductId: parentProduct.id },
      include: { addonProduct: true },
    });

    return addons.map((a: any) => {
      const divisor = getCurrencyDivisor(a.addonProduct.currency || 'USD');
      return {
        productId: a.addonProduct.whopId || a.addonProduct.id,
        minQuantity: a.minQuantity,
        maxQuantity: a.maxQuantity,
        priceOverride: a.priceOverride !== null ? Number(a.priceOverride) / divisor : null,
        isSeatAddon: a.isSeatAddon,
        product: {
          id: a.addonProduct.id,
          name: a.addonProduct.name,
          price: Number(a.addonProduct.price) / divisor,
          currency: a.addonProduct.currency,
          imageUrl: a.addonProduct.imageUrl,
          pricingType: a.addonProduct.pricingType,
          billingPeriod: a.addonProduct.billingPeriod,
        },
      };
    });
  }

  async findAddon(productId: string, addonId: string, userId: string, businessId: string) {
    const addons = await this.findAddons(productId, userId, businessId);
    const addon = addons.find((a: any) => a.productId === addonId);
    if (!addon) throw new NotFoundException(`Addon product ${addonId} not found on this product`);
    return addon;
  }

  async createAddon(productId: string, userId: string, businessId: string, dto: any) {
    const parentProduct = await this.prisma.product.findFirst({
      where: {
        OR: [{ id: productId }, { whopId: productId }],
        businessId,
        isPermanentlyDeleted: false,
      },
    });
    if (!parentProduct) throw new NotFoundException('Parent product not found');

    if (parentProduct.pricingType !== 'renewal') {
      throw new BadRequestException('Addons can only be attached to subscription products (renewal).');
    }

    const addonProduct = await this.prisma.product.findFirst({
      where: {
        OR: [{ id: dto.productId }, { whopId: dto.productId }],
        businessId,
        isPermanentlyDeleted: false,
      },
    });
    if (!addonProduct) throw new NotFoundException(`Addon product ${dto.productId} not found`);

    const existing = await this.prisma.productAddon.findFirst({
      where: {
        parentProductId: parentProduct.id,
        addonProductId: addonProduct.id,
      },
    });
    if (existing) {
      throw new BadRequestException(`Product ${dto.productId} is already an addon for this product`);
    }

    const created = await this.prisma.productAddon.create({
      data: {
        parentProductId: parentProduct.id,
        addonProductId: addonProduct.id,
        minQuantity: dto.minQuantity || 0,
        maxQuantity: dto.maxQuantity !== undefined ? dto.maxQuantity : null,
        priceOverride: dto.priceOverride !== undefined ? dto.priceOverride : null,
        isSeatAddon: !!dto.isSeatAddon,
      },
    });

    await this.clearUserCache(userId);
    const divisor = getCurrencyDivisor(addonProduct.currency || 'USD');
    return {
      productId: addonProduct.whopId || addonProduct.id,
      minQuantity: created.minQuantity,
      maxQuantity: created.maxQuantity,
      priceOverride: created.priceOverride !== null ? Number(created.priceOverride) / divisor : null,
      isSeatAddon: created.isSeatAddon,
      product: {
        id: addonProduct.id,
        name: addonProduct.name,
        price: Number(addonProduct.price) / divisor,
        currency: addonProduct.currency,
        imageUrl: addonProduct.imageUrl,
        pricingType: addonProduct.pricingType,
        billingPeriod: addonProduct.billingPeriod,
      },
    };
  }

  async updateAddon(productId: string, addonId: string, userId: string, businessId: string, dto: any) {
    const parentProduct = await this.prisma.product.findFirst({
      where: {
        OR: [{ id: productId }, { whopId: productId }],
        businessId,
        isPermanentlyDeleted: false,
      },
    });
    if (!parentProduct) throw new NotFoundException('Parent product not found');

    const addonProduct = await this.prisma.product.findFirst({
      where: {
        OR: [{ id: addonId }, { whopId: addonId }],
        businessId,
        isPermanentlyDeleted: false,
      },
    });
    if (!addonProduct) throw new NotFoundException(`Addon product ${addonId} not found`);

    const existing = await this.prisma.productAddon.findFirst({
      where: {
        parentProductId: parentProduct.id,
        addonProductId: addonProduct.id,
      },
    });
    if (!existing) throw new NotFoundException(`Addon ${addonId} not configured on this product`);

    const updated = await this.prisma.productAddon.update({
      where: { id: existing.id },
      data: {
        minQuantity: dto.minQuantity !== undefined ? dto.minQuantity : existing.minQuantity,
        maxQuantity: dto.maxQuantity !== undefined ? dto.maxQuantity : existing.maxQuantity,
        priceOverride: dto.priceOverride !== undefined ? dto.priceOverride : existing.priceOverride,
        isSeatAddon: dto.isSeatAddon !== undefined ? !!dto.isSeatAddon : existing.isSeatAddon,
      },
    });

    await this.clearUserCache(userId);
    const divisor = getCurrencyDivisor(addonProduct.currency || 'USD');
    return {
      productId: addonProduct.whopId || addonProduct.id,
      minQuantity: updated.minQuantity,
      maxQuantity: updated.maxQuantity,
      priceOverride: updated.priceOverride !== null ? Number(updated.priceOverride) / divisor : null,
      isSeatAddon: updated.isSeatAddon,
      product: {
        id: addonProduct.id,
        name: addonProduct.name,
        price: Number(addonProduct.price) / divisor,
        currency: addonProduct.currency,
        imageUrl: addonProduct.imageUrl,
        pricingType: addonProduct.pricingType,
        billingPeriod: addonProduct.billingPeriod,
      },
    };
  }

  async findAllAddons(userId: string, businessId: string) {
    const products = await this.prisma.product.findMany({
      where: {
        businessId,
        pricingType: 'addon',
        isPermanentlyDeleted: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    return products.map((p) => {
      const divisor = getCurrencyDivisor(p.currency || 'USD');
      return {
        id: p.id,
        name: p.name,
        description: p.description,
        price: Number(p.price) / divisor,
        currency: p.currency,
        taxCategory: p.taxCategory,
        imageUrl: p.imageUrl,
        pricingType: p.pricingType,
        status: p.status,
      };
    });
  }

  async deleteAddon(productId: string, addonId: string, userId: string, businessId: string) {
    const parentProduct = await this.prisma.product.findFirst({
      where: {
        OR: [{ id: productId }, { whopId: productId }],
        businessId,
        isPermanentlyDeleted: false,
      },
    });
    if (!parentProduct) throw new NotFoundException('Parent product not found');

    const addonProduct = await this.prisma.product.findFirst({
      where: {
        OR: [{ id: addonId }, { whopId: addonId }],
        businessId,
        isPermanentlyDeleted: false,
      },
    });
    if (!addonProduct) throw new NotFoundException(`Addon product ${addonId} not found`);

    const existing = await this.prisma.productAddon.findFirst({
      where: {
        parentProductId: parentProduct.id,
        addonProductId: addonProduct.id,
      },
    });
    if (!existing) throw new NotFoundException(`Addon ${addonId} not configured on this parent product`);

    await this.prisma.productAddon.delete({
      where: { id: existing.id },
    });

    await this.clearUserCache(userId);
    return { success: true };
  }


  private async clearUserCache(userId: string) {
    const businesses = await this.prisma.business.findMany({
      where: { userId },
      include: { storePages: true },
    });

    for (const biz of businesses) {
      for (const page of biz.storePages) {
        if (page.subdomain) {
          await this.redis
            .del(`products:subdomain:${page.subdomain}`)
            .catch(() => {});
          this.triggerRevalidation(page.subdomain);
        }
      }
    }
  }

  private triggerRevalidation(subdomain: string) {
    try {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      axios
        .post(`${frontendUrl}/api/revalidate?tag=products-${subdomain}`)
        .catch(() => {});
    } catch (e) {}
  }
}
