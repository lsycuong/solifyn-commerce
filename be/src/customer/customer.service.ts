import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { WhopBusinessService } from '../whop/services/whop-business.service';
import { generateId } from '../utils/crypto';
import { AuthService } from '../auth/auth.service';
import { MetersService } from '../meters/meters.service';
import { WhopService } from '../whop/whop.service';

@Injectable()
export class CustomerService {
  constructor(
    private prisma: PrismaService,
    private whopBusinessService: WhopBusinessService,
    @Inject(forwardRef(() => AuthService))
    private authService: AuthService,
    private metersService: MetersService,
    private whopService: WhopService,
  ) {}

  private mapCustomer(customer: any) {
    if (!customer) return null;
    return {
      id: customer.whopId || customer.id,
      memberId: customer.memberId || null,
      name: customer.name || null,
      email: customer.email,
      phone: customer.phone || null,
      phone_number: customer.phone || null,
      username: customer.username || null,
      metadata: customer.metadata || null,
      createdAt: customer.createdAt,
      created_at: customer.createdAt,
      updatedAt: customer.updatedAt,
      businessId: customer.businessId,
    };
  }

  private mapMembership(m: any) {
    if (!m) return null;
    return {
      id: m.id,
      status: m.status,
      created_at: m.created_at || m.createdAt || null,
      joined_at: m.joined_at || m.joinedAt || null,
      updated_at: m.updated_at || m.updatedAt || null,
      manage_url: m.manage_url || m.manageUrl || null,
      member: m.member ? { id: m.member.id || m.member } : null,
      user: m.user
        ? {
            id: m.user.id || m.user,
            username: m.user.username || null,
            name: m.user.name || null,
            email: m.user.email || null,
          }
        : null,
      renewal_period_start:
        m.renewal_period_start || m.renewalPeriodStart || null,
      renewal_period_end: m.renewal_period_end || m.renewalPeriodEnd || null,
      cancel_at_period_end:
        m.cancel_at_period_end ?? m.cancelAtPeriodEnd ?? false,
      cancel_option: m.cancel_option || m.cancelOption || null,
      cancellation_reason:
        m.cancellation_reason || m.cancellationReason || null,
      canceled_at: m.canceled_at || m.canceledAt || null,
      currency: m.currency || null,
      company: m.company
        ? {
            id: m.company.id || m.company,
            title: m.company.title || null,
          }
        : null,
      plan: m.plan
        ? {
            id: m.plan.id || m.plan,
            metadata: m.plan.metadata || {},
          }
        : null,
      promo_code: m.promo_code || m.promoCode || null,
      product: m.product
        ? {
            id: m.product.id || m.product,
            title: m.product.title || null,
            metadata: m.product.metadata || {},
          }
        : null,
      license_key: m.license_key || m.licenseKey || null,
      metadata: m.metadata || {},
      payment_collection_paused:
        m.payment_collection_paused ?? m.paymentCollectionPaused ?? false,
      checkout_configuration_id:
        m.checkout_configuration_id || m.checkoutConfigurationId || null,
    };
  }

  async create(businessId: string, data: any) {
    const existing = await (this.prisma as any).customer.findUnique({
      where: {
        businessId_email: {
          businessId,
          email: data.email,
        },
      },
    });
    if (existing) {
      throw new BadRequestException('Customer with this email already exists');
    }

    const customer = await (this.prisma as any).customer.create({
      data: {
        id: generateId('user'),
        name: data.name,
        email: data.email,
        phone: data.phone,
        username: data.username,
        metadata: data.metadata,
        businessId,
      },
    });
    return this.mapCustomer(customer);
  }

