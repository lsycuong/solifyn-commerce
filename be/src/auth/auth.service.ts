import {
  Injectable,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { MailService } from '../mail/mail.service';
import { WhopService } from '../whop/whop.service';
import { ALL_EVENT_KEYS } from '../notification/notification-email.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private redisService: RedisService,
    private mailService: MailService,
    private whopService: WhopService,
  ) { }

  async register(data: any) {
    const { email, storeName, subdomain } = data;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });
    const existingStore = await (this.prisma.storePage as any).findUnique({
      where: { subdomain },
    });

    if (existingUser || existingStore) {
      throw new ConflictException('Email or Subdomain already exists');
    }

    const user = await this.prisma.user.create({
      data: {
        email,
      } as any,
    });

    return this.login(user);
  }

  async login(user: any, ip?: string) {
    if (user.isLocked) {
      throw new BadRequestException('ACCOUNT_LOCKED');
    }

    let location = 'Unknown';
    if (ip && ip !== '127.0.0.1' && ip !== '::1' && ip !== 'unknown') {
      try {
        const res = await fetch(`https://ipapi.co/${ip}/json/`);
        if (res.ok) {
          const data = await res.json();
          location = `${data.city || 'Unknown'}, ${data.country_name || 'Unknown'}`;
        }
      } catch (e) {
        console.error('GeoIP lookup failed:', e);
      }
    }

    // Update user with login tracking
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: user.currentLoginAt,
        lastLoginIp: user.currentLoginIp,
        lastLoginLocation: user.currentLoginLocation,
        currentLoginAt: new Date(),
        currentLoginIp: ip || 'unknown',
        currentLoginLocation: location,
      },
    });

    let activeBizId = user.activeBusinessId;
    if (!activeBizId) {
      const firstBusiness = await this.prisma.business.findFirst({
        where: {
          OR: [
            { ownerUserId: user.id },
            {
              team: {
                members: {
                  some: {
                    userId: user.id,
                    status: 'active',
                  },
                },
              },
            },
          ],
        },
        orderBy: { createdAt: 'desc' },
      });
      activeBizId = firstBusiness?.id;
    }

    const storePage = activeBizId
      ? await (this.prisma.storePage as any).findUnique({
        where: { businessId: activeBizId },
      })
      : null;

    const payload = {
      email: user.email,
      subId: user.id,
      role: user.role,
      subdomain: storePage?.subdomain || null,
      firstName: user.firstName || null,
      lastName: user.lastName || null,
      avatarUrl: user.avatarUrl || null,
      googleId: user.googleId || null,
      githubId: user.githubId || null,
      isOnboarded: user.isOnboarded,
      referralSource: user.referralSource || null,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        storeName: storePage?.storeName || null,
        subdomain: storePage?.subdomain || null,
        role: user.role,
        isOnboarded: user.isOnboarded,
        firstName: user.firstName || null,
        lastName: user.lastName || null,
        avatarUrl: user.avatarUrl || null,
        googleId: user.googleId || null,
        githubId: user.githubId || null,
        referralSource: user.referralSource || null,
      },
    };
  }

  async sendOtp(email: string) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await this.redisService.set(`otp:${email}`, code, 300); // 5 minutes TTL
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[DEV ONLY] OTP Code for ${email}: ${code}`);
    }
    await this.mailService.sendOtpEmail(email, code);
    return { success: true, message: 'OTP sent successfully' };
  }

  async verifyOtp(email: string, code: string) {
    // Check if account is locked
    const isLocked = await this.redisService.get<string>(`otp_lock:${email}`);
    if (isLocked) {
      throw new BadRequestException(
        'This account is locked due to too many failed OTP attempts. Please try again in 15 minutes.',
      );
    }

    const storedCode = await this.redisService.get<string>(`otp:${email}`);
    if (!storedCode || storedCode !== code) {
      // Increment failed attempts (expires in 5 minutes)
      const attempts = await (this.redisService as any).incr(
        `otp_attempts:${email}`,
        300,
      );

      if (attempts >= 5) {
        // Lock for 15 minutes (900 seconds)
        await this.redisService.set(`otp_lock:${email}`, 'locked', 900);
        await this.redisService.del(`otp_attempts:${email}`);
        await this.redisService.del(`otp:${email}`); // Invalidate current OTP
        throw new BadRequestException(
          'Too many failed attempts. Your account has been locked for 15 minutes.',
        );
      }

      const remaining = 5 - attempts;
      throw new BadRequestException(
        `Invalid or expired OTP. You have ${remaining} attempts remaining before lockout.`,
      );
    }

    // OTP is valid, delete attempts and the OTP itself
    await this.redisService.del(`otp:${email}`);
    await this.redisService.del(`otp_attempts:${email}`);

    // Find or create user
    let user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
        } as any,
      });
    }

    return this.login(user);
  }

  async syncLogin(liveToken: string, ip?: string) {
    try {
      // Decode and verify the live token using the shared JWT_SECRET configuration
      const payload = this.jwtService.verify(liveToken);
      if (!payload || !payload.email) {
        throw new BadRequestException('Invalid token payload');
      }

      const email = payload.email;

      // Find or create user in the local environment database
      let user = await this.prisma.user.findUnique({ where: { email } });
      if (!user) {
        user = await this.prisma.user.create({
          data: {
            id: payload.subId, // Synchronize user ID between Live and Sandbox
            email,
            firstName: payload.firstName || null,
            lastName: payload.lastName || null,
            avatarUrl: payload.avatarUrl || null,
            role: payload.role || 'MERCHANT',
            isOnboarded: payload.isOnboarded || false,
            googleId: payload.googleId || null,
            githubId: payload.githubId || null,
            referralSource: payload.referralSource || null,
          } as any,
        });
      } else {
        // Keep all local user profile columns in sync with the Live server
        user = await this.prisma.user.update({
          where: { email },
          data: {
            firstName: payload.firstName ?? user.firstName,
            lastName: payload.lastName ?? user.lastName,
            avatarUrl: payload.avatarUrl ?? user.avatarUrl,
            role: payload.role ?? user.role,
            isOnboarded: payload.isOnboarded ?? user.isOnboarded,
            googleId: payload.googleId ?? user.googleId,
            githubId: payload.githubId ?? user.githubId,
            referralSource: payload.referralSource ?? user.referralSource,
          },
        });
      }

      // Generate a new JWT token signed by this server context
      return this.login(user, ip);
    } catch (e: any) {
      throw new BadRequestException(`Failed to sync login: ${e.message}`);
    }
  }

  async completeOnboarding(
    userId: string,
    data: any,
    meta: { ipAddress?: string; userAgent?: string } = {},
  ) {
    const { storeName, subdomain, websiteUrl, category } = data;

    const RESTRICTED_COUNTRIES = [
      "Afghanistan",
      "Belarus",
      "Central African Republic",
      "Cuba",
      "Democratic Republic of the Congo",
      "Eritrea",
      "Iran",
      "Iraq",
      "Myanmar",
      "North Korea",
      "Russia",
      "Somalia",
      "Sudan",
      "Syria",
      "Venezuela",
      "Yemen"
    ];

    if (data.location && RESTRICTED_COUNTRIES.some(c => c.toLowerCase() === data.location.trim().toLowerCase())) {
      throw new BadRequestException("Your country is not supported by Solifyn.");
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) throw new BadRequestException('User not found');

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

    let finalSubdomain = subdomain || 'store';
    let sub = finalSubdomain
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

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
    finalSubdomain = uniqueSub;

    const isLive = process.env.NODE_ENV === 'production';
    let business: any = null;
    let whopCompany: any = null;

    try {
      const title = storeName || 'Untitled Store';

      // Create Company in Whop
      whopCompany = await this.whopService.createCompany(
        user.email,
        title,
        user.id,
        isLive,
      );
      business = await this.prisma.business.create({
        data: {
          title: whopCompany.title,
          description: whopCompany.description,
          whopId: whopCompany.id,
          userId: userId,
          ownerUserId: userId,
          verified: whopCompany.verified,
          sendCustomerEmails: whopCompany.send_customer_emails,
          memberCount: whopCompany.member_count,
          route: whopCompany.route,
          publishedReviewsCount: whopCompany.published_reviews_count,
          metadata: (whopCompany.metadata as any) || { websiteUrl, category },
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

      // Generate API Key
      const keyData = await this.whopService.createChildCompanyApiKey(
        business.whopId,
        isLive,
      );
      business = await this.prisma.business.update({
        where: { id: business.id },
        data: { whopApiKey: keyData.secret_key },
      });

      // Create Webhook
      const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
      try {
        const webhook = await this.whopService.createWebhook(
          `${backendUrl}/webhook?businessId=${business.id}`,
          business.whopApiKey,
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
      } catch (e) {
        console.error('Failed to create webhook:', e);
      }

      // Create Brand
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
    } catch (error: any) {
      console.error('Whop Integration Failed:', error);
      throw new BadRequestException(extractWhopErrorMessage(error));
    }

    // 2. Create StorePage with default config
    await (this.prisma.storePage as any).create({
      data: {
        businessId: business.id,
        subdomain: finalSubdomain,
        storeName: whopCompany.title,
        pageTitle: whopCompany.title,
        faviconUrl: 'https://solifyn.com/favicon.ico',
      },
    });



    // 4. Update User onboarding status
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        isOnboarded: true,
        referralSource: data.referralSource || null,
      },
    });
  }

  async validateGoogleUser(profile: any) {
    const { googleId, email, firstName, lastName, picture } = profile;

    let user = await this.prisma.user.findFirst({
      where: {
        OR: [{ googleId }, { email }],
      },
    });

    if (user) {
      // Update existing user with Google ID if they only had email
      if (!user.googleId) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { googleId, firstName, lastName, avatarUrl: picture },
        });
      }
    } else {
      // Create new user
      user = await this.prisma.user.create({
        data: {
          email,
          googleId,
          firstName,
          lastName,
          avatarUrl: picture,
        },
      });
    }

    return this.login(user);
  }

  async validateGithubUser(profile: any) {
    const { githubId, email, firstName, lastName, picture } = profile;

    let user = await this.prisma.user.findFirst({
      where: {
        OR: [{ githubId }, { email }],
      },
    });

    if (user) {
      // Update existing user with GitHub ID if they only had email
      if (!user.githubId) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { githubId, firstName, lastName, avatarUrl: user.avatarUrl || picture },
        });
      }
    } else {
      // Create new user
      user = await this.prisma.user.create({
        data: {
          email,
          githubId,
          firstName,
          lastName,
          avatarUrl: picture,
        },
      });
    }

    return this.login(user);
  }

  async validateUser(email: string, pass: string): Promise<any> {
    return null;
  }
}

function extractWhopErrorMessage(error: any): string {
  const errMsg = error?.message || 'Unknown error';

  if (typeof errMsg === 'string') {
    const jsonMatch = errMsg.match(/\{.*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed?.error?.message) {
          return parsed.error.message;
        }
        if (parsed?.message) {
          return parsed.message;
        }
      } catch (e) { }
    }
  }

  if (error?.error?.error?.message) {
    return error.error.error.message;
  }
  if (error?.error?.message) {
    return error.error.message;
  }

  return errMsg;
}
