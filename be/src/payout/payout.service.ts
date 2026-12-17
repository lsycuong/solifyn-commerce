import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { WhopService } from '../whop/whop.service';

@Injectable()
export class PayoutService {
  constructor(
    private prisma: PrismaService,
    private whopService: WhopService,
  ) {}

  private async getActiveBusiness(userId: string, businessId: string) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId, userId },
    });
    if (!business)
      throw new NotFoundException('Business not found or unauthorized');

    const isLive = process.env.NODE_ENV === 'production';
    return { business, isLive };
  }

  async findAll(userId: string, businessId: string, query: any) {
    const { business, isLive } = await this.getActiveBusiness(
      userId,
      businessId,
    );
    if (!business.whopApiKey) return { items: [], total_count: 0 };

    return this.whopService.listWithdrawals(
      business.whopApiKey,
      business.whopId,
      isLive,
      query,
    );
  }

  async createWithdrawal(userId: string, businessId: string, data: any) {
    const { business, isLive } = await this.getActiveBusiness(
      userId,
      businessId,
    );
    if (!business.whopApiKey)
      throw new NotFoundException('Whop API key not configured');

    return this.whopService.createWithdrawal(business.whopApiKey, isLive, {
      ...data,
      company_id: business.whopId,
    });
  }

  async getPayoutMethods(userId: string, businessId: string, query: any) {
    const { business, isLive } = await this.getActiveBusiness(
      userId,
      businessId,
    );
    if (!business.whopApiKey) return { data: [] };

    return this.whopService.listPayoutMethods(
      business.whopApiKey,
      business.whopId,
      isLive,
      query,
    );
  }

  async getVerifications(userId: string, businessId: string, query: any) {
    const { business, isLive } = await this.getActiveBusiness(
      userId,
      businessId,
    );
    if (!business.whopApiKey) return { data: [] };

    // We need the payout_account_id. This is usually in the company details.
    // If we don't have it saved, we fetch company details first.
    const company = await this.whopService.retrieveCompany(
      business.whopId,
      business.whopApiKey,
      isLive,
    );
    const payoutAccountId = company.payout_account?.id;

    if (!payoutAccountId) return { data: [] };

    return this.whopService.listVerifications(
      business.whopApiKey,
      payoutAccountId,
      isLive,
      query,
    );
  }

  async getPayoutAccount(userId: string, businessId: string) {
    const { business, isLive } = await this.getActiveBusiness(
      userId,
      businessId,
    );
    if (!business.whopApiKey) return null;

    const company = await this.whopService.retrieveCompany(
      business.whopId,
      business.whopApiKey,
      isLive,
    );
    const payoutAccountId = company.payout_account?.id;

    if (!payoutAccountId) return null;

    return this.whopService.retrievePayoutAccount(
      payoutAccountId,
      business.whopApiKey,
      isLive,
    );
  }

  async getAccessToken(userId: string, businessId: string) {
    const { business, isLive } = await this.getActiveBusiness(
      userId,
      businessId,
    );
    if (!business.whopApiKey)
      throw new NotFoundException('Whop API key not configured');

    return this.whopService.createAccessToken(business.whopApiKey, isLive, {
      company_id: business.whopId,
    });
  }

  async getAccountLink(
    userId: string,
    businessId: string,
    useCase: 'account_onboarding' | 'payouts_portal',
  ) {
    const { business, isLive } = await this.getActiveBusiness(
      userId,
      businessId,
    );
    if (!business.whopApiKey)
      throw new NotFoundException('Whop API key not configured');

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    return this.whopService.createAccountLink(business.whopApiKey, isLive, {
      company_id: business.whopId,
      refresh_url: `${appUrl}/payouts`,
      return_url: `${appUrl}/payouts`,
      use_case: useCase,
    });
  }
}

