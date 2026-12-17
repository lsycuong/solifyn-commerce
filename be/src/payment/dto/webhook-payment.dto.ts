import { PaymentResponseDto } from './payment-response.dto';

/**
 * Webhook Payload DTOs
 *
 * These interfaces define the EXACT shape of the JSON object
 * delivered to merchants via Svix for each event type.
 *
 * Rules:
 *  - No internal Whop IDs (whopId, whopProductId, whopCheckoutConfigId, …)
 *  - No raw data dumps (rawWhopData, feesBreakdown internals, …)
 *  - No platform-only fields (voidable, promoCode, syncSource, lastWebhookId, …)
 *  - Decimal values are serialised as number strings (Prisma Decimal → string)
 */

// ─── Payment ─────────────────────────────────────────────────────────────────

export interface WebhookPaymentCustomer {
  customerId: string | null;
  customerEmail: string | null;
  customerName: string | null;
  customerUsername: string | null;
}

export interface WebhookPaymentBillingAddress {
  name?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
}

export interface WebhookPaymentPayload {
  /** Internal payment ID (pay_...) */
  id: string;

  // ── Status ────────────────────────────────────────────────────────────────
  status: string;
  substatus: string | null;

  // ── Customer ──────────────────────────────────────────────────────────────
  customerId: string | null;
  customerEmail: string | null;
  customerName: string | null;
  customerUsername: string | null;

  // ── Product / Plan ────────────────────────────────────────────────────────
  productTitle: string | null;
  productRoute: string | null;
  planId: string | null;
  membershipId: string | null;
  membershipStatus: string | null;
  billingReason: string | null;

  // ── Amounts (dollar values, 2 d.p.) ──────────────────────────────────────
  amount: string | null;
  subtotal: string | null;
  usdTotal: string | null;
  feeAmount: string | null;
  amountAfterFees: string | null;
  taxAmount: string | null;
  taxBehavior: string | null;
  taxRefundedAmount: string | null;
  refundedAmount: string;
  settlementAmount: string | null;
  settlementCurrency: string | null;
  settlementExchangeRate: string | null;
  currency: string;

  // ── Flags ─────────────────────────────────────────────────────────────────
  refundable: boolean;
  retryable: boolean;
  autoRefunded: boolean;

  // ── Payment Method ────────────────────────────────────────────────────────
  paymentMethod: string | null;
  cardBrand: string | null;
  cardLast4: string | null;
  cardExpMonth: number | null;
  cardExpYear: number | null;

  // ── Billing Address ───────────────────────────────────────────────────────
  billingAddress: WebhookPaymentBillingAddress | null;

  // ── Fulfilment ────────────────────────────────────────────────────────────
  licenseKey: string | null;
  filesSnapshot: any[] | null;

  // ── Checkout ─────────────────────────────────────────────────────────────
  checkoutId: string | null;
  discountCode: string | null;
  failureMessage: string | null;

  // ── Timestamps ────────────────────────────────────────────────────────────
  paidAt: Date | string | null;
  refundedAt: Date | string | null;
  disputeAlertedAt: Date | string | null;
  lastPaymentAttempt: Date | string | null;
  nextPaymentAttempt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;

  // ── Event Metadata ────────────────────────────────────────────────────────
  paymentEventType: string | null;
  lastEventType: string | null;
  businessId: string;
}

/**
 * Build a clean, merchant-safe webhook payload from an internal Payment DB row.
 */
