import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { WhopService } from '../../whop/whop.service';
import { getCurrencyDivisor } from '../../utils/currencies';

@Injectable()
export class PaymentQueryService {
  private readonly logger = new Logger(PaymentQueryService.name);

  constructor(
    private prisma: PrismaService,
    private whopService: WhopService,
  ) { }

  async findAll(businessId: string, query: any) {
    try {
      const page = parseInt(query.pageNumber) || 1;
      // [SEC-06] Cap pageSize at 100 to prevent memory exhaustion / full-table data dumps
      const limit = Math.min(parseInt(query.pageSize) || 10, 100);
      const skip = (page - 1) * limit;

      const where: any = {
        businessId: businessId,
      };

      if (query.status && query.status !== 'all') {
        where.substatus = query.status;
      }

      if (query.customer_id) {
        const customer = await this.prisma.customer.findFirst({
          where: {
            OR: [{ id: query.customer_id }, { whopId: query.customer_id }],
            businessId,
          },
        });
        if (customer) {
          where.OR = [
            { customerEmail: customer.email },
            ...(customer.whopId && customer.whopId !== 'usr_free_mock' ? [{ customerWhopId: customer.whopId }] : []),
          ];
        } else {
          if (query.customer_id !== 'usr_free_mock') {
            where.customerWhopId = query.customer_id;
          } else {
            where.id = 'non_existent_id';
          }
        }
      }

      if (query.product_id) {
        where.whopProductId = query.product_id;
      }

      if (query.createdAtGte || query.createdAtLte) {
        where.createdAt = {};
        if (query.createdAtGte)
          where.createdAt.gte = new Date(query.createdAtGte);
        if (query.createdAtLte)
          where.createdAt.lte = new Date(query.createdAtLte);
      }

      const [items, totalCount] = await Promise.all([
        (this.prisma as any).payment.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: { refunds: true, plan: true },
        }),
        (this.prisma as any).payment.count({ where }),
      ]);

      const mappedItems = items.map((p: any) => {
        const divisor = getCurrencyDivisor(p.currency);
        return {
          id: p.whopId || p.id,
          payment_id: p.whopId || p.id,
          invoice_url: `https://solifyn.com/transactions/payments/${p.id}/print`,
          customer: {
            customer_id: p.customerWhopId,
            email: p.customerEmail,
            name: p.customerName,
            username: p.customerUsername,
          },
          total_amount: Number(p.amount || 0) / divisor,
          subtotal: Number(p.subtotal || p.amount || 0) / divisor,
          usdTotal: p.usdTotal !== null && p.usdTotal !== undefined ? Number(p.usdTotal) / 100 : null,
          currency: p.currency,
          status: (() => {
            const successfulRefund = (p.refunds || []).find(
              (r: any) => r.status === 'succeeded',
            );
            if (successfulRefund) {
              const totalRefunded = (p.refunds || [])
                .filter((r: any) => r.status === 'succeeded')
                .reduce((sum: number, r: any) => sum + Number(r.amount), 0);
              return totalRefunded < Number(p.amount)
                ? 'partially_refunded'
                : 'refunded';
            }
            return p.status?.toLowerCase() || p.substatus || 'created';
          })(),
          pricing_type: p.plan?.planType || (p.billingReason === 'subscription_create' ? 'renewal' : (p.billingReason === 'usage_based' ? 'usage_based' : (p.billingReason?.includes('subscription') ? 'renewal' : 'one_time'))),
          created_at: p.createdAt,
          refundable: p.refundable,
          discount_code: p.discountCode,
        };
      });

