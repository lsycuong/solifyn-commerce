import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { generateId } from '../../utils/crypto';
import { LicenseValidationService } from './license-validation.service';

@Injectable()
export class LicenseInstanceService {
  constructor(
    public prisma: PrismaService,
    private licenseValidation: LicenseValidationService,
  ) {}

  /** Activates a license for a specific instance */
  async activateLicenseWithInstance(
    productId: string,
    key: string,
    instanceData: {
      instanceName?: string;
      instanceId?: string;
      ipAddress?: string;
    },
    paymentId?: string,
  ) {
    const license = await this.licenseValidation.verifyLicense(
      productId,
      key,
      paymentId,
    );

    if (license.activationLimit !== null && license.activationLimit > 0) {
      const currentActivations = await this.prisma.licenseInstance.count({
        where: { licenseId: license.id },
      });

      if (instanceData.instanceId) {
        let existing: any = await this.prisma.licenseInstance.findUnique({
          where: { instanceId: instanceData.instanceId },
        });

        if (!existing) {
          existing = await this.prisma.licenseInstance.findUnique({
            where: { id: instanceData.instanceId },
          });
        }

        if (existing && existing.licenseId === license.id) {
          const [updatedInstance] = await this.prisma.$transaction([
            (this.prisma as any).licenseInstance.update({
              where: { id: existing.id },
              data: { lastSeenAt: new Date() },
              include: {
                license: {
                  include: {
                    product: true,
                    business: { select: { whopId: true } },
                    customer: true,
                  },
                },
              },
            }),
            (this.prisma as any).license.update({
              where: { id: license.id },
              data: { downloadCount: { increment: 1 } },
            }),
          ]);
          return this.formatLicenseInstance(updatedInstance);
        } else if (existing) {
          throw new BadRequestException(
            'This device is already linked to another license.',
          );
        }
      }

      if (currentActivations >= license.activationLimit) {
        throw new BadRequestException(
          `Activation limit reached (${license.activationLimit}). Please deactivate an old instance first.`,
        );
      }
    }

    const newInstanceId = generateId('inc');
    const [instance] = await this.prisma.$transaction([
      (this.prisma as any).licenseInstance.create({
        data: {
          id: newInstanceId,
          licenseId: license.id,
          instanceName: instanceData.instanceName,
          instanceId: instanceData.instanceId || newInstanceId,
          ipAddress: instanceData.ipAddress,
        },
        include: {
          license: {
            include: {
              product: true,
              business: { select: { whopId: true } },
              customer: true,
            },
          },
        },
      }),
      (this.prisma as any).license.update({
        where: { id: license.id },
        data: { downloadCount: { increment: 1 } },
      }),
    ]);

    return this.formatLicenseInstance(instance);
  }

  /** Gets all instances for a license */
  async getLicenseInstances(licenseId: string, businessId?: string) {
    const license = await this.prisma.license.findUnique({
      where: { id: licenseId },
      select: { businessId: true },
    });
    if (!license) throw new NotFoundException('License not found');
    if (businessId && license.businessId && license.businessId !== businessId) {
      throw new NotFoundException('License not found or unauthorized');
    }

    return this.prisma.licenseInstance.findMany({
      where: { licenseId },
      orderBy: { activatedAt: 'desc' },
    });
  }

  /** Deactivates/removes an instance */
  async deactivateInstance(instanceId: string, licenseId?: string) {
    let instance: any = await this.prisma.licenseInstance.findUnique({
      where: { instanceId: instanceId },
    });

    if (!instance) {
      instance = await this.prisma.licenseInstance.findUnique({
        where: { id: instanceId },
      });
    }

    if (!instance) {
      throw new NotFoundException('License instance not found');
    }

    if (licenseId && instance.licenseId !== licenseId) {
      throw new BadRequestException(
        'This instance does not belong to the provided license key.',
      );
    }

    return this.prisma.licenseInstance.delete({ where: { id: instance.id } });
  }

  /** Gets a specific license instance */
  async getLicenseInstance(instanceId: string, businessId: string) {
    const instance = await this.prisma.licenseInstance.findUnique({
      where: { id: instanceId },
      include: { license: { select: { businessId: true } } },
    });
    if (!instance) throw new NotFoundException('License instance not found');
    if (
      (instance as any).license?.businessId &&
      (instance as any).license.businessId !== businessId
    ) {
      throw new NotFoundException('License instance not found or unauthorized');
    }
    const { license: _lic, ...rest } = instance as any;
    return rest;
  }

  /** Updates a specific license instance */
  async updateLicenseInstance(
    instanceId: string,
    businessId: string,
    data: any,
  ) {
    const instance = await this.getLicenseInstance(instanceId, businessId);
    if (!instance) throw new NotFoundException('License instance not found');

    return this.prisma.licenseInstance.update({
      where: { id: instanceId },
      data: {
        instanceName:
          data.instanceName !== undefined ? data.instanceName : undefined,
        ipAddress: data.ipAddress !== undefined ? data.ipAddress : undefined,
      },
    });
  }

  /** Formats a license instance into the standard response shape */
  private async formatLicenseInstance(instance: any) {
    let customerData: any = null;
    const customer = instance.license?.customer;
    if (customer) {
      customerData = {
        customer_id: customer.id,
        email: customer.email,
        name: customer.name || null,
        metadata: customer.metadata || {},
        phone_number: customer.phone || null,
      };
    } else if (instance.license?.customerEmail) {
      customerData = {
        customer_id: null,
        email: instance.license.customerEmail,
        name: null,
        metadata: {},
        phone_number: null,
      };
    }

    return {
      id: instance.id,
      name: instance.instanceName || '',
      license_key_id: instance.licenseId,
      business_id:
        instance.license?.business?.whopId ??
        instance.license?.businessId ??
        null,
      created_at: instance.activatedAt || instance.createdAt,
      customer: customerData,
      product: {
        product_id:
          instance.license?.product?.id ?? instance.license?.productId ?? null,
        name: instance.license?.product?.name ?? null,
      },
    };
  }
}