export function buildPaymentWebhookPayload(payment: any): WebhookPaymentPayload {
  return {
    id: payment.id,

    status: payment.status,
    substatus: payment.substatus ?? null,

    customerId: payment.customerWhopId ?? null,
    customerEmail: payment.customerEmail ?? null,
    customerName: payment.customerName ?? null,
    customerUsername: payment.customerUsername ?? null,

    productTitle: payment.productTitle ?? null,
    productRoute: payment.productRoute ?? null,
    planId: payment.planId ?? null,
    membershipId: payment.membershipId ?? null,
    membershipStatus: payment.membershipStatus ?? null,
    billingReason: payment.billingReason ?? null,

    amount: payment.amount?.toString() ?? null,
    subtotal: payment.subtotal?.toString() ?? null,
    usdTotal: payment.usdTotal?.toString() ?? null,
    feeAmount: payment.feeAmount?.toString() ?? null,
    amountAfterFees: payment.amountAfterFees?.toString() ?? null,
    taxAmount: payment.taxAmount?.toString() ?? null,
    taxBehavior: payment.taxBehavior ?? null,
    taxRefundedAmount: payment.taxRefundedAmount?.toString() ?? null,
    refundedAmount: payment.refundedAmount?.toString() ?? '0',
    settlementAmount: payment.settlementAmount?.toString() ?? null,
    settlementCurrency: payment.settlementCurrency ?? null,
    settlementExchangeRate: payment.settlementExchangeRate?.toString() ?? null,
    currency: payment.currency ?? 'USD',

    refundable: !!payment.refundable,
    retryable: !!payment.retryable,
    autoRefunded: !!payment.autoRefunded,

    paymentMethod: payment.paymentMethod ?? null,
    cardBrand: payment.cardBrand ?? null,
    cardLast4: payment.cardLast4 ?? null,
    cardExpMonth: payment.cardExpMonth ?? null,
    cardExpYear: payment.cardExpYear ?? null,

    billingAddress: payment.billingAddress ?? null,

    licenseKey: payment.licenseKey ?? null,
    filesSnapshot: payment.filesSnapshot ?? null,

    checkoutId: payment.checkoutId ?? null,
    discountCode: payment.discountCode ?? null,
    failureMessage: payment.failureMessage ?? null,

    paidAt: payment.paidAt ?? null,
    refundedAt: payment.refundedAt ?? null,
    disputeAlertedAt: payment.disputeAlertedAt ?? null,
    lastPaymentAttempt: payment.lastPaymentAttempt ?? null,
    nextPaymentAttempt: payment.nextPaymentAttempt ?? null,
    createdAt: payment.createdAt,
    updatedAt: payment.updatedAt,

    paymentEventType: payment.paymentEventType ?? null,
    lastEventType: payment.lastEventType ?? null,
    businessId: payment.businessId,
  };
}

