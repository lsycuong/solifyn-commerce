import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { WhopService } from '../whop/whop.service';
import { UserCoreService } from '../user/services/user-core.service';
import { ALL_EVENT_KEYS } from '../notification/notification-email.service';

@Injectable()
export class BusinessService {
  constructor(
    public prisma: PrismaService,
    private whopService: WhopService,
    private userCore: UserCoreService,
  ) {}

  async updateStorePage(userId: string, businessId: string, data: any) {
    if (!businessId)
      throw new BadRequestException('Business context is required');
    const { config, avatarUrl, bannerUrl } = data;

    const result = await (this.prisma.storePage as any).upsert({
      where: { businessId },
      update: {
        ...(config ? { config } : {}),
        ...(avatarUrl ? { avatarUrl } : {}),
        ...(bannerUrl ? { bannerUrl } : {}),
      },
      create: { businessId, config: config || {}, avatarUrl, bannerUrl },
    });

    if (result?.subdomain)
      this.userCore.triggerRevalidation(result.subdomain);
    return result;
  }

  async updateUserSettings(id: string, businessId: string, data: any) {
    const {
      subdomain,
      storeName,
      socialLinks,
      pageTitle,
      seoDescription,
      seoImage,
      faviconUrl,
      googleAnalyticsId,
      googleTagManagerId,
      metaPixelId,
      logoUrl,
      businessTitle,
      statementDescriptor,
      defaultCurrency,

      notifyOnSuccess,
      sendLicenseKeyEmail,
      sendDigitalFileEmail,
      notifyOnSubscriptionPlanChanged,
      notifyOnSubscriptionSetToCancel,
      notifyOnSubscriptionCancelled,
      notifyOnRefundSuccessful,
      notifyOnPaymentFailed,
      notifyOnSubscriptionRenewalFailed,
      notifyOnSubscriptionTrialEnding,
      notifyOnSubscriptionPaused,

      ...userData
    } = data;

    const allowedUserFields = [
      'email',
      'firstName',
      'lastName',
      'avatarUrl',
      'role',
      'isOnboarded',
      'googleId',
      'githubId',
    ];

    const cleanUserData: any = {};
    for (const key of allowedUserFields) {
      if (userData[key] !== undefined)
        cleanUserData[key] = userData[key];
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: cleanUserData,
    });

