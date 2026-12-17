/**
 * OpenAPI Webhook Definitions for Svix Event Catalog.
 *
 * Each key is a Svix event type. The value is an OpenAPI PathItem
 * describing the request body schema the merchant endpoint will receive.
 *
 * Schemas here MUST exactly match the builder functions in:
 *   src/payment/dto/webhook-payment.dto.ts
 */

// ─── Helper: reusable webhook entry builder ──────────────────────────────────

function webhookEntry(
  summary: string,
  description: string,
  schema: Record<string, any>,
  example?: Record<string, any>,
) {
  const content: any = { schema };
  if (example) content.example = example;
  return {
    post: {
      summary,
      description,
      requestBody: {
        content: { 'application/json': content },
      },
      responses: {
        '200': { description: 'Webhook processed successfully.' },
      },
    },
  };
}

// ─── Inline Schemas ──────────────────────────────────────────────────────────

/** Matches WebhookPaymentPayload in webhook-payment.dto.ts */
export const paymentWebhookSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', description: 'Internal payment ID.', example: 'pay_019e60cb...' },
    status: { type: 'string', example: 'created' },
    substatus: { type: 'string', nullable: true, example: 'incomplete' },
    customerId: { type: 'string', nullable: true },
    customerEmail: { type: 'string', nullable: true },
    customerName: { type: 'string', nullable: true },
    customerUsername: { type: 'string', nullable: true },
    productTitle: { type: 'string', nullable: true },
    productRoute: { type: 'string', nullable: true },
    planId: { type: 'string', nullable: true },
    membershipId: { type: 'string', nullable: true },
    membershipStatus: { type: 'string', nullable: true },
    billingReason: { type: 'string', nullable: true, example: 'subscription_create' },
    amount: { type: 'string', nullable: true, description: 'Dollar value, 2 d.p.', example: '100.00' },
    subtotal: { type: 'string', nullable: true, example: '100.00' },
    usdTotal: { type: 'string', nullable: true, example: '100.00' },
    feeAmount: { type: 'string', nullable: true, example: '3.25' },
    amountAfterFees: { type: 'string', nullable: true, example: '96.75' },
    taxAmount: { type: 'string', nullable: true },
    taxBehavior: { type: 'string', nullable: true },
    taxRefundedAmount: { type: 'string', nullable: true },
    refundedAmount: { type: 'string', example: '0' },
    settlementAmount: { type: 'string', nullable: true },
    settlementCurrency: { type: 'string', nullable: true },
    settlementExchangeRate: { type: 'string', nullable: true },
    currency: { type: 'string', example: 'USD' },
    refundable: { type: 'boolean' },
    retryable: { type: 'boolean' },
    autoRefunded: { type: 'boolean' },
    paymentMethod: { type: 'string', nullable: true, example: 'card' },
    cardBrand: { type: 'string', nullable: true, example: 'visa' },
    cardLast4: { type: 'string', nullable: true, example: '4242' },
    cardExpMonth: { type: 'integer', nullable: true },
    cardExpYear: { type: 'integer', nullable: true },
    billingAddress: {
      type: 'object',
      nullable: true,
      properties: {
        name: { type: 'string' },
        line1: { type: 'string' },
        line2: { type: 'string' },
        city: { type: 'string' },
        state: { type: 'string' },
        country: { type: 'string' },
        postal_code: { type: 'string' },
      },
    },
    licenseKey: { type: 'string', nullable: true },
    filesSnapshot: { type: 'array', nullable: true, items: { type: 'object' } },
    checkoutId: { type: 'string', nullable: true },
    discountCode: { type: 'string', nullable: true },
    failureMessage: { type: 'string', nullable: true },
    paidAt: { type: 'string', format: 'date-time', nullable: true },
    refundedAt: { type: 'string', format: 'date-time', nullable: true },
    disputeAlertedAt: { type: 'string', format: 'date-time', nullable: true },
    lastPaymentAttempt: { type: 'string', format: 'date-time', nullable: true },
    nextPaymentAttempt: { type: 'string', format: 'date-time', nullable: true },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
    paymentEventType: { type: 'string', nullable: true },
    lastEventType: { type: 'string', nullable: true },
    businessId: { type: 'string' },
  },
};

/** Matches WebhookRefundPayload in webhook-payment.dto.ts */
export const refundWebhookSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', description: 'Internal refund ID.', example: 'ref_abc123' },
    paymentId: { type: 'string', example: 'pay_019e60cb...' },
    amount: { type: 'string', description: 'Dollar value, 2 d.p.', example: '25.00' },
    currency: { type: 'string', example: 'USD' },
    status: { type: 'string', example: 'succeeded' },
    reason: { type: 'string', nullable: true, example: 'requested_by_customer' },
    referenceValue: { type: 'string', nullable: true },
    provider: { type: 'string', nullable: true, example: 'stripe' },
    providerCreatedAt: { type: 'string', format: 'date-time', nullable: true },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};

