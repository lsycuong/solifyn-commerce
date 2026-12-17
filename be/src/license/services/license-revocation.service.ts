import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { SvixService } from '../../webhook/svix.service';

@Injectable()
export class LicenseRevocationService {
  constructor(
    public prisma: PrismaService,
    private readonly svixService: SvixService,
  ) {}

  /** Deactivates a license based on a key and instance identifier (Client Deactivation) */
  public async deactivateLicense(
    productId: string,
    key: string,
    instanceId: string,
  ) {
    const license = await (this.prisma as any).license.findFirst({
      where: { key: key.trim().toUpperCase(), productId },
    });

    if (!license) throw new NotFoundException('License not found');

    let instance = await (this.prisma as any).licenseInstance.findFirst({
      where: { licenseId: license.id, instanceId: instanceId },
    });

    if (!instance) {
      instance = await (this.prisma as any).licenseInstance.findFirst({
        where: { licenseId: license.id, id: instanceId },
      });
    }

    if (!instance)
      throw new NotFoundException('Instance not found for this license');

    return (this.prisma as any).licenseInstance.delete({
      where: { id: instance.id },
    });
  }

  /** Hard-revokes all licenses associated with a specific payment */
  public async revokeByPaymentId(paymentId: string) {
    console.log(`[LicenseService] Revoking licenses for payment: ${paymentId}`);

    // 1. Fetch licenses that will be revoked
    const licenses = await (this.prisma as any).license.findMany({
      where: {
        OR: [
          { paymentId: paymentId },
          { payment: { id: paymentId } },
          { payment: { whopId: paymentId } },
        ],
      },
    });

    if (licenses.length === 0) return { count: 0 };

    // 2. Perform database update
    const result = await (this.prisma as any).license.updateMany({
      where: {
        id: { in: licenses.map((l: any) => l.id) },
      },
      data: {
        status: 'REVOKED',
        updatedAt: new Date(),
      },
    });

    // 3. Dispatch license.revoked Svix webhook for each license
    for (const license of licenses) {
      const revokedLicense = {
        ...license,
        status: 'REVOKED',
        updatedAt: new Date(),
      };

      await this.svixService
        .sendMessage(license.businessId, 'license.revoked', {
          id: revokedLicense.id,
          key: revokedLicense.key,
          status: revokedLicense.status,
          businessId: revokedLicense.businessId,
          productId: revokedLicense.productId,
          paymentId: revokedLicense.paymentId || null,
          customerId: revokedLicense.customerId || null,
          activationLimit: revokedLicense.activationLimit,
          activationMessage: revokedLicense.activationMessage,
          expiryHours: revokedLicense.expiryHours,
          expiresAt: revokedLicense.expiresAt,
          createdAt: revokedLicense.createdAt,
          updatedAt: revokedLicense.updatedAt,
        })
        .catch((svixErr) => {
          console.error(
            `[LicenseRevocationService] Failed to send license.revoked webhook via Svix:`,
            svixErr.message,
          );
        });
    }

    return result;
  }

  /** Hard-revokes all licenses associated with a specific membership (subscription) */
  public async revokeByMembershipId(membershipId: string) {
    console.log(
      `[LicenseService] Revoking licenses for membership: ${membershipId}`,
    );

    // First find payments linked to this membership
    const payments = await (this.prisma as any).payment.findMany({
      where: { membershipId },
      select: { whopId: true, id: true },
    });

    const paymentIds = payments
      .map((p: any) => p.whopId)
      .filter(Boolean) as string[];
    const internalIds = payments.map((p: any) => p.id);

    // 1. Fetch licenses that will be revoked
    const licenses = await (this.prisma as any).license.findMany({
      where: {
        OR: [
          { paymentId: { in: paymentIds } },
          { paymentId: { in: internalIds } },
        ],
      },
    });

    if (licenses.length === 0) return { count: 0 };

    // 2. Perform database update
    const result = await (this.prisma as any).license.updateMany({
      where: {
        id: { in: licenses.map((l: any) => l.id) },
      },
      data: {
        status: 'REVOKED',
        updatedAt: new Date(),
      },
    });

    // 3. Dispatch license.revoked Svix webhook for each license
    for (const license of licenses) {
      const revokedLicense = {
        ...license,
        status: 'REVOKED',
        updatedAt: new Date(),
      };

      await this.svixService
        .sendMessage(license.businessId, 'license.revoked', {
          id: revokedLicense.id,
          key: revokedLicense.key,
          status: revokedLicense.status,
          businessId: revokedLicense.businessId,
          productId: revokedLicense.productId,
          paymentId: revokedLicense.paymentId || null,
          customerId: revokedLicense.customerId || null,
          activationLimit: revokedLicense.activationLimit,
          activationMessage: revokedLicense.activationMessage,
          expiryHours: revokedLicense.expiryHours,
          expiresAt: revokedLicense.expiresAt,
          createdAt: revokedLicense.createdAt,
          updatedAt: revokedLicense.updatedAt,
        })
        .catch((svixErr) => {
          console.error(
            `[LicenseRevocationService] Failed to send license.revoked webhook via Svix:`,
            svixErr.message,
          );
        });
    }

    return result;
  }

