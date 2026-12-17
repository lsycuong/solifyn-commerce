import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import * as crypto from 'crypto';
import { generateId } from '../../utils/crypto';

@Injectable()
export class LicenseCoreService {
  constructor(public prisma: PrismaService) {}

  /** Generates a new unique license key. Format: XXXX-XXXX-XXXX */
  generateKey(): string {
    const hex = crypto.randomBytes(6).toString('hex').toUpperCase();
    return (hex.match(/.{4}/g) || []).join('-');
  }

  /** Creates a license for a specific order/product */
  async createLicense(data: {
    productId: string;
    customerEmail?: string;
    customerName?: string;
    customerPhone?: string;
    customerId?: string;
    downloadLimit?: number;
    expiryHours?: number;
    expiresAt?: Date;
    manualKey?: string;
    activationLimit?: number;
    activationMessage?: string;
    paymentId?: string;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: data.productId },
      select: { businessId: true },
    });

    if (!product) throw new NotFoundException('Product not found');

    let expiresAt = data.expiresAt;
    if (!expiresAt && data.expiryHours) {
      expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + data.expiryHours);
    }

    const key = data.manualKey || this.generateKey();
    let customerId = data.customerId;

    if (data.customerEmail) {
      const customer = await (this.prisma as any).customer.upsert({
        where: {
          businessId_email: {
            businessId: product.businessId,
            email: data.customerEmail,
          },
        },
        update: {
          name: data.customerName || undefined,
          phone: data.customerPhone || undefined,
        },
        create: {
          name: data.customerName || 'Anonymous',
          email: data.customerEmail,
          phone: data.customerPhone,
          businessId: product.businessId,
        },
      });
      customerId = customer.id;
    }

    return (this.prisma as any).license.create({
      data: {
        id: generateId('lic'),
        key: key.trim().toUpperCase(),
        productId: data.productId,
        paymentId: data.paymentId,
        businessId: product.businessId,
        customerId: customerId,
        downloadLimit: data.downloadLimit,
        expiryHours: data.expiryHours,
        expiresAt: expiresAt,
        activationLimit: data.activationLimit,
        activationMessage: data.activationMessage,
        status: 'ACTIVE',
      },
    });
  }

  /** Records a download attempt and increments the counter */
  async recordDownload(licenseId: string) {
    return (this.prisma as any).license.update({
      where: { id: licenseId },
      data: { downloadCount: { increment: 1 } },
    });
  }

  /** Toggles the status of a license between ACTIVE and DISABLED */
  async toggleStatus(id: string, businessId: string) {
    const license = await this.prisma.license.findUnique({ where: { id } });
    if (!license) throw new NotFoundException('License not found');
    if (license.businessId && license.businessId !== businessId) {
      throw new NotFoundException('License not found or unauthorized');
    }
    const newStatus =
      (license as any).status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    return this.prisma.license.update({
      where: { id },
      data: { status: newStatus },
    });
  }

  /** Finds all licenses for a specific merchant */
  async findAllByMerchant(merchantId: string, businessId: string) {
    if (!businessId) return [];

    const licenses = await (this.prisma as any).license.findMany({
      where: {
        businessId,
        customerId: { not: null },
      },
      include: {
        instances: true,
        business: { select: { whopId: true } },
        customer: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return licenses.map(({ business, customer, ...rest }: any) => ({
      ...rest,
      customerEmail: customer?.email || null,
      businessId: business?.whopId ?? rest.businessId,
    }));
  }

  /** Finds a single license by ID for a specific merchant */
  async findOne(id: string, merchantId: string, businessId: string) {
    const license = await this.prisma.license.findUnique({
      where: { id },
      include: {
        instances: { orderBy: { activatedAt: 'desc' } },
        business: { select: { id: true } },
        customer: true,
      },
    });

    if (!license) throw new NotFoundException('License not found');

    if (license.businessId && license.businessId !== businessId) {
      throw new NotFoundException('License not found or unauthorized');
    }

    if (!license.businessId) {
      const product = await this.prisma.product.findFirst({
        where: {
          OR: [
            { whopId: license.productId || undefined },
            { id: license.productId || undefined },
          ],
          businessId,
        },
      });
      if (!product)
        throw new NotFoundException('License not found or unauthorized');
    }

    const { business, customer, ...rest } = license as any;
    return {
      ...rest,
      customerEmail: customer?.email || null,
      businessId: business?.whopId ?? license.businessId,
    };
  }

  /** Updates an existing license key */
  async updateLicense(
    id: string,
    merchantId: string,
    businessId: string,
    data: any,
  ) {
    await this.findOne(id, merchantId, businessId);

    return this.prisma.license.update({
      where: { id },
      data: {
        status: data.status !== undefined ? data.status : undefined,
        activationLimit:
          data.activationLimit !== undefined ? data.activationLimit : undefined,
        expiresAt: data.expiresAt !== undefined ? data.expiresAt : undefined,
      },
    });
  }
}
