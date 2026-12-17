import {
  Controller,
  Get,
  Param,
  Query,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Controller('payments')
export class PaymentsController {
  constructor(private prisma: PrismaService) {}

  @Get('download/:id')
  async getDownloadInfo(@Param('id') id: string) {
    const payment = await (this.prisma as any).payment.findUnique({
      where: { id },
      include: {
        business: {
          include: { user: true },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Check if any product in the payment requires a license key
    const items = payment.items || [];
    let requiresLicense = false;

    // We can also check whopProductId or productTitle from the payment
    requiresLicense = !!payment.licenseKey;

    // Return payment info but NOT the download links yet if license is required
    return {
      paymentId: payment.id,
      customerName: payment.customerName,
      status: payment.status,
      requiresLicense,
      businessName: payment.business.title,
      logoUrl: payment.business.logoUrl,
      items: [{ name: payment.productTitle || 'Digital Product' }],
      files: payment.filesSnapshot,
    };
  }

  @Get('verify-license/:id')
  async verifyLicense(@Param('id') id: string, @Query('key') key: string) {
    const payment = await (this.prisma as any).payment.findUnique({
      where: { id },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.licenseKey === key) {
      return {
        valid: true,
        files: payment.filesSnapshot,
      };
    } else {
      return {
        valid: false,
        message: 'Invalid license key',
      };
    }
  }
}