  async findAll(businessId: string, query: any) {
    const where: any = { businessId };
    if (query?.email) {
      where.email = query.email;
    }
    const [items, totalCount] = await Promise.all([
      (this.prisma as any).customer.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      }),
      (this.prisma as any).customer.count({ where }),
    ]);

    return {
      items: items.map((c: any) => this.mapCustomer(c)),
      total_count: totalCount,
    };
  }

  async findOne(businessId: string, customerId: string) {
    const customer = await (this.prisma as any).customer.findFirst({
      where: {
        OR: [{ id: customerId }, { whopId: customerId }],
        businessId,
      },
    });

    if (!customer) throw new NotFoundException('Customer not found');

    return this.mapCustomer(customer);
  }

  async update(
    businessId: string,
    customerId: string,
    data: any,
  ) {
    const customer = await (this.prisma as any).customer.findFirst({
      where: {
        OR: [{ id: customerId }, { whopId: customerId }],
        businessId,
      },
    });

    if (!customer) throw new NotFoundException('Customer not found');

    const updated = await (this.prisma as any).customer.update({
      where: { id: customer.id },
      data: {
        name: data.name !== undefined ? data.name : undefined,
        phone: data.phone !== undefined ? data.phone : undefined,
        username: data.username !== undefined ? data.username : undefined,
        metadata: data.metadata !== undefined ? data.metadata : undefined,
      },
    });

    return this.mapCustomer(updated);
  }

  async generateSharedInvite(
    userId: string,
    businessId: string,
    customerId: string,
  ) {
    const customer = await (this.prisma as any).customer.findFirst({
      where: {
        OR: [{ id: customerId }, { whopId: customerId }],
        businessId,
      },
    });

    if (!customer) throw new NotFoundException('Customer not found');

    const token =
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    await (this.prisma as any).customerInvite.create({
      data: {
        id: generateId('inv'),
        token,
        customerId: customer.id,
        userId: userId,
        businessId,
        expiresAt,
      },
    });

    return { token, expiresAt };
  }

  async getSharedData(token: string, businessId?: string) {
    const invite = await (this.prisma as any).customerInvite.findUnique({
      where: { token },
      include: { customer: true },
    });

    if (!invite || invite.expiresAt < new Date())
      throw new NotFoundException('Invite not found or expired');

    const customer = invite.customer;

    // 1. Find all businesses this customer has paid or has profiles with
    const customerEmails = [customer.email.toLowerCase()];
    const distinctPayments = await this.prisma.payment.findMany({
      where: {
        customerEmail: { in: customerEmails },
      },
      select: { businessId: true },
      distinct: ['businessId'],
    });

    const distinctCustomers = await this.prisma.customer.findMany({
      where: {
        email: { in: customerEmails },
      },
      select: { businessId: true },
      distinct: ['businessId'],
    });

    const allowedBusinessIds = Array.from(
      new Set([
        ...distinctPayments.map((p) => p.businessId),
        ...distinctCustomers.map((c) => c.businessId),
      ]),
    );

    const businesses = await this.prisma.business.findMany({
      where: { id: { in: allowedBusinessIds } },
      select: { id: true, title: true },
    });

    // Determine the active businessId
    let activeBusinessId: string | null = null;

    if (businessId && allowedBusinessIds.includes(businessId)) {
      activeBusinessId = businessId;
    } else if (!businessId) {
      // If no businessId query param is accompanied:
      if (businesses.length === 1) {
        // If they only have one business, default to that one
        activeBusinessId = businesses[0].id;
      } else if (businesses.length > 1) {
        // If they have multiple businesses, we don't select one automatically
        activeBusinessId = null;
      } else {
        // Fallback to the invite's original business if they have none (unlikely)
        activeBusinessId = invite.businessId;
      }
    }

    // If no active business selected (meaning multiple options and none chosen yet)
    if (!activeBusinessId) {
      return {
        customer: this.mapCustomer(customer),
        payments: [],
        refunds: [],
        memberships: { items: [], total_count: 0 },
        meters: [],
        business: null,
        businesses,
      };
    }

    // Load active business details
    const business = await (this.prisma as any).business.findUnique({
      where: { id: activeBusinessId },
    });
    if (!business) throw new NotFoundException('Business not found');

    // Find the customer record for this specific business
    let activeCustomer = await (this.prisma as any).customer.findUnique({
      where: {
        businessId_email: {
          businessId: activeBusinessId,
          email: customer.email,
        },
      },
    });

    // If customer doesn't exist for this business yet, use the invite customer or map one
    if (!activeCustomer) {
      activeCustomer = customer;
    }

    const apiKey = business.whopApiKey;
    const isLive = process.env.NODE_ENV === 'production';

    const payments = await (this.prisma as any).payment.findMany({
      where: {
        businessId: activeBusinessId,
        OR: [
          { customerEmail: activeCustomer.email },
          ...(activeCustomer.whopId && activeCustomer.whopId !== 'usr_free_mock'
            ? [{ customerWhopId: activeCustomer.whopId }]
            : []),
        ],
      },
      include: { refundRequests: true, entitlementGrants: true },
      orderBy: { createdAt: 'desc' },
    });

    const refunds = await (this.prisma as any).refund.findMany({
      where: {
        businessId: activeBusinessId,
        payment: {
          OR: [
            { customerEmail: activeCustomer.email },
            ...(activeCustomer.whopId && activeCustomer.whopId !== 'usr_free_mock'
              ? [{ customerWhopId: activeCustomer.whopId }]
              : []),
          ],
        },
      },
      include: { payment: true },
      orderBy: { createdAt: 'desc' },
    });

    let memberships: any = { items: [], total_count: 0 };
    if (activeCustomer.whopId && apiKey) {
      const items = (await this.whopBusinessService.listMemberships(
        business.whopId,
        activeCustomer.whopId,
        apiKey,
        isLive,
        {
          statuses: [
            'trialing',
            'active',
            'past_due',
            'canceled',
            'expired',
            'unresolved',
            'drafted',
            'canceling',
          ],
        },
      )) as any[];

      const mappedItems = items.map((m) => this.mapMembership(m));
      const planIds = mappedItems.map(item => item?.plan?.id).filter(Boolean);
      const localPlans = await this.prisma.plan.findMany({
        where: { id: { in: planIds } },
        select: { id: true, planType: true }
      });
      const planTypeMap = new Map(localPlans.map(p => [p.id, p.planType]));

      mappedItems.forEach(item => {
        if (item?.plan) {
          (item.plan as any).planType = planTypeMap.get(item.plan.id) || 'one_time';
        }
      });

      memberships = {
        items: mappedItems,
        total_count: mappedItems.length,
      };
    }

    const activeMeters = await this.prisma.meter.findMany({
      where: { businessId: activeBusinessId, archived: false },
    });

    const metersUsage = await Promise.all(
      activeMeters.map(async (m) => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const now = new Date();

        const usage = await this.metersService.calculateUsage(
          activeCustomer.id,
          m.id,
          thirtyDaysAgo,
          now,
        );

        return {
          id: m.id,
          name: m.name,
          unit: m.unit || 'units',
          aggregationType: m.aggregationType,
          totalUsage: usage.totalUsage,
          costs: usage.costs,
        };
      }),
    );

    return {
      customer: this.mapCustomer(activeCustomer),
      payments: payments.map((p: any) => ({
        id: p.id,
        whopId: p.whopId,
        status: p.status,
        currency: p.currency,
        amount: Number(p.amount || 0),
        total_amount: Number(p.amount || 0),
        subtotal: p.subtotal ? Number(p.subtotal) : Number(p.amount || 0),
        paidAt: p.paidAt,
        createdAt: p.createdAt,
        refundRequests: p.refundRequests,
        filesSnapshot: p.filesSnapshot,
        licenseKey: p.licenseKey,
      })),
      refunds: refunds.map((r: any) => ({
        id: r.id,
        whopId: r.whopId,
        status: r.status,
        currency: r.currency,
        amount: Number(r.amount || 0),
        reason: r.reason,
        createdAt: r.createdAt,
        payment_id: r.payment?.whopId || r.payment?.id || r.paymentId,
      })),
      memberships,
      meters: metersUsage,
      business: { id: business.id, title: business.title },
      businesses,
    };
  }

  async loginRequest(email: string, token?: string, businessId?: string) {
    let resolvedBusinessId = businessId;

    if (token) {
      const invite = await this.prisma.customerInvite.findUnique({
        where: { token },
        include: { customer: true },
      });
      if (!invite) {
        throw new NotFoundException('Invite token not found');
      }
      if (invite.customer.email.toLowerCase() !== email.toLowerCase()) {
        throw new UnauthorizedException('Email does not match this invite token');
      }
      resolvedBusinessId = invite.businessId;
    }

    if (resolvedBusinessId) {
      const business = await this.prisma.business.findUnique({
        where: { id: resolvedBusinessId },
      });
      if (!business) {
        throw new NotFoundException('Business not found');
      }
    }

    return this.authService.sendOtp(email);
  }

  async loginVerify(email: string, code: string, token?: string, businessId?: string) {
    let resolvedBusinessId = businessId;

    if (token) {
      const invite = await this.prisma.customerInvite.findUnique({
        where: { token },
      });
      if (!invite) {
        throw new NotFoundException('Invite token not found');
      }
      resolvedBusinessId = invite.businessId;
    }

    const verifyResult = await this.authService.verifyOtp(email, code);

    if (!resolvedBusinessId) {
      const emailLower = email.toLowerCase();
      const distinctPayments = await this.prisma.payment.findMany({
        where: { customerEmail: emailLower },
        select: { businessId: true },
        distinct: ['businessId'],
      });

      const distinctCustomers = await this.prisma.customer.findMany({
        where: { email: emailLower },
        select: { businessId: true },
        distinct: ['businessId'],
      });

      const allowedBusinessIds = Array.from(
        new Set([
          ...distinctPayments.map((p) => p.businessId),
          ...distinctCustomers.map((c) => c.businessId),
        ]),
      );

      if (allowedBusinessIds.length > 0) {
        resolvedBusinessId = allowedBusinessIds[0];
      } else {
        const anyBusiness = await this.prisma.business.findFirst();
        if (anyBusiness) {
          resolvedBusinessId = anyBusiness.id;
        } else {
          throw new NotFoundException('No active businesses found to associate with this email address.');
        }
      }
    }

    const business = await this.prisma.business.findUnique({
      where: { id: resolvedBusinessId },
    });
    if (!business) {
      throw new NotFoundException('Business not found');
    }

    let customer = await this.prisma.customer.findUnique({
      where: {
        businessId_email: {
          businessId: resolvedBusinessId,
          email,
        },
      },
    });

    if (!customer) {
      customer = await this.prisma.customer.create({
        data: {
          id: generateId('user'),
          email,
          businessId: resolvedBusinessId,
        },
      });
    }

    const newTokenStr =
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    await this.prisma.customerInvite.create({
      data: {
        id: generateId('inv'),
        token: newTokenStr,
        customerId: customer.id,
        userId: verifyResult.user.id,
        businessId: resolvedBusinessId,
        expiresAt,
      },
    });

    return {
      token: newTokenStr,
      expiresAt,
      verifyResult,
    };
  }

  async portalCancelSubscription(token: string, subscriptionId: string) {
    const invite = await this.prisma.customerInvite.findUnique({
      where: { token },
      include: { customer: true },
    });

    if (!invite || invite.expiresAt < new Date()) {
      throw new UnauthorizedException('Access token expired or invalid');
    }

    const membership = await this.prisma.membership.findFirst({
      where: { id: subscriptionId },
    });

    if (!membership) {
      throw new NotFoundException('Membership not found');
    }

    if (membership.email?.toLowerCase() !== invite.customer.email.toLowerCase()) {
      throw new UnauthorizedException('You do not have permission to cancel this membership');
    }

    const business = await this.prisma.business.findUnique({
      where: { id: membership.businessId },
    });
    if (!business || !business.whopApiKey) {
      throw new NotFoundException('Business context or API Key not found');
    }

    const isLive = process.env.NODE_ENV === 'production';
    const whopClient = this.whopService.getWhopSdkClient(business.whopApiKey, isLive);

    const res = await whopClient.memberships.cancel(subscriptionId, {
      cancellation_mode: 'at_period_end',
    });

    await this.prisma.membership.updateMany({
      where: { id: subscriptionId, businessId: membership.businessId },
      data: {
        cancelAtPeriodEnd: true,
      },
    });

    return res;
  }

  async portalUncancelSubscription(token: string, subscriptionId: string) {
    const invite = await this.prisma.customerInvite.findUnique({
      where: { token },
      include: { customer: true },
    });

    if (!invite || invite.expiresAt < new Date()) {
      throw new UnauthorizedException('Access token expired or invalid');
    }

    const membership = await this.prisma.membership.findFirst({
      where: { id: subscriptionId },
    });

    if (!membership) {
      throw new NotFoundException('Membership not found');
    }

    if (membership.email?.toLowerCase() !== invite.customer.email.toLowerCase()) {
      throw new UnauthorizedException('You do not have permission to uncancel this membership');
    }

    const business = await this.prisma.business.findUnique({
      where: { id: membership.businessId },
    });
    if (!business || !business.whopApiKey) {
      throw new NotFoundException('Business context or API Key not found');
    }

    const isLive = process.env.NODE_ENV === 'production';
    const whopClient = this.whopService.getWhopSdkClient(business.whopApiKey, isLive);

    const res = await whopClient.memberships.uncancel(subscriptionId);

    await this.prisma.membership.updateMany({
      where: { id: subscriptionId, businessId: membership.businessId },
      data: {
        cancelAtPeriodEnd: false,
      },
    });

    return res;
  }

  async generateCustomerPortalSession(
    userId: string,
    email: string,
    businessId: string,
  ) {
    if (!businessId) {
      throw new BadRequestException('businessId is required');
    }

    let customer = await (this.prisma as any).customer.findUnique({
      where: {
        businessId_email: {
          businessId,
          email,
        },
      },
    });

    if (!customer) {
      customer = await (this.prisma as any).customer.create({
        data: {
          id: generateId('user'),
          email,
          businessId,
        },
      });
    }

    const token =
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    await (this.prisma as any).customerInvite.create({
      data: {
        id: generateId('inv'),
        token,
        customerId: customer.id,
        userId,
        businessId,
        expiresAt,
      },
    });

    return { token, expiresAt };
  }
}