  /** Suspends (disables) all licenses associated with a specific membership (subscription) */
  public async suspendByMembershipId(membershipId: string) {
    console.log(
      `[LicenseService] Suspending licenses for membership: ${membershipId}`,
    );

    const payments = await (this.prisma as any).payment.findMany({
      where: { membershipId },
      select: { whopId: true, id: true },
    });

    const paymentIds = payments
      .map((p: any) => p.whopId)
      .filter(Boolean) as string[];
    const internalIds = payments.map((p: any) => p.id);

    // 1. Fetch licenses that will be suspended
    const licenses = await (this.prisma as any).license.findMany({
      where: {
        OR: [
          { paymentId: { in: paymentIds } },
          { paymentId: { in: internalIds } },
        ],
        status: { in: ['ACTIVE', 'SOLD'] },
      },
    });

    if (licenses.length === 0) return { count: 0 };

    // 2. Perform database update
    const result = await (this.prisma as any).license.updateMany({
      where: {
        id: { in: licenses.map((l: any) => l.id) },
      },
      data: {
        status: 'DISABLED',
        updatedAt: new Date(),
      },
    });

    // 3. Dispatch license.updated Svix webhook for each license
    for (const license of licenses) {
      const updatedLicense = {
        ...license,
        status: 'DISABLED',
        updatedAt: new Date(),
      };

      await this.svixService
        .sendMessage(license.businessId, 'license.updated', {
          id: updatedLicense.id,
          key: updatedLicense.key,
          status: updatedLicense.status,
          businessId: updatedLicense.businessId,
          productId: updatedLicense.productId,
          paymentId: updatedLicense.paymentId || null,
          customerId: updatedLicense.customerId || null,
          activationLimit: updatedLicense.activationLimit,
          activationMessage: updatedLicense.activationMessage,
          expiryHours: updatedLicense.expiryHours,
          expiresAt: updatedLicense.expiresAt,
          createdAt: updatedLicense.createdAt,
          updatedAt: updatedLicense.updatedAt,
        })
        .catch((svixErr) => {
          console.error(
            `[LicenseRevocationService] Failed to send license.updated (suspended) webhook via Svix:`,
            svixErr.message,
          );
        });
    }

    return result;
  }

  /** Resumes (activates) all licenses associated with a specific membership (subscription) */
  public async resumeByMembershipId(membershipId: string) {
    console.log(
      `[LicenseService] Resuming licenses for membership: ${membershipId}`,
    );

    const payments = await (this.prisma as any).payment.findMany({
      where: { membershipId },
      select: { whopId: true, id: true },
    });

    const paymentIds = payments
      .map((p: any) => p.whopId)
      .filter(Boolean) as string[];
    const internalIds = payments.map((p: any) => p.id);

    // 1. Fetch licenses that will be resumed (only search for currently DISABLED ones)
    const licenses = await (this.prisma as any).license.findMany({
      where: {
        OR: [
          { paymentId: { in: paymentIds } },
          { paymentId: { in: internalIds } },
        ],
        status: 'DISABLED',
      },
    });

    if (licenses.length === 0) return { count: 0 };

    // 2. Perform database update
    const result = await (this.prisma as any).license.updateMany({
      where: {
        id: { in: licenses.map((l: any) => l.id) },
      },
      data: {
        status: 'ACTIVE',
        updatedAt: new Date(),
      },
    });

    // 3. Dispatch license.updated Svix webhook for each license
    for (const license of licenses) {
      const updatedLicense = {
        ...license,
        status: 'ACTIVE',
        updatedAt: new Date(),
      };

      await this.svixService
        .sendMessage(license.businessId, 'license.updated', {
          id: updatedLicense.id,
          key: updatedLicense.key,
          status: updatedLicense.status,
          businessId: updatedLicense.businessId,
          productId: updatedLicense.productId,
          paymentId: updatedLicense.paymentId || null,
          customerId: updatedLicense.customerId || null,
          activationLimit: updatedLicense.activationLimit,
          activationMessage: updatedLicense.activationMessage,
          expiryHours: updatedLicense.expiryHours,
          expiresAt: updatedLicense.expiresAt,
          createdAt: updatedLicense.createdAt,
          updatedAt: updatedLicense.updatedAt,
        })
        .catch((svixErr) => {
          console.error(
            `[LicenseRevocationService] Failed to send license.updated (resumed) webhook via Svix:`,
            svixErr.message,
          );
        });
    }

    return result;
  }
}