export function buildPaymentSucceededWebhookPayload(
  payment: any,
  business?: any,
  addonItems: any[] = [],
): PaymentResponseDto {
  // payment.amount and all monetary fields are already stored in subunit-cents (BigInt in DB).
  // Do NOT multiply by 100 — that would inflate the value 100x.
  // addonItems[].price is also already in subunit-cents (passed from webhook-payment.service).
  const totalAmount = Number(payment.amount || 0);
  
  const product_cart = [
    {
      id: payment.whopProductId || '',
      name: payment.productTitle || 'Digital Product',
      quantity: 1,
      // addonItems prices are in subunit-cents — subtract them from the cents total
      price: totalAmount - addonItems.reduce((sum, item) => sum + item.price, 0),
      pricingType: payment.billingReason?.includes('subscription')
        ? 'renewal'
        : 'one_time',
    },
    ...addonItems,
  ];

  const billing = payment.billingAddress;

  return {
    id: payment.id,
    invoice_url: `https://solifyn.com/transactions/payments/${payment.id}/print`,
    customer: {
      customer_id: payment.customerWhopId || '',
      email: payment.customerEmail || '',
      name: payment.customerName || '',
      username: payment.customerUsername ?? undefined,
    },
    // All monetary amounts are in subunit-cents as stored in DB — no conversion needed
    total_amount: totalAmount,
    subtotal: Number(payment.subtotal || payment.amount || 0),
    usdTotal: payment.usdTotal !== null && payment.usdTotal !== undefined ? Number(payment.usdTotal) : undefined,
    tax_amount: Number(payment.taxAmount || 0),
    application_fee: Number(payment.feeAmount || 0),
    amount_after_fees: Number(payment.amountAfterFees || 0),
    currency: payment.currency?.toLowerCase() || 'usd',
    status: (() => {
      const successfulRefund = (payment.refunds || []).find(
        (r: any) => r.status === 'succeeded',
      );
      if (successfulRefund) {
        // Both r.amount and payment.amount are in subunit-cents — comparison is valid
        const isPartial =
          (payment.refunds || [])
            .filter((r: any) => r.status === 'succeeded')
            .reduce((sum: number, r: any) => sum + Number(r.amount), 0) <
          Number(payment.amount);
        return isPartial ? 'partially_refunded' : 'refunded';
      }
      return payment.status?.toLowerCase() || payment.substatus || 'created';
    })(),
    created_at: payment.createdAt instanceof Date ? payment.createdAt.toISOString() : payment.createdAt,
    paidAt: payment.paidAt
      ? (payment.paidAt instanceof Date ? payment.paidAt.toISOString() : payment.paidAt)
      : undefined,
    payment_method: payment.paymentMethod || 'card',
    card_last_four: payment.cardLast4 ?? undefined,
    card_network: payment.cardBrand ?? undefined,
    card_type: payment.cardBrand ?? undefined,
    billing: billing
      ? {
          street: billing.line1 ?? undefined,
          city: billing.city ?? undefined,
          state: billing.state ?? undefined,
          zipcode: billing.postal_code ?? undefined,
          country: billing.country ?? undefined,
        }
      : undefined,
    product_cart,
    metadata: payment.metadata || undefined,
    order: {
      filesSnapshot: payment.filesSnapshot || [],
      licenseKey: payment.licenseKey ?? undefined,
      status: payment.status,
    },
    refundable: !!payment.refundable,
    refunds: (payment.refunds || []).map((r: any) => ({
      refund_id: r.whopId || r.id,
      payment_id: payment.whopId || payment.id,
      // r.amount is already in subunit-cents — no * 100 needed
      amount: Number(r.amount || 0),
      currency: r.currency?.toLowerCase() || 'usd',
      status: r.status,
      reason: r.reason ?? undefined,
      // Both amounts are in subunit-cents — comparison valid
      is_partial: Number(r.amount) < Number(payment.amount),
      created_at: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    })),
    businessId: business?.whopId || payment.businessId,
    businessName: business?.title || 'Unknown Business',
    billing_reason: payment.billingReason ?? undefined,
  };
}


// ─── Refund ──────────────────────────────────────────────────────────────────

export interface WebhookRefundPayload {
  id: string;
  paymentId: string;
  amount: string;
  currency: string;
  status: string;
  reason: string | null;
  referenceValue: string | null;
  provider: string | null;
  providerCreatedAt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export function buildRefundWebhookPayload(refund: any): WebhookRefundPayload {
  return {
    id: refund.id,
    paymentId: refund.paymentId,
    amount: refund.amount?.toString() ?? '0',
    currency: refund.currency ?? 'USD',
    status: refund.status,
    reason: refund.reason ?? null,
    referenceValue: refund.referenceValue ?? null,
    provider: refund.provider ?? null,
    providerCreatedAt: refund.providerCreatedAt ?? null,
    createdAt: refund.createdAt,
    updatedAt: refund.updatedAt,
  };
}

// ─── Dispute ─────────────────────────────────────────────────────────────────

export interface WebhookDisputePayload {
  id: string;
  paymentId: string;
  amount: string;
  currency: string;
  status: string;
  reason: string | null;
  editable: boolean;
  needsResponseBy: Date | string | null;
  customerName: string | null;
  customerEmail: string | null;
  notes: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export function buildDisputeWebhookPayload(dispute: any): WebhookDisputePayload {
  return {
    id: dispute.id,
    paymentId: dispute.paymentId,
    amount: dispute.amount?.toString() ?? '0',
    currency: dispute.currency ?? 'USD',
    status: dispute.status,
    reason: dispute.reason ?? null,
    editable: !!dispute.editable,
    needsResponseBy: dispute.needsResponseBy ?? null,
    customerName: dispute.customerName ?? null,
    customerEmail: dispute.customerEmail ?? null,
    notes: dispute.notes ?? null,
    createdAt: dispute.createdAt,
    updatedAt: dispute.updatedAt,
  };
}