    if (businessId) {
      let primaryBrand = await this.prisma.brand.findFirst({
        where: { businessId, isPrimary: true },
      });

      if (!primaryBrand) {
        const firstBrand = await this.prisma.brand.findFirst({
          where: { businessId },
        });
        if (firstBrand) {
          primaryBrand = await this.prisma.brand.update({
            where: { id: firstBrand.id },
            data: { isPrimary: true },
          });
        } else {
          primaryBrand = await this.prisma.brand.create({
            data: {
              name: businessTitle || storeName || 'Primary Brand',
              userId: id,
              businessId,
              isPrimary: true,
            },
          });
        }
      }

      const brandUpdate: any = {};
      if (businessTitle !== undefined && businessTitle !== primaryBrand.name)
        brandUpdate.name = businessTitle;
      if (logoUrl !== undefined && logoUrl !== primaryBrand.logoUrl)
        brandUpdate.logoUrl = logoUrl;
      if (
        statementDescriptor !== undefined &&
        statementDescriptor !== primaryBrand.statementDescriptor
      ) {
        brandUpdate.statementDescriptor = statementDescriptor;
      }
      if (Object.keys(brandUpdate).length > 0) {
        await this.prisma.brand.update({
          where: { id: primaryBrand.id },
          data: brandUpdate,
        });
      }

      const business = await this.prisma.business.findUnique({
        where: { id: businessId },
      });

      if (
        business &&
        businessTitle !== undefined &&
        businessTitle !== business.title
      ) {
        if (business.whopApiKey && business.whopId) {
          try {
            const isLive = process.env.NODE_ENV === 'production';
            await this.whopService.updateCompany(
              business.whopId,
              business.whopApiKey,
              isLive,
              { title: businessTitle },
            );
          } catch (e: any) {
            console.error(
              '[BusinessService] Failed to update company on Whop:',
              e.message,
            );
          }
        }
        await this.prisma.business.update({
          where: { id: businessId },
          data: { title: businessTitle },
        });
      }

      const businessUpdate: any = {};
      if (socialLinks !== undefined) businessUpdate.socialLinks = socialLinks;
      if (defaultCurrency !== undefined)
        businessUpdate.defaultCurrency = defaultCurrency;
      if (notifyOnSuccess !== undefined) businessUpdate.notifyOnSuccess = notifyOnSuccess;
      if (sendLicenseKeyEmail !== undefined) businessUpdate.sendLicenseKeyEmail = sendLicenseKeyEmail;
      if (sendDigitalFileEmail !== undefined) businessUpdate.sendDigitalFileEmail = sendDigitalFileEmail;
      if (notifyOnSubscriptionPlanChanged !== undefined) businessUpdate.notifyOnSubscriptionPlanChanged = notifyOnSubscriptionPlanChanged;
      if (notifyOnSubscriptionSetToCancel !== undefined) businessUpdate.notifyOnSubscriptionSetToCancel = notifyOnSubscriptionSetToCancel;
      if (notifyOnSubscriptionCancelled !== undefined) businessUpdate.notifyOnSubscriptionCancelled = notifyOnSubscriptionCancelled;
      if (notifyOnRefundSuccessful !== undefined) businessUpdate.notifyOnRefundSuccessful = notifyOnRefundSuccessful;
      if (notifyOnPaymentFailed !== undefined) businessUpdate.notifyOnPaymentFailed = notifyOnPaymentFailed;
      if (notifyOnSubscriptionRenewalFailed !== undefined) businessUpdate.notifyOnSubscriptionRenewalFailed = notifyOnSubscriptionRenewalFailed;
      if (notifyOnSubscriptionTrialEnding !== undefined) businessUpdate.notifyOnSubscriptionTrialEnding = notifyOnSubscriptionTrialEnding;
      if (notifyOnSubscriptionPaused !== undefined) businessUpdate.notifyOnSubscriptionPaused = notifyOnSubscriptionPaused;

      if (Object.keys(businessUpdate).length > 0) {
        await this.prisma.business.update({
          where: { id: businessId },
          data: businessUpdate,
        });
      }

      const storePageUpdate: any = {};
      if (subdomain) {
        let sub = subdomain
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '');
        
        const RESERVED_SUBDOMAINS = new Set([
          'dashboard',
          'app',
          'api',
          'sandbox-api',
          'test',
          'live',
          'checkout',
          'embed',
          'solifyn',
          'mail'
        ]);

        if (!sub || RESERVED_SUBDOMAINS.has(sub)) {
          sub = `${sub || 'store'}-shop`;
        }

        let uniqueSub = sub;
        let counter = 1;
        while (
          RESERVED_SUBDOMAINS.has(uniqueSub) ||
          (await (this.prisma.storePage as any).findFirst({
            where: {
              subdomain: uniqueSub,
              businessId: { not: businessId },
            },
          }))
        ) {
          uniqueSub = `${sub}-${counter}`;
          counter++;
        }
        storePageUpdate.subdomain = uniqueSub;
      }
      if (storeName) storePageUpdate.storeName = storeName;
      if (pageTitle !== undefined) storePageUpdate.pageTitle = pageTitle;
      if (seoDescription !== undefined)
        storePageUpdate.seoDescription = seoDescription;
      if (seoImage !== undefined) storePageUpdate.seoImage = seoImage;
      if (faviconUrl !== undefined) storePageUpdate.faviconUrl = faviconUrl;
      if (googleAnalyticsId !== undefined)
        storePageUpdate.googleAnalyticsId = googleAnalyticsId;
      if (googleTagManagerId !== undefined)
        storePageUpdate.googleTagManagerId = googleTagManagerId;
      if (metaPixelId !== undefined) storePageUpdate.metaPixelId = metaPixelId;
      if (logoUrl !== undefined) storePageUpdate.avatarUrl = logoUrl;