      return {
        items: mappedItems,
        total_count: totalCount,
      };
    } catch (error) {
      this.logger.error(
        `[PaymentQueryService] Error fetching payments:`,
        error,
      );
      return { items: [], total_count: 0 };
    }
  }

  async findOne(businessId: string, paymentId: string) {
    try {
      const isLive = process.env.NODE_ENV === 'production';

      const p = await (this.prisma as any).payment.findFirst({
        where: {
          businessId,
          OR: [{ id: paymentId }, { whopId: paymentId }],
        },
        include: { business: true, refunds: true, checkout: true, plan: true },
      });

      const license = p
        ? await this.prisma.license.findFirst({
          where: {
            paymentId: p.whopId || p.id,
            OR: [{ status: 'ACTIVE' }, { status: 'SOLD' }],
          },
        })
        : null;

      if (!p) {
        if (!businessId) return null;
        const business = await this.prisma.business.findUnique({
          where: { id: businessId },
        });
        if (business?.whopApiKey) {
          const whopData = await this.whopService.retrievePayment(
            paymentId,
            business.whopApiKey,
            isLive,
          );
          if (whopData) {
            return this.formatWhopPayment(whopData);
          }
        }
        return null;
      }

      const divisor = getCurrencyDivisor(p.currency);
      const billing = p.billingAddress;

      // Resolve main product pricing type dynamically from plan, product pricing type, or fallback
      let mainPricingType = 'one_time';
      if (p.plan?.planType) {
        mainPricingType = p.plan.planType;
      } else {
        const mainProd = p.whopProductId ? await this.prisma.product.findFirst({
          where: {
            businessId,
            OR: [{ id: p.whopProductId }, { whopId: p.whopProductId }],
          },
        }) : null;
        if (mainProd?.pricingType) {
          mainPricingType = mainProd.pricingType;
        } else if (p.billingReason?.includes('subscription')) {
          mainPricingType = 'renewal';
        }
      }

      const product_cart: any[] = [
        {
          id: p.whopProductId,
          name: p.productTitle || 'Digital Product',
          quantity: 1,
          originalQuantity: 1,
          refundedQuantity: 0,
          price: Number(p.amount || 0) / divisor,
          pricingType: mainPricingType,
          isSeatAddon: false,
        },
      ];

      if (p.checkout?.customFields) {
        let customFieldsObj = p.checkout.customFields;
        if (typeof customFieldsObj === 'string') {
          try {
            customFieldsObj = JSON.parse(customFieldsObj);
          } catch (e) {
            console.error('[PaymentQueryService] Failed to parse customFields:', e);
          }
        }
        const selectedAddons = (customFieldsObj as any)?.selectedAddons || [];
        const addonItems: any[] = [];
        let totalAddonsCost = 0;

        if (selectedAddons.length > 0) {
          // [PERF-01] Batch fetch all addon products in a single query instead of N+1 loop
          const addonProductIds = selectedAddons.map((s: any) => s.productId);
          const [addonProducts, parentProd] = await Promise.all([
            this.prisma.product.findMany({
              where: {
                OR: [
                  { id: { in: addonProductIds } },
                  { whopId: { in: addonProductIds } },
                ],
              },
            }),
            p.whopProductId ? this.prisma.product.findFirst({
              where: { OR: [{ id: p.whopProductId }, { whopId: p.whopProductId }] },
              include: {
                addons: {
                  include: {
                    addonProduct: true
                  }
                }
              }
            }) : Promise.resolve(null),
          ]);
          const addonProductMap = new Map<string, any>();
          for (const ap of addonProducts) {
            addonProductMap.set(ap.id, ap);
            if (ap.whopId) {
              addonProductMap.set(ap.whopId, ap);
            }
          }
          const addonsConfig = parentProd?.addons ? parentProd.addons.map((a: any) => ({
            productId: a.addonProduct.whopId || a.addonProduct.id,
            priceOverride: a.priceOverride !== null ? Number(a.priceOverride) : null,
            minQuantity: a.minQuantity,
            maxQuantity: a.maxQuantity,
            isSeatAddon: a.isSeatAddon,
          })) : [];

          for (const selected of selectedAddons) {
            const addonProduct = addonProductMap.get(selected.productId);
            if (addonProduct) {
              const addonDivisor = getCurrencyDivisor(addonProduct.currency);
              let addonPrice = Number(addonProduct.price) / addonDivisor;
              const config = addonsConfig.find((a: any) => a.productId === selected.productId);
              if (config && config.priceOverride !== undefined && config.priceOverride !== null) {
                addonPrice = Number(config.priceOverride) / addonDivisor;
              }
              totalAddonsCost += addonPrice * selected.quantity;
              addonItems.push({
                id: addonProduct.whopId || addonProduct.id,
                name: addonProduct.name,
                quantity: selected.quantity,
                originalQuantity: selected.originalQuantity ?? selected.quantity,
                refundedQuantity: selected.refundedQuantity ?? 0,
                price: Number(addonPrice),
                pricingType: addonProduct.pricingType === 'renewal' ? 'renewal' : 'one_time',
                isSeatAddon: !!config?.isSeatAddon,
              });
            }
          }
        }

        if (addonItems.length > 0) {
          const parentPrice = Math.max(0, (Number(p.amount) / divisor) - totalAddonsCost);
          product_cart[0].price = Number(parentPrice);
          product_cart.push(...addonItems);
        }
      }

      return {
        id: p.whopId || p.id,
        payment_id: p.whopId || p.id,
        invoice_url: `https://solifyn.com/transactions/payments/${p.id}/print`,
        customer: {
          customer_id: p.customerWhopId,
          email: p.customerEmail,
          name: p.customerName,
          username: p.customerUsername,
        },
        total_amount: Number(p.amount || 0) / divisor,
        subtotal: Number(p.subtotal || p.amount || 0) / divisor,
        usdTotal: p.usdTotal !== null && p.usdTotal !== undefined ? Number(p.usdTotal) / 100 : null,
        tax_amount: Number(
          p.taxAmount !== null && p.taxAmount !== undefined
            ? p.taxAmount
            : BigInt(p.amount || 0n) - BigInt(p.subtotal || p.amount || 0n)
        ) / divisor,
        application_fee: Number(p.feeAmount || 0) / divisor,
        amount_after_fees: Number(p.amountAfterFees || 0) / divisor,
        currency: p.currency,
        status: (() => {
          const successfulRefund = (p.refunds || []).find(
            (r: any) => r.status === 'succeeded',
          );
          if (successfulRefund) {
            const isPartial =
              (p.refunds || [])
                .filter((r: any) => r.status === 'succeeded')
                .reduce((sum: number, r: any) => sum + Number(r.amount), 0) <
              Number(p.amount);
            return isPartial ? 'partially_refunded' : 'refunded';
          }
          return p.status?.toLowerCase() || p.substatus || 'created';
        })(),
        created_at: p.createdAt,
        paidAt: p.paidAt,
        payment_method: p.paymentMethod || 'card',
        card_last_four: p.cardLast4,
        card_network: p.cardBrand,
        card_type: p.cardBrand,
        billing: {
          street: billing?.line1,
          city: billing?.city,
          state: billing?.state,
          zipcode: billing?.postal_code,
          country: billing?.country,
        },
        product_cart,
        metadata: p.customFields,
        rawWhopData: p.rawWhopData,
        feesBreakdown: p.feesBreakdown,
        order: {
          filesSnapshot: p.filesSnapshot,
          licenseKey: p.licenseKey,
          status: p.status,
        },
        refundable: p.refundable,
        refunds: (p.refunds || []).map((r: any) => {
          const rDivisor = getCurrencyDivisor(r.currency);
          return {
            refund_id: r.whopId || r.id,
            payment_id: p.whopId || p.id,
            amount: Number(r.amount || 0) / rDivisor,
            currency: r.currency,
            status: r.status,
            reason: r.reason,
            is_partial: Number(r.amount) < Number(p.amount),
            created_at: r.createdAt,
          };
        }),
        businessId: p.business?.whopId,
        businessName: p.business?.title || 'Unknown Business',
        billing_reason: p.billingReason,
        membershipId: p.membershipId,
        plan: p.plan ? {
          id: p.plan.id,
          title: p.plan.title,
          planType: p.plan.planType,
        } : null,
        license: license ? {
          key: license.key,
          activationLimit: license.activationLimit,
          instancesCount: license.instancesCount,
        } : null,
      };
    } catch (error) {
      this.logger.error(
        `[PaymentQueryService] Error retrieving payment ${paymentId}:`,
        error,
      );
      return null;
    }
  }

  private formatWhopPayment(p: any) {
    // Whop API returns float dollars (e.g., 34.00 for $34, 348.52 for NOK 348.52).
    // Do NOT multiply by divisor — that would cause double-scaling (34 → 3400).
    // Local-DB paths store BigInt cents and divide by divisor; Whop gives floats directly.
    return {
      id: p.id,
      payment_id: p.id,
      invoice_url: `https://solifyn.com/transactions/payments/${p.id}/print`,
      customer: {
        customer_id: p.user?.id,
        email: p.user?.email,
        name: p.user?.name,
        username: p.user?.username,
      },
      total_amount: Number(p.total || 0),
      subtotal: Number(p.subtotal || p.total || 0),
      application_fee: Number(p.application_fee?.amount || 0),
      currency: p.currency,
      status: p.substatus,
      created_at: p.created_at,
      paidAt: p.paid_at,
      payment_method: p.payment_method?.payment_method_type || 'card',
      billing: {
        street: p.billing_address?.line1,
        city: p.billing_address?.city,
        country: p.billing_address?.country,
      },
      product_cart: [
        {
          id: p.product?.id,
          name: p.product?.title,
          quantity: 1,
          price: Number(p.total || 0),
        },
      ],
      metadata: p.metadata,
      refundable: p.refundable,
    };
  }

  async getLineItems(
    businessId: string,
    paymentId: string,
  ) {
    const payment = await this.findOne(businessId, paymentId);
    return { items: payment?.product_cart || [] };
  }

  async getLedger(businessId: string, paymentId: string) {
    try {
      const p = await (this.prisma as any).payment.findFirst({
        where: {
          businessId,
          OR: [{ id: paymentId }, { whopId: paymentId }],
        },
        include: { refunds: true },
      });

      if (!p) return { items: [] };

      const entries: any[] = [];
      const divisor = getCurrencyDivisor(p.currency);
      const amountValue = (Number(p.amount) || 0) / divisor;
      const subtotal = (Number(p.subtotal) || Number(p.amount) || 0) / divisor;
      const taxAmount =
        p.taxAmount !== null && p.taxAmount !== undefined
          ? Number(p.taxAmount) / divisor
          : amountValue - subtotal;

      entries.push({
        event_type: 'payment',
        amount: amountValue,
        is_credit: true,
        created_at: p.createdAt,
      });

      if (taxAmount > 0) {
        entries.push({
          event_type: 'tax',
          amount: taxAmount,
          is_credit: false,
          created_at: p.createdAt,
        });
      }

      // [FUNC-02] Payment fee = amount - amountAfterFees.
      // This is the most reliable way to compute total fees deducted:
      // it captures everything (platform fee + payment processor fee + any other deductions)
      // without relying on feesBreakdown which can be incomplete or missing.
      const totalFee = amountValue - ((Number(p.amountAfterFees) || Number(p.amount)) / divisor);
      if (totalFee > 0) {
        entries.push({
          event_type: 'payment_fees',
          amount: totalFee,
          is_credit: false,
          created_at: p.createdAt,
          description: 'Payment processing fee',
        });
      }

      if (p.refunds && p.refunds.length > 0) {
        for (const r of p.refunds) {
          const rDivisor = getCurrencyDivisor(r.currency);
          const refundAmt = (Number(r.amount) || 0) / rDivisor;
          if (refundAmt > 0) {
            entries.push({
              event_type: 'refund',
              amount: refundAmt,
              is_credit: false,
              created_at: r.createdAt,
            });
          }
        }
      }

      return { items: entries };
    } catch (error) {
      this.logger.error(`[PaymentQueryService] Error getting ledger:`, error);
      return { items: [] };
    }
  }

  async generateReport(businessId: string, query: any) {
    try {
      const where: any = { businessId };
      if (query.createdAtGte || query.createdAtLte) {
        where.createdAt = {};
        if (query.createdAtGte)
          where.createdAt.gte = new Date(query.createdAtGte);
        if (query.createdAtLte)
          where.createdAt.lte = new Date(query.createdAtLte);
      }
      if (query.status && query.status !== 'all')
        where.substatus = query.status;

      // [FIN-06] Hard limit raised to 10,000 records. If data is truncated, a warning row is appended
      // so the merchant knows to narrow the date range for complete exports.
      const MAX_REPORT_ROWS = 10000;
      const payments = await (this.prisma as any).payment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: MAX_REPORT_ROWS + 1, // Fetch one extra to detect truncation
        include: { refunds: true },
      });

      const isTruncated = payments.length > MAX_REPORT_ROWS;
      const recordsToExport = isTruncated ? payments.slice(0, MAX_REPORT_ROWS) : payments;

      const header =
        'Payment ID,Customer Email,Customer Name,Amount,Currency,Status,Date\n';
      const rows = recordsToExport
        .map((p: any) => {
          const divisor = getCurrencyDivisor(p.currency);
          const amountValue = (Number(p.amount) || 0) / divisor;
          const customerEmail = p.customerEmail || '';
          const customerName = (p.customerName || '').replace(/"/g, '""');
          const status = (() => {
            const successfulRefund = (p.refunds || []).find(
              (r: any) => r.status === 'succeeded',
            );
            if (successfulRefund) {
              const totalRefunded = (p.refunds || [])
                .filter((r: any) => r.status === 'succeeded')
                .reduce((sum: number, r: any) => sum + Number(r.amount), 0);
              return totalRefunded < Number(p.amount)
                ? 'partially_refunded'
                : 'refunded';
            }
            return p.substatus || p.status || 'created';
          })();
          const date = p.createdAt ? new Date(p.createdAt).toISOString() : '';
          return `"${p.whopId || p.id}","${customerEmail}","${customerName}","${amountValue.toFixed(divisor === 1 ? 0 : divisor === 1000 ? 3 : 2)}","${p.currency}","${status}","${date}"`;
        })
        .join('\n');

      const truncationWarning = isTruncated
        ? `\n"WARNING","Report truncated at ${MAX_REPORT_ROWS} rows. Use date filters to export complete data.","","","","",""`
        : '';

      return header + rows + truncationWarning;
    } catch (error: any) {
      this.logger.error(
        '[PaymentQueryService] Error generating report',
        error.message,
      );
      return 'Payment ID,Customer Email,Customer Name,Amount,Currency,Status,Date\n';
    }
  }

  async getDiscountsSummary(
    businessId: string,
    productId: string,
  ) {
    try {
      const payments = await (this.prisma as any).payment.findMany({
        where: {
          businessId,
          whopProductId: productId,
          status: 'succeeded',
          discountCode: {
            not: null,
            notIn: ['', 'null'],
          },
        },
        select: {
          discountCode: true,
          amount: true,
          subtotal: true,
          currency: true,
        },
      });

      const discountMap = new Map<
        string,
        {
          code: string;
          timesUsed: number;
          totalSavings: number;
        }
      >();

      for (const p of payments) {
        const code = p.discountCode;
        if (!code) continue;

        const amt = Number(p.amount) || 0;
        const sub = Number(p.subtotal) || amt;
        const savings = Math.max(0, sub - amt);

        if (discountMap.has(code)) {
          const existing = discountMap.get(code)!;
          existing.timesUsed += 1;
          existing.totalSavings += savings;
        } else {
          discountMap.set(code, {
            code,
            timesUsed: 1,
            totalSavings: savings,
          });
        }
      }

      const items = Array.from(discountMap.values());

      return {
        items,
        total_count: items.length,
      };
    } catch (error) {
      this.logger.error(
        `[PaymentQueryService] Error getting discounts summary for product ${productId}:`,
        error,
      );
      return { items: [], total_count: 0 };
    }
  }
}
