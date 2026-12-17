import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { WhopService } from '../../whop/whop.service';
import axios from 'axios';

@Injectable()
export class UserCoreService {
  constructor(
    public prisma: PrismaService,
    private whopService: WhopService,
  ) {}

  enrichUserData(user: any, activeBusinessId?: string) {
    if (!user) return null;

    const activeBusiness =
      (user.businesses || []).find((b: any) => b.id === activeBusinessId) ||
      (user.businesses || [])[0];

    const storePage = (activeBusiness?.storePages || [])[0];
    const subdomain = storePage?.subdomain || 'store';
    const storeName =
      storePage?.storeName || activeBusiness?.title || 'Untitled Store';

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safe } = user;

    const primaryBrand = activeBusiness
      ? (activeBusiness.brands || []).find((b: any) => b.isPrimary) ||
        (activeBusiness.brands || [])[0]
      : null;
    const statementDescriptor = primaryBrand?.statementDescriptor || '';

    const sanitizedBusinesses = (user.businesses || []).map((b: any) => {
      const bPrimaryBrand =
        (b.brands || []).find((br: any) => br.isPrimary) || (b.brands || [])[0];
      const { whopApiKey, whopWebhookSecret, ...rest } = b;
      return { ...rest, logoUrl: bPrimaryBrand?.logoUrl };
    });

