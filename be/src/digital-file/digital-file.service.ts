import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class DigitalFileService {
  constructor(private prisma: PrismaService) {}

  async create(
    userId: string,
    data: { name: string; url: string; size: number; type: string },
  ) {
    // We need the businessId associated with this user
    const business = await this.prisma.business.findFirst({
      where: { userId },
    });

    if (!business) {
      throw new Error('Business not found for this user');
    }

    return (this.prisma as any).digitalFile.create({
      data: {
        ...data,
        businessId: business.id,
      },
    });
  }

  async findAll(userId: string) {
    const business = await this.prisma.business.findFirst({
      where: { userId },
    });

    if (!business) return [];

    return (this.prisma as any).digitalFile.findMany({
      where: { businessId: business.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async remove(userId: string, id: string) {
    const business = await this.prisma.business.findFirst({
      where: { userId },
    });

    if (!business) throw new Error('Business not found');

    return (this.prisma as any).digitalFile.delete({
      where: {
        id,
        businessId: business.id,
      },
    });
  }
}