      if (Object.keys(storePageUpdate).length > 0) {
        const sp = await (this.prisma.storePage as any).update({
          where: { businessId },
          data: storePageUpdate,
        });
        if (sp?.subdomain) {
          try {
            this.userCore.triggerRevalidation(sp.subdomain);
          } catch (e) {}
        }
      }

      if (socialLinks !== undefined) {
        const sp = await (this.prisma.storePage as any).findUnique({
          where: { businessId },
        });
        if (sp?.subdomain) this.userCore.triggerRevalidation(sp.subdomain);
      }
    }

    return user;
  }

  async generateWhopApiKeys(
    userId: string,
    businessId: string,
    meta: { ipAddress?: string; userAgent?: string } = {},
  ) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId, userId },
    });
    if (!business)
      throw new BadRequestException(
        'User does not have access to this business',
      );

    const isLive = process.env.NODE_ENV === 'production';
    const keyData = await this.whopService.createChildCompanyApiKey(
      business.whopId,
      isLive,
    );

    await this.prisma.business.update({
      where: { id: business.id },
      data: { whopApiKey: keyData.secret_key },
    });

    await (this.prisma as any).auditLog.create({
      data: {
        userId,
        businessId,
        action: 'WHOP_API_KEY_ROTATED',
        entityType: 'BUSINESS',
        entityId: businessId,
        metadata: { whopId: business.whopId },
        status: 'SUCCESS',
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
    });

    return { success: true };
  }

  async generateUniquePartnerCode(title: string): Promise<string> {
    let code = title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .substring(0, 15);
    if (code.length < 3) {
      code = 'partner' + Math.floor(Math.random() * 1000);
    }
    let uniqueCode = code;
    let counter = 1;
    while (
      (await this.prisma.business.findUnique({
        where: { partnerCode: uniqueCode },
      })) ||
      (await this.prisma.business.findUnique({
        where: { id: uniqueCode },
      }))
    ) {
      uniqueCode = `${code}${counter}`;
      counter++;
    }
    return uniqueCode;
  }

  async createBusiness(userId: string, title: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) throw new NotFoundException('User not found');

    const isLive = process.env.NODE_ENV === 'production';
    const whopCompany = await this.whopService.createCompany(
      user.email,
      title,
      user.id,
      isLive,
    );

    const partnerCode = await this.generateUniquePartnerCode(title);

    const business = await this.prisma.business.create({
      data: {
        title: whopCompany.title,
        description: whopCompany.description,
        whopId: whopCompany.id,
        userId,
        ownerUserId: userId,
        partnerCode,
        plan: 'STARTER',
        applicationFeePercent: 0.0260,
        applicationFeeFlat: 35,
        verified: whopCompany.verified,
        sendCustomerEmails: whopCompany.send_customer_emails,
        memberCount: whopCompany.member_count,
        route: whopCompany.route,
        publishedReviewsCount: whopCompany.published_reviews_count,
        metadata: (whopCompany.metadata as any) || {},
        targetAudience: whopCompany.target_audience,
        socialLinks: (whopCompany.social_links as any) || [],
        affiliateInstructions: whopCompany.affiliate_instructions,
        whopCreatedAt: whopCompany.created_at
          ? new Date(whopCompany.created_at)
          : null,
        whopUpdatedAt: whopCompany.updated_at
          ? new Date(whopCompany.updated_at)
          : null,
      },
    });

    // Create default Team and TeamMember for the owner
    const team = await this.prisma.team.create({
      data: {
        businessId: business.id,
        name: `${whopCompany.title} Team`,
      },
    });
    await this.prisma.teamMember.create({
      data: {
        teamId: team.id,
        userId: userId,
        email: user.email,
        role: 'owner',
        status: 'active',
      },
    });

    // Create default notification email (user's email) with all preferences enabled
    await this.prisma.notificationEmail.create({
      data: {
        businessId: business.id,
        email: user.email.trim().toLowerCase(),
        createdBy: userId,
        preferences: {
          create: ALL_EVENT_KEYS.map((key) => ({
            eventKey: key,
            enabled: true,
          })),
        },
      },
    });

    const { whopApiKey, whopWebhookSecret, ...rest } = business as any;
    return rest;
  }

  async getBusinesses(userId: string) {
    const businesses = await this.prisma.business.findMany({
      where: {
        OR: [
          { ownerUserId: userId },
          {
            team: {
              members: {
                some: {
                  userId: userId,
                  status: 'active',
                },
              },
            },
          },
        ],
      },
      include: { brands: true },
      orderBy: { createdAt: 'desc' },
    });
    return businesses.map((b: any) => {
      const bPrimaryBrand =
        (b.brands || []).find((br: any) => br.isPrimary) || (b.brands || [])[0];
      const { whopApiKey, whopWebhookSecret, brands, ...rest } = b;
      return { ...rest, logoUrl: bPrimaryBrand?.logoUrl };
    });
  }

  async createFullBusiness(userId: string, data: any) {
    const { title, websiteUrl, country, category, referredByCode } = data;
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) throw new NotFoundException('User not found');

    let referredByBusinessId: string | null = null;
    if (referredByCode) {
      const referrerBusiness = await this.prisma.business.findUnique({
        where: { partnerCode: referredByCode },
      });
      if (referrerBusiness) {
        if (referrerBusiness.ownerUserId === userId || referrerBusiness.userId === userId) {
          throw new BadRequestException('Self-referral is not allowed');
        }
        
        const isTeamMember = await this.prisma.teamMember.findFirst({
          where: {
            userId,
            team: {
              businessId: referrerBusiness.id,
            },
            status: 'active',
          },
        });
        if (isTeamMember) {
          throw new BadRequestException('Self-referral is not allowed');
        }

        const userBusinessCount = await this.prisma.business.count({
          where: {
            OR: [
              { ownerUserId: userId },
              { userId: userId },
            ],
          },
        });
        if (userBusinessCount > 0) {
          throw new BadRequestException('Referral is only allowed for the first business of a new user');
        }

        referredByBusinessId = referrerBusiness.id;
      }
    }

    const isLive = process.env.NODE_ENV === 'production';

    const generateSubdomain = async (base: string) => {
      let sub = base
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      
      const RESERVED_SUBDOMAINS = new Set([
        'dashboard',
        'app',
        'api',
        'sandbox-api',
        'test',
        'live',
        'checkout',
        'embed',
        'solifyn',
        'mail'
      ]);

      if (!sub || RESERVED_SUBDOMAINS.has(sub)) {
        sub = `${sub || 'store'}-shop`;
      }

      let uniqueSub = sub;
      let counter = 1;
      while (
        RESERVED_SUBDOMAINS.has(uniqueSub) ||
        (await (this.prisma.storePage as any).findFirst({
          where: { subdomain: uniqueSub },
        }))
      ) {
        uniqueSub = `${sub}-${counter}`;
        counter++;
      }
      return uniqueSub;
    };

    const subdomain = await generateSubdomain(title);

    try {
      const whopCompany = await this.whopService.createCompany(
        user.email,
        title,
        user.id,
        isLive,
      );

      const partnerCode = await this.generateUniquePartnerCode(title);

      const business = await this.prisma.business.create({
        data: {
          title: whopCompany.title,
          description: whopCompany.description,
          whopId: whopCompany.id,
          userId,
          ownerUserId: userId,
          partnerCode,
          plan: 'STARTER',
          applicationFeePercent: 0.0260,
          applicationFeeFlat: 35,
          verified: whopCompany.verified,
          sendCustomerEmails: whopCompany.send_customer_emails,
          memberCount: whopCompany.member_count,
          route: whopCompany.route,
          publishedReviewsCount: whopCompany.published_reviews_count,
          metadata: { websiteUrl, country, category } as any,
          whopCreatedAt: whopCompany.created_at
            ? new Date(whopCompany.created_at)
            : null,
          whopUpdatedAt: whopCompany.updated_at
            ? new Date(whopCompany.updated_at)
            : null,
          referredByBusinessId: referredByBusinessId || undefined,
        },
      });

      if (referredByBusinessId) {
        await this.prisma.business.update({
          where: { id: referredByBusinessId },
          data: {
            partnerSignupsCount: { increment: 1 },
          },
        });
      }

      // Create default Team and TeamMember for the owner
      const team = await this.prisma.team.create({
        data: {
          businessId: business.id,
          name: `${whopCompany.title} Team`,
        },
      });
      await this.prisma.teamMember.create({
        data: {
          teamId: team.id,
          userId: userId,
          email: user.email,
          role: 'owner',
          status: 'active',
        },
      });

      const keyData = await this.whopService.createChildCompanyApiKey(
        business.whopId,
        isLive,
      );
      await this.prisma.business.update({
        where: { id: business.id },
        data: { whopApiKey: keyData.secret_key },
      });

      try {
        const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
        const webhookUrl = `${backendUrl}/webhook?businessId=${business.id}`;
        const webhook = await this.whopService.createWebhook(
          webhookUrl,
          keyData.secret_key,
          isLive,
          business.whopId,
        );
        await (this.prisma.business as any).update({
          where: { id: business.id },
          data: {
            whopWebhookId: webhook.id,
            whopWebhookSecret: webhook.webhook_secret,
          },
        });
      } catch (webhookError) {
        console.error('Failed to initialize webhooks:', webhookError);
      }

      await (this.prisma.storePage as any).create({
        data: {
          businessId: business.id,
          subdomain,
          storeName: whopCompany.title,
          pageTitle: whopCompany.title,
          seoDescription: `Welcome to ${whopCompany.title}. Explore our products and services.`,
          faviconUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/logo-dark.svg`,
        },
      });

      await this.prisma.brand.create({
        data: {
          id: `brd_${require('crypto').randomBytes(12).toString('hex')}`,
          name: whopCompany.title,
          logoUrl: whopCompany.logo?.url,
          userId,
          businessId: business.id,
          isPrimary: true,
        },
      });

      // Create default notification email (user's email) with all preferences enabled
      await this.prisma.notificationEmail.create({
        data: {
          businessId: business.id,
          email: user.email.trim().toLowerCase(),
          createdBy: userId,
          preferences: {
            create: ALL_EVENT_KEYS.map((key) => ({
              eventKey: key,
              enabled: true,
            })),
          },
        },
      });

      await this.prisma.user.update({
        where: { id: userId },
        data: { isOnboarded: true },
      });

      return { success: true, businessId: business.id };
    } catch (error: any) {
      throw new BadRequestException(extractWhopErrorMessage(error));
    }
  }

  async getBillingHistory(businessId: string) {
    const platformBizId = process.env.PLATFORM_BUSINESS_ID || '019e5b1b-b7e6-776c-b0da-bbf72aa6a8ba';
    
    const checkouts = await this.prisma.checkout.findMany({
      where: {
        businessId: platformBizId,
        status: 'completed',
      },
      include: {
        payment: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return checkouts
      .filter((c) => {
        try {
          const customFieldsObj = typeof c.customFields === 'string'
            ? JSON.parse(c.customFields)
            : c.customFields;
          return customFieldsObj?.upgradingBusinessId === businessId;
        } catch (e) {
          return false;
        }
      })
      .map((c) => {
        const p = c.payment;
        return {
          id: c.id,
          amount: Number(c.amount),
          currency: c.currency,
          status: c.status,
          planName: p?.productTitle || (c.productId === (process.env.PLATFORM_PRO_PRODUCT_ID || 'prod_Z6WUp3C9rHoCS') ? 'Pro Plan' : 'Business Plan'),
          paidAt: p?.paidAt || c.updatedAt,
          paymentMethod: p?.paymentMethod || 'Card',
        };
      });
  }
}

function extractWhopErrorMessage(error: any): string {
  const errMsg = error?.message || 'Unknown error';
  if (typeof errMsg === 'string') {
    const jsonMatch = errMsg.match(/\{.*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed?.error?.message) return parsed.error.message;
        if (parsed?.message) return parsed.message;
      } catch (e) {}
    }
  }
  if (error?.error?.error?.message) return error.error.error.message;
  if (error?.error?.message) return error.error.message;
  return errMsg;
}
