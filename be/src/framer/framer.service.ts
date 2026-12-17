import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateFramerTemplateDto } from './dto/create-framer-template.dto';
import { UpdateFramerTemplateDto } from './dto/update-framer-template.dto';

@Injectable()
export class FramerService {
  constructor(private readonly prisma: PrismaService) {}

  async createTemplate(businessId: string, dto: CreateFramerTemplateDto) {
    return this.prisma.framerTemplate.create({
      data: {
        businessId,
        name: dto.name,
        remixLink: dto.remixLink,
        description: dto.description,
      },
    });
  }

  async listTemplates(businessId: string) {
    return this.prisma.framerTemplate.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTemplate(id: string, businessId: string) {
    const template = await this.prisma.framerTemplate.findFirst({
      where: { id, businessId },
    });
    if (!template) {
      throw new NotFoundException('Framer template not found.');
    }
    return template;
  }

  async updateTemplate(id: string, businessId: string, dto: UpdateFramerTemplateDto) {
    await this.getTemplate(id, businessId);
    return this.prisma.framerTemplate.update({
      where: { id },
      data: {
        name: dto.name,
        remixLink: dto.remixLink,
        description: dto.description,
      },
    });
  }

  async deleteTemplate(id: string, businessId: string) {
    await this.getTemplate(id, businessId);
    return this.prisma.framerTemplate.delete({
      where: { id },
    });
  }

  async resolveRemixLink(grantId: string): Promise<string> {
    const grant = await this.prisma.entitlementGrant.findUnique({
      where: { id: grantId },
      include: { framerTemplate: true },
    });

    if (!grant || grant.type !== 'FRAMER') {
      throw new NotFoundException('Entitlement grant not found.');
    }

    if (!grant.framerTemplate) {
      throw new NotFoundException('Framer template not found.');
    }

    const metadata = (grant.metadata as Record<string, any>) || {};
    if (metadata.usedAt) {
      throw new BadRequestException('This Framer remix link has already been used.');
    }

    // Mark as used
    metadata.usedAt = new Date().toISOString();
    await this.prisma.entitlementGrant.update({
      where: { id: grantId },
      data: {
        metadata,
        status: 'delivered',
      },
    });

    return grant.framerTemplate.remixLink;
  }
}