/** Matches WebhookDisputePayload in webhook-payment.dto.ts */
export const disputeWebhookSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', description: 'Internal dispute ID.', example: 'dsp_abc123' },
    paymentId: { type: 'string', example: 'pay_019e60cb...' },
    amount: { type: 'string', description: 'Dollar value, 2 d.p.', example: '100.00' },
    currency: { type: 'string', example: 'USD' },
    status: { type: 'string', example: 'needs_response' },
    reason: { type: 'string', nullable: true, example: 'fraudulent' },
    editable: { type: 'boolean' },
    needsResponseBy: { type: 'string', format: 'date-time', nullable: true },
    customerName: { type: 'string', nullable: true },
    customerEmail: { type: 'string', nullable: true },
    notes: { type: 'string', nullable: true },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};

export const subscriptionSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', description: 'The subscription ID.' },
    status: { type: 'string', description: 'Current status of the subscription.' },
    cancelAtPeriodEnd: { type: 'boolean' },
    renewalPeriodStart: { type: 'string', format: 'date-time', nullable: true },
    renewalPeriodEnd: { type: 'string', format: 'date-time', nullable: true },
    currency: { type: 'string' },
    amount: { type: 'number' },
    customerId: { type: 'string', nullable: true },
    customerEmail: { type: 'string', nullable: true },
    customerName: { type: 'string', nullable: true },
    productId: { type: 'string', nullable: true },
    productTitle: { type: 'string', nullable: true },
    createdAt: { type: 'string', format: 'date-time', nullable: true },
    updatedAt: { type: 'string', format: 'date-time', nullable: true },
  },
};

export const entitlementGrantWebhookSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', description: 'The unique entitlement grant ID.', format: 'uuid', example: 'grant_123456' },
    businessId: { type: 'string', description: 'The business ID context.', format: 'uuid', example: 'biz_123456' },
    customerId: { type: 'string', description: 'The customer ID.', format: 'uuid', example: 'cust_123456' },
    paymentId: { type: 'string', description: 'Associated payment transaction ID.', format: 'uuid', nullable: true, example: 'pay_123456' },
    productId: { type: 'string', description: 'The purchased product ID.', format: 'uuid', example: 'prod_123456' },
    type: { type: 'string', description: 'The type of entitlement (e.g. GITHUB).', example: 'GITHUB' },
    githubRepo: { type: 'string', description: 'Target GitHub repository (owner/repo) if type is GITHUB.', nullable: true, example: 'solifyn/premium-app' },
    githubPermission: { type: 'string', description: 'GitHub access permission level if type is GITHUB.', nullable: true, example: 'pull' },
    githubUsername: { type: 'string', description: 'The connected customer GitHub username.', nullable: true, example: 'octocat' },
    status: { type: 'string', description: 'Delivery status of the collaborator invite (pending, delivered, failed, revoked).', example: 'pending' },
    oauthUrl: { type: 'string', description: 'OAuth URL to redirect the customer to.', nullable: true, example: 'https://github.com/login/oauth/authorize...' },
    errorDetails: { type: 'string', description: 'Error message if invitation delivery failed.', nullable: true, example: 'Permission denied' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};


// ─── Example: payment.created ─────────────────────────────────────────────────

const paymentCreatedExample = {
  id: 'pay_123',
  status: 'created',
  substatus: 'incomplete',
  customerId: 'usr_123',
  customerEmail: 'customer@example.com',
  customerName: 'John Doe',
  customerUsername: 'johndoe',
  productTitle: 'SaaS Pro Access',
  productRoute: 'saas-pro-access',
  planId: 'plan_123',
  membershipId: 'mem_123',
  membershipStatus: 'drafted',
  billingReason: 'subscription_create',
  amount: '29.00',
  subtotal: '29.00',
  usdTotal: '29.00',
  feeAmount: '1.50',
  amountAfterFees: '27.50',
  taxAmount: null,
  taxBehavior: null,
  taxRefundedAmount: null,
  refundedAmount: '0',
  settlementAmount: '29.00',
  settlementCurrency: 'usd',
  settlementExchangeRate: null,
  currency: 'USD',
  refundable: false,
  retryable: false,
  autoRefunded: false,
  paymentMethod: null,
  cardBrand: null,
  cardLast4: null,
  cardExpMonth: null,
  cardExpYear: null,
  billingAddress: {
    name: 'John Doe',
    line1: '123 Main St',
    line2: '',
    city: 'San Francisco',
    state: 'CA',
    country: 'US',
    postal_code: '94105',
  },
  licenseKey: null,
  filesSnapshot: null,
  checkoutId: null,
  discountCode: null,
  failureMessage: null,
  paidAt: '2026-05-25T20:20:05.000Z',
  refundedAt: null,
  disputeAlertedAt: null,
  lastPaymentAttempt: null,
  nextPaymentAttempt: '2026-05-25T20:20:05.000Z',
  createdAt: '2026-05-25T20:20:06.000Z',
  updatedAt: '2026-05-25T20:20:06.000Z',
  paymentEventType: 'payment.created',
  lastEventType: 'payment.created',
  businessId: 'biz_123',
};

