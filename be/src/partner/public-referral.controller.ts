import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Controller('public/referral')
export class PublicReferralController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('partner/click')
  @HttpCode(HttpStatus.OK)
  async trackPartnerClick(@Body('partnerCode') partnerCode: string) {
    if (!partnerCode) {
      return { success: false, message: 'partnerCode is required' };
    }
    const business = await this.prisma.business.findUnique({
      where: { partnerCode },
      select: { id: true },
    });
    if (!business) {
      return { success: false, message: 'Partner business not found' };
    }
    await this.prisma.business.update({
      where: { id: business.id },
      data: {
        partnerClicksCount: { increment: 1 },
      },
    });
    return { success: true };
  }

  @Post('affiliate/click')
  @HttpCode(HttpStatus.OK)
  async trackAffiliateClick(
    @Body('partnerCode') partnerCode: string,
    @Body('subdomain') subdomain: string,
  ) {
    if (!partnerCode || !subdomain) {
      return { success: false, message: 'partnerCode and subdomain are required' };
    }

    const affBiz = await this.prisma.business.findUnique({
      where: { partnerCode },
      select: { id: true },
    });
    if (!affBiz) {
      return { success: false, message: 'Affiliate business not found' };
    }

    const storePage = await this.prisma.storePage.findUnique({
      where: { subdomain },
      select: { businessId: true },
    });
    if (!storePage) {
      return { success: false, message: 'Merchant storefront not found' };
    }

    const conn = await this.prisma.affiliateConnection.findFirst({
      where: {
        businessId: storePage.businessId,
        affiliateBusinessId: affBiz.id,
        status: 'ACTIVE',
      },
    });
    if (!conn) {
      return { success: false, message: 'Active affiliate connection not found' };
    }

    await this.prisma.affiliateConnection.update({
      where: { id: conn.id },
      data: {
        clicksCount: { increment: 1 },
      },
    });

    return { success: true };
  }
}
