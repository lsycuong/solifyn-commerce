import { PrismaService } from '../../prisma.service';

export async function upsertMembership(
  prisma: any,
  membershipData: any,
  businessId: string,
) {
  if (!membershipData || !membershipData.id) return null;

  const id = membershipData.id;
  const status = membershipData.status;

  // Helpers to parse dates safely
  const parseWhopDate = (val: any): Date | null => {
    if (!val) return null;
    if (typeof val === 'number') {
      return new Date(val * 1000);
    }
    if (typeof val === 'string') {
      if (/^\d+$/.test(val)) {
        return new Date(parseInt(val, 10) * 1000);
      }
      const d = new Date(val);
      if (!isNaN(d.getTime())) return d;
    }
    return null;
  };

  // Find customer ID
  let customerId: string | null = null;
  const email = membershipData.user?.email || null;
  if (email && businessId) {
    const customer = await prisma.customer.findUnique({
      where: {
        businessId_email: {
          businessId: businessId,
          email: email,
        },
      },
    });
    if (customer) {
      customerId = customer.id;
    } else {
      try {
        const newCustomer = await prisma.customer.upsert({
          where: {
            businessId_email: {
              businessId: businessId,
              email: email,
            },
          },
          create: {
            whopId: membershipData.user.id || null,
            memberId: membershipData.member?.id || null,
            email: email,
            name: membershipData.user.name || null,
            username: membershipData.user.username || null,
            businessId: businessId,
          },
          update: {
            whopId: membershipData.user.id || undefined,
            memberId: membershipData.member?.id || undefined,
            name: membershipData.user.name || undefined,
            username: membershipData.user.username || undefined,
          },
        });
        customerId = newCustomer.id;
      } catch (e) {
        console.error(`[Membership Sync] Failed to auto-create customer:`, e);
      }
    }
  }

  const existing = await prisma.membership.findUnique({
    where: { id },
  });

  const data: any = {
    status,
    updatedAt: parseWhopDate(membershipData.updated_at || membershipData.updatedAt) || new Date(),
    paymentCollectionPaused: membershipData.payment_collection_paused ?? membershipData.paymentCollectionPaused ?? false,
  };

  // Only write non-null / defined fields from membershipData
  if (membershipData.created_at || membershipData.createdAt) {
    data.createdAt = parseWhopDate(membershipData.created_at || membershipData.createdAt);
  }
  if (membershipData.joined_at || membershipData.joinedAt) {
    data.joinedAt = parseWhopDate(membershipData.joined_at || membershipData.joinedAt);
  }
  if (membershipData.manage_url || membershipData.manageUrl) {
    data.manageUrl = membershipData.manage_url || membershipData.manageUrl;
  }
  if (membershipData.member?.id || membershipData.member) {
    data.memberId = membershipData.member?.id || membershipData.member;
  }

  // User
  if (membershipData.user) {
    data.userId = membershipData.user.id || null;
    data.username = membershipData.user.username || null;
    data.name = membershipData.user.name || null;
    data.email = membershipData.user.email || null;
  }

  // Dates
  if (membershipData.renewal_period_start || membershipData.renewalPeriodStart) {
    data.renewalPeriodStart = parseWhopDate(membershipData.renewal_period_start || membershipData.renewalPeriodStart);
  }
  if (membershipData.renewal_period_end || membershipData.renewalPeriodEnd) {
    data.renewalPeriodEnd = parseWhopDate(membershipData.renewal_period_end || membershipData.renewalPeriodEnd);
  }
  if (membershipData.cancel_at_period_end !== undefined || membershipData.cancelAtPeriodEnd !== undefined) {
    data.cancelAtPeriodEnd = membershipData.cancel_at_period_end ?? membershipData.cancelAtPeriodEnd ?? false;
  }
  if (membershipData.cancel_option || membershipData.cancelOption) {
    data.cancelOption = membershipData.cancel_option || membershipData.cancelOption;
  }
  if (membershipData.cancellation_reason || membershipData.cancellationReason) {
    data.cancellationReason = membershipData.cancellation_reason || membershipData.cancellationReason;
  }
  if (membershipData.canceled_at || membershipData.canceledAt) {
    data.canceledAt = parseWhopDate(membershipData.canceled_at || membershipData.canceledAt);
  }
  if (membershipData.currency) {
    data.currency = membershipData.currency;
  }

  // Company
  if (membershipData.company) {
    data.companyId = membershipData.company.id || null;
    data.companyTitle = membershipData.company.title || null;
  }

  // Plan
  let planId: string | null = null;
  if (membershipData.plan) {
    planId = membershipData.plan.id || null;
    data.planId = planId;
    data.planMetadata = membershipData.plan.metadata || {};
  } else if (membershipData.planId || membershipData.plan_id) {
    planId = membershipData.planId || membershipData.plan_id || null;
  }

  if (planId) {
    try {
      const plan = await prisma.plan.findUnique({
        where: { id: planId },
      });
      if (plan) {
        data.price = plan.price;
        data.type = plan.planType;
      }
    } catch (e) {
      console.error(`[Membership Sync] Failed to fetch plan ${planId} for price and type:`, e);
    }
  }

  // Promo
  if (membershipData.promo_code || membershipData.promoCode) {
    data.promoCodeId = membershipData.promo_code?.id || membershipData.promoCode?.id || null;
  }

  // Product
  if (membershipData.product) {
    data.productId = membershipData.product.id || null;
    data.productTitle = membershipData.product.title || null;
    data.productMetadata = membershipData.product.metadata || {};
  }

  if (membershipData.license_key || membershipData.licenseKey) {
    data.licenseKey = membershipData.license_key || membershipData.licenseKey;
  }
  if (membershipData.metadata) {
    data.metadata = membershipData.metadata;
  }
  if (membershipData.checkout_configuration_id || membershipData.checkoutConfigurationId) {
    data.checkoutConfigurationId = membershipData.checkout_configuration_id || membershipData.checkoutConfigurationId;
  }

  if (businessId) {
    data.businessId = businessId;
  }
  if (customerId) {
    data.customerId = customerId;
  }

  if (existing) {
    return prisma.membership.update({
      where: { id },
      data,
    });
  } else {
    // If creating, ensure we have businessId
    if (!data.businessId) {
      throw new Error(`Cannot create membership ${id} without a businessId`);
    }
    return prisma.membership.create({
      data: {
        id,
        ...data,
      },
    });
  }
}