// ─── Webhook Definitions ─────────────────────────────────────────────────────

export function buildWebhookDefinitions(): Record<string, any> {
  return {
    // ── Payment Events ─────────────────────────────────────────────────────
    'payment.created': webhookEntry(
      'Payment Created',
      'Occurs when a new payment is initiated (e.g., at checkout start or subscription creation). The payment may still be in an incomplete or pending state.',
      { $ref: '#/components/schemas/WebhookPaymentPayload' },
      paymentCreatedExample,
    ),
    'payment.succeeded': webhookEntry(
      'Payment Succeeded',
      'Occurs when a customer payment is confirmed as succeeded.',
      { $ref: '#/components/schemas/Order' },
    ),
    'payment.failed': webhookEntry(
      'Payment Failed',
      'Occurs when a customer payment attempt fails.',
      { $ref: '#/components/schemas/Order' },
    ),

    // ── Refund Events ──────────────────────────────────────────────────────
    'refund.succeeded': webhookEntry(
      'Refund Succeeded',
      'Occurs when a payment refund is confirmed as succeeded.',
      { $ref: '#/components/schemas/WebhookRefundPayload' },
    ),
    'refund.failed': webhookEntry(
      'Refund Failed',
      'Occurs when a payment refund fails.',
      { $ref: '#/components/schemas/WebhookRefundPayload' },
    ),

    // ── Dispute Events ─────────────────────────────────────────────────────
    'dispute.created': webhookEntry(
      'Dispute Created',
      'Occurs when a payment charge is disputed by the customer (chargeback initiated).',
      { $ref: '#/components/schemas/WebhookDisputePayload' },
    ),
    'dispute.won': webhookEntry(
      'Dispute Won',
      'Occurs when a dispute challenge is won by the merchant.',
      { $ref: '#/components/schemas/WebhookDisputePayload' },
    ),
    'dispute.lost': webhookEntry(
      'Dispute Lost',
      'Occurs when a dispute challenge is lost and the funds are returned to the cardholder.',
      { $ref: '#/components/schemas/WebhookDisputePayload' },
    ),

    // ── Subscription Events ────────────────────────────────────────────────
    'subscription.created': webhookEntry(
      'Subscription Created',
      'Occurs when a customer subscription is successfully started.',
      { $ref: '#/components/schemas/WebhookSubscriptionPayload' },
    ),
    'subscription.updated': webhookEntry(
      'Subscription Updated',
      'Occurs when a customer subscription is updated (e.g., cancel at period end changes).',
      { $ref: '#/components/schemas/WebhookSubscriptionPayload' },
    ),
    'subscription.deactivated': webhookEntry(
      'Subscription Deactivated',
      'Occurs when a customer subscription is deactivated or expired.',
      { $ref: '#/components/schemas/WebhookSubscriptionPayload' },
    ),

    // ── License Events ─────────────────────────────────────────────────────
    'license.created': webhookEntry(
      'License Created',
      'Occurs when a new software license key is created or assigned to a customer purchase.',
      { $ref: '#/components/schemas/WebhookLicensePayload' },
    ),
    'license.revoked': webhookEntry(
      'License Revoked',
      'Occurs when a software license key is revoked (e.g., due to subscription cancellation, refund, or dispute).',
      { $ref: '#/components/schemas/WebhookLicensePayload' },
    ),

    // ── Entitlement Grant Events ───────────────────────────────────────────
    'entitlement_grant.created': webhookEntry(
      'Entitlement Grant Created',
      'Occurs when a new entitlement grant is created (e.g., at checkout completion if the product has GitHub access). The collaborator invitation is pending.',
      { $ref: '#/components/schemas/WebhookEntitlementGrantPayload' },
    ),
    'entitlement_grant.delivered': webhookEntry(
      'Entitlement Grant Delivered',
      'Occurs when the customer successfully connects their GitHub account and the collaborator invitation is successfully delivered.',
      { $ref: '#/components/schemas/WebhookEntitlementGrantPayload' },
    ),
    'entitlement_grant.failed': webhookEntry(
      'Entitlement Grant Failed',
      'Occurs when invitation delivery fails (e.g., if the user GitHub account is flagged or invitation limit is reached).',
      { $ref: '#/components/schemas/WebhookEntitlementGrantPayload' },
    ),
    'entitlement_grant.revoked': webhookEntry(
      'Entitlement Grant Revoked',
      'Occurs when the customer access is removed from the repository (manually or automatically via subscription cancel/refund).',
      { $ref: '#/components/schemas/WebhookEntitlementGrantPayload' },
    ),
  };

}
