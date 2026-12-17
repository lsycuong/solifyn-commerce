import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { WhopService } from '../whop/whop.service';

@Injectable()
export class BrandService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly whopService: WhopService,
  ) {}

  async createBrand(userId: string, businessId: string, data: any) {
    return this.prisma.brand.create({
      data: {
        id: `brd_${require('crypto').randomBytes(12).toString('hex')}`,
        ...data,
        userId,
        businessId,
      },
    });
  }

  async getBrands(userId: string, businessId: string) {
    return this.prisma.brand.findMany({
      where: { userId, businessId },
      orderBy: { name: 'asc' },
    });
  }

  async getBrand(userId: string, businessId: string, brandId: string) {
    const brand = await this.prisma.brand.findFirst({
      where: { id: brandId, userId, businessId },
    });
    if (!brand) throw new NotFoundException('Brand not found');
    return brand;
  }

  async updateBrand(
    userId: string,
    businessId: string,
    brandId: string,
    data: any,
  ) {
    const brand = await this.prisma.brand.findUnique({
      where: { id: brandId, userId, businessId },
    });
    if (!brand) throw new NotFoundException('Brand not found');

    const { name, websiteUrl, supportEmail, logoUrl, statementDescriptor } =
      data;

    if (brand.isPrimary && name !== undefined && name !== brand.name) {
      const business = await this.prisma.business.findUnique({
        where: { id: businessId },
      });
      if (business) {
        if (business.whopApiKey && business.whopId) {
          try {
            const isLive = process.env.NODE_ENV === 'production';
            await this.whopService.updateCompany(
              business.whopId,
              business.whopApiKey,
              isLive,
              { title: name },
            );
          } catch (e: any) {
            console.error(
              '[BrandService] Failed to update company title on Whop:',
              e.message,
            );
          }
        }
        await this.prisma.business.update({
          where: { id: businessId },
          data: { title: name },
        });
      }
    }

    return this.prisma.brand.update({
      where: { id: brandId },
      data: { name, websiteUrl, supportEmail, logoUrl, statementDescriptor },
    });
  }
}
