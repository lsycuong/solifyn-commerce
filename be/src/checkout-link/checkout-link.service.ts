import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { generateId } from '../utils/crypto';

@Injectable()
export class CheckoutLinkService {
  constructor(private prisma: PrismaService) {}

  async findAll(merchantId: string, businessId: string) {
    return this.prisma.checkoutLink.findMany({
      where: {
        businessId,
      },
      include: {
        product: true,
        collection: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(merchantId: string, businessId: string, data: any) {
    let resolvedProductId: string | undefined = undefined;

    if (data.productId) {
      const product = await this.prisma.product.findFirst({
        where: {
          OR: [{ id: data.productId }, { whopId: data.productId }],
          businessId,
        },
      });
      if (!product) {
        throw new NotFoundException(
          `Product with ID ${data.productId} not found`,
        );
      }
      resolvedProductId = product.id;
    }

    return this.prisma.checkoutLink.create({
      data: {
        id: generateId('chk'),
        title: data.title,
        productId: resolvedProductId,
        collectionId: data.collectionId,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        addressLine1: data.addressLine1,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        country: data.country,
        quantity: data.quantity ? Number(data.quantity) : 1,
        redirectUrl: data.redirectUrl,
        cancelUrl: data.cancelUrl,
        showDiscounts:
          data.showDiscounts !== undefined ? !!data.showDiscounts : true,
        businessId,
      },
    });
  }

  async update(id: string, merchantId: string, businessId: string, data: any) {
    const link = await this.prisma.checkoutLink.findUnique({ where: { id } });
    if (!link || link.businessId !== businessId) {
      throw new NotFoundException('Checkout link not found');
    }

    let resolvedProductId: string | undefined = undefined;
    if (data.productId) {
      const product = await this.prisma.product.findFirst({
        where: {
          OR: [{ id: data.productId }, { whopId: data.productId }],
          businessId,
        },
      });
      if (!product) {
        throw new NotFoundException(
          `Product with ID ${data.productId} not found`,
        );
      }
      resolvedProductId = product.id;
    }

    return this.prisma.checkoutLink.update({
      where: { id },
      data: {
        title: data.title,
        productId:
          resolvedProductId !== undefined ? resolvedProductId : undefined,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        addressLine1: data.addressLine1,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        country: data.country,
        quantity: data.quantity ? Number(data.quantity) : undefined,
        redirectUrl: data.redirectUrl,
        cancelUrl: data.cancelUrl,
        showDiscounts:
          data.showDiscounts !== undefined ? !!data.showDiscounts : undefined,
      },
    });
  }

  async delete(id: string, merchantId: string, businessId: string) {
    const link = await this.prisma.checkoutLink.findUnique({ where: { id } });
    if (!link || link.businessId !== businessId) {
      throw new NotFoundException('Checkout link not found');
    }

    return this.prisma.checkoutLink.delete({ where: { id } });
  }

  async findOne(id: string) {
    const link = await this.prisma.checkoutLink.findUnique({
      where: { id },
      include: {
        product: true,
        collection: true,
      },
    });
    if (!link) throw new NotFoundException('Checkout link not found');
    return link;
  }
}