    return {
      ...safe,
      subdomain,
      storeName,
      defaultCurrency: activeBusiness?.defaultCurrency || 'USD',
      businessTitle: activeBusiness?.title || '',
      statementDescriptor,
      whopId: activeBusiness?.whopId,
      hasApiKeys: !!activeBusiness?.whopApiKey,
      plan: activeBusiness?.plan || 'STARTER',
      applicationFeePercent: activeBusiness?.applicationFeePercent !== undefined ? Number(activeBusiness.applicationFeePercent) : 0.026,
      applicationFeeFlat: activeBusiness?.applicationFeeFlat !== undefined ? Number(activeBusiness.applicationFeeFlat) / 100 : 0.35,
      businesses: sanitizedBusinesses,
      activeBusinessId: activeBusiness?.id || null,
      businessAvatarUrl: primaryBrand?.logoUrl,
      socialLinks: activeBusiness?.socialLinks || [],
      pageTitle: storePage?.pageTitle,
      seoDescription: storePage?.seoDescription,
      seoImage: storePage?.seoImage,
      faviconUrl: storePage?.faviconUrl,
      googleAnalyticsId: storePage?.googleAnalyticsId,
      googleTagManagerId: storePage?.googleTagManagerId,
      metaPixelId: storePage?.metaPixelId,
      storeAvatarUrl: storePage?.avatarUrl,
      bannerUrl: storePage?.bannerUrl,
      logoUrl: primaryBrand?.logoUrl,
      notifyOnSuccess: activeBusiness ? activeBusiness.notifyOnSuccess : true,
      sendLicenseKeyEmail: activeBusiness ? activeBusiness.sendLicenseKeyEmail : true,
      sendDigitalFileEmail: activeBusiness ? activeBusiness.sendDigitalFileEmail : true,
      notifyOnSubscriptionPlanChanged: activeBusiness ? activeBusiness.notifyOnSubscriptionPlanChanged : true,
      notifyOnSubscriptionSetToCancel: activeBusiness ? activeBusiness.notifyOnSubscriptionSetToCancel : true,
      notifyOnSubscriptionCancelled: activeBusiness ? activeBusiness.notifyOnSubscriptionCancelled : true,
      notifyOnRefundSuccessful: activeBusiness ? activeBusiness.notifyOnRefundSuccessful : true,
      notifyOnPaymentFailed: activeBusiness ? activeBusiness.notifyOnPaymentFailed : true,
      notifyOnSubscriptionRenewalFailed: activeBusiness ? activeBusiness.notifyOnSubscriptionRenewalFailed : true,
      notifyOnSubscriptionTrialEnding: activeBusiness ? activeBusiness.notifyOnSubscriptionTrialEnding : true,
      notifyOnSubscriptionPaused: activeBusiness ? activeBusiness.notifyOnSubscriptionPaused : true,
    };
  }

  async getUserById(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
    });
  }

  async getUserForAuth(userId: string, activeBusinessId?: string) {
    const user = await (this.prisma.user as any).findUnique({
      where: { id: userId },
      include: {
        businesses: {
          include: { storePages: true, brands: true },
        },
      } as any,
    });

    if (!user) return null;

    // Fetch businesses where the user is an active team member and NOT the owner (to avoid duplicates)
    const teamBusinesses = await (this.prisma.business as any).findMany({
      where: {
        ownerUserId: { not: userId },
        team: {
          members: {
            some: {
              userId: userId,
              status: 'active',
            },
          },
        },
      },
      include: {
        storePages: true,
        brands: true,
      },
    });

    // Merge team businesses into user.businesses
    user.businesses = [
      ...(user.businesses || []),
      ...teamBusinesses,
    ];

    if (activeBusinessId) {
      // Validate and repair webhook ONLY if the user is the owner (since they have permissions)
      const isActiveBizOwner = user.businesses.some(
        (b: any) => b.id === activeBusinessId && b.ownerUserId === userId
      );
      if (isActiveBizOwner) {
        this.validateAndRepairWebhook(userId, activeBusinessId).catch((err) =>
          console.error(
            '[UserCoreService] Background Webhook Repair Error:',
            err,
          ),
        );
      }
    }

    return this.enrichUserData(user, activeBusinessId);
  }

  async validateAndRepairWebhook(userId: string, businessId: string) {
    const business = await (this.prisma.business as any).findUnique({
      where: { id: businessId, userId },
    });

    if (!business || !business.whopApiKey || !business.whopId) return;

    const isLive = process.env.NODE_ENV === 'production';
    let needsRepair = false;

    try {
      if (!business.whopWebhookId) {
        // No webhook ID at all — must create
        needsRepair = true;
      } else if (!business.whopWebhookSecret) {
        // Webhook ID exists but secret was lost (data loss scenario)
        // Try to re-retrieve the webhook to confirm it still exists on Whop
        await this.whopService.retrieveWebhook(
          business.whopWebhookId,
          business.whopApiKey,
          isLive,
        );
        // Whether or not it exists on Whop, we have no secret — we must recreate
        // to obtain a fresh webhook_secret. Whop does not expose the secret again
        // after initial creation, so the only fix is to create a new one.
        needsRepair = true;
      } else {
        // ID and secret are present — verify the webhook still exists on Whop
        const webhook = await this.whopService.retrieveWebhook(
          business.whopWebhookId,
          business.whopApiKey,
          isLive,
        );
        if (!webhook) needsRepair = true;
      }
    } catch (error: any) {
      // Whop Sandbox API is temporarily down/unavailable (e.g. 503, 502, 500, network error)
      // Log a clean warning and abort the repair process to prevent flooding error logs or creating duplicates
      console.warn(
        `[UserCoreService] Whop API sandbox is temporarily unavailable (${error.message || error}). Skipping webhook validation.`,
      );
      return;
    }

    if (needsRepair) {
      const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
      const webhookUrl = `${backendUrl}/webhook?businessId=${business.id}`;
      try {
        const newWebhook = await this.whopService.createWebhook(
          webhookUrl,
          business.whopApiKey,
          isLive,
          business.whopId,
        );
        await (this.prisma.business as any).update({
          where: { id: business.id },
          data: {
            whopWebhookId: newWebhook.id,
            whopWebhookSecret: newWebhook.webhook_secret,
          },
        });
        console.log(
          `[UserCoreService] Webhook repaired for business ${businessId}. New ID: ${newWebhook.id}`,
        );
      } catch (error: any) {
        if (error.status === 503 || error.status === 502 || error.status === 504 || error.status === 500) {
          console.warn(
            `[UserCoreService] Failed to auto-repair webhook because Whop API is temporarily unavailable (${error.message}). Will retry on next auth.`,
          );
        } else {
          console.error(
            `[UserCoreService] Failed to auto-repair webhook:`,
            error,
          );
        }
      }
    }
  }

  async getUserBySubdomain(subdomain: string) {
    const storePage = await (this.prisma.storePage as any).findUnique({
      where: { subdomain },
      include: {
        business: {
          include: {
            user: {
              include: {
                businesses: { include: { storePages: true } },
              },
            },
            affiliatePrograms: {
              where: { isActive: true },
              include: {
                product: { select: { id: true, name: true, price: true, imageUrl: true } },
                collection: { select: { id: true, name: true, imageUrl: true } },
              },
            },
          },
        },
      },
    });

    if (!storePage) return null;

    const [products, communityPosts] = await Promise.all([
      this.prisma.product.findMany({
        where: { businessId: storePage.businessId, status: 'ACTIVE' },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.communityPost.findMany({
        where: { businessId: storePage.businessId },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const enrichedUser = this.enrichUserData(
      storePage.business.user,
      storePage.businessId,
    );

    if (storePage && storePage.business) {
      delete storePage.business.whopApiKey;
      delete storePage.business.whopWebhookSecret;
      if (storePage.business.user?.businesses) {
        storePage.business.user.businesses =
          storePage.business.user.businesses.map((b: any) => {
            const { whopApiKey, whopWebhookSecret, ...rest } = b;
            return rest;
          });
      }
    }

    return {
      ...enrichedUser,
      storePage,
      products,
      communityPosts,
      avatarUrl: storePage.avatarUrl,
      bannerUrl: storePage.bannerUrl,
      socialLinks: storePage.business.socialLinks,
    };
  }

  async getMyTheme(userId: string, businessId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) return null;
    const storePage = await (this.prisma.storePage as any).findUnique({
      where: { businessId },
    });
    return { ...user, storePage };
  }

  async getStats(businessId: string) {
    if (!businessId)
      return { revenue: 0, orders: 0, products: 0, recentTransactions: [] };

    const [ordersCount, productsCount, transactions] = await Promise.all([
      (this.prisma as any).payment.count({ where: { businessId } }),
      this.prisma.product.count({ where: { businessId } }),
      (this.prisma as any).payment.findMany({
        where: { businessId },
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const totalRevenue = transactions.reduce(
      (acc: number, curr: any) =>
          acc + Number(curr.usdTotal || curr.amount || 0),
      0,
    );

    return {
      revenue: totalRevenue,
      orders: ordersCount,
      products: productsCount,
      recentTransactions: transactions,
    };
  }

  async getAllUsers() {
    const users = await (this.prisma.user as any).findMany({
      include: { businesses: { include: { storePages: true } } },
    });
    return users
      .map((m: any) => this.enrichUserData(m))
      .filter(Boolean);
  }

  triggerRevalidation(subdomain: string) {
    try {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      axios
        .post(`${frontendUrl}/api/revalidate?tag=products-${subdomain}`)
        .catch(() => {});
      axios
        .post(`${frontendUrl}/api/revalidate?tag=user-${subdomain}`)
        .catch(() => {});
    } catch (e) {}
  }
}
