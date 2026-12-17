import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma.service';

@Injectable()
export class LicenseValidationService {
  constructor(public prisma: PrismaService) { }

  /** Verifies a license key for a specific product */
  async verifyLicense(
    productId: string | undefined,
    key: string,
    paymentId?: string,
  ) {
    const cleanProductId =
      productId === 'undefined' || productId === 'null' || !productId
        ? undefined
        : productId;
    console.log('[VerifyLicense] Request:', {
      productId,
      cleanProductId,
      key,
      paymentId,
    });

    let paymentRecord: any = null;

    if (paymentId) {
      paymentRecord = await (this.prisma as any).payment.findFirst({
        where: {
          OR: [{ id: paymentId }, { whopId: paymentId }],
        },
        select: { licenseKey: true, id: true, whopId: true },
      });

      console.log('[VerifyLicense] Found Payment:', paymentRecord);

      if (
        paymentRecord &&
        paymentRecord.licenseKey &&
        paymentRecord.licenseKey.trim().toUpperCase() !==
        key.trim().toUpperCase()
      ) {
        throw new BadRequestException(
          'License key does not match the one associated with this payment.',
        );
      }
    }

    const whereClause: any = {
      key: key.trim().toUpperCase(),
      status: { in: ['ACTIVE', 'SOLD'] },
    };

    let isCrossReferenced = false;
    if (
      paymentRecord &&
      paymentRecord.licenseKey &&
      paymentRecord.licenseKey.trim().toUpperCase() === key.trim().toUpperCase()
    ) {
      isCrossReferenced = true;
    }

    if (paymentId) {
      if (isCrossReferenced) {
        whereClause.OR = [
          { paymentId: paymentRecord?.whopId },
          { paymentId: paymentRecord?.id },
          { paymentId: null },
        ];
      } else {
        whereClause.OR = [
          { paymentId: paymentRecord?.id },
          { paymentId: paymentRecord?.whopId },
          { payment: { id: paymentRecord?.id || paymentId } },
        ];
      }
    } else if (cleanProductId && cleanProductId !== '__bypass__') {
      whereClause.OR = [
        { productId: cleanProductId },
        { product: { whopId: cleanProductId } },
      ];
    }

    const license = await (this.prisma as any).license.findFirst({
      where: whereClause,
      include: {
        product: true,
        instances: true,
      },
    });

    if (!license) {
      throw new NotFoundException('Invalid license key or code.');
    }

    if (license.downloadLimit !== null && license.downloadLimit !== undefined) {
      if ((license.downloadCount ?? 0) >= license.downloadLimit) {
        throw new BadRequestException(
          'Download limit reached for this license.',
        );
      }
    }

    if (license.expiryHours !== null && license.expiryHours > 0) {
      const expirationDate = new Date(
        license.createdAt.getTime() + license.expiryHours * 60 * 60 * 1000,
      );
      if (new Date() > expirationDate) {
        throw new BadRequestException(
          'This license key has expired (relative time reached).',
        );
      }
    }

    if (license.expiresAt !== null && license.expiresAt !== undefined) {
      if (new Date() > license.expiresAt) {
        throw new BadRequestException(
          'This license key has expired (fixed date reached).',
        );
      }
    }

    return {
      ...license,
      product: license.product,
    };
  }
}
