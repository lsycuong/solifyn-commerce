import { WebhookService } from '../src/webhook/webhook.service';
import { MailService } from '../src/mail/mail.service';
import { WebhookPaymentService } from '../src/webhook/services/webhook-payment.service';
import { WebhookRefundService } from '../src/webhook/services/webhook-refund.service';
import { WebhookDisputeService } from '../src/webhook/services/webhook-dispute.service';
import { WebhookPayoutService } from '../src/webhook/services/webhook-payout.service';
import { WebhookMembershipService } from '../src/webhook/services/webhook-membership.service';

describe('Webhook Service Logic', () => {
  let service: WebhookService;
  let prisma: any;
  let mailService: any;

  beforeEach(() => {
    // 1. Mock Prisma
    prisma = {
      business: { findUnique: jest.fn(), update: jest.fn() },
      payment: {
        findUnique: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
        upsert: jest.fn(),
      },
      dispute: { upsert: jest.fn(), findMany: jest.fn().mockResolvedValue([]) },
      refund: { findMany: jest.fn().mockResolvedValue([]), upsert: jest.fn(), update: jest.fn() },
      product: { findFirst: jest.fn(), update: jest.fn() },
      license: { findFirst: jest.fn(), update: jest.fn().mockResolvedValue({ id: 'lic_1', key: 'KEY-123', status: 'SOLD', businessId: 'biz_123', productId: 'prod_1', createdAt: new Date(), updatedAt: new Date() }) },
      balanceTransaction: {
        findFirst: jest.fn(),
        create: jest.fn(),
        createMany: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      withdrawal: { upsert: jest.fn() },
      checkout: { findUnique: jest.fn(), update: jest.fn() },
      customer: { upsert: jest.fn().mockResolvedValue({ id: 'cust_123' }) },
      affiliateLedger: { findUnique: jest.fn().mockResolvedValue(null), findFirst: jest.fn().mockResolvedValue(null), findMany: jest.fn().mockResolvedValue([]), create: jest.fn() },
      commissionLedger: { findUnique: jest.fn().mockResolvedValue(null), findFirst: jest.fn().mockResolvedValue(null), findMany: jest.fn().mockResolvedValue([]), create: jest.fn(), updateMany: jest.fn().mockResolvedValue({ count: 0 }) },
      $transaction: jest.fn().mockImplementation((cb) => cb(prisma)),
      $queryRaw: jest.fn().mockResolvedValue([{ id: 'pay_123' }]),
      $queryRawUnsafe: jest.fn().mockResolvedValue([]),
      $executeRawUnsafe: jest.fn().mockResolvedValue(1),
    };

    // 2. Mock MailService
    mailService = {
      sendOrderConfirmation: jest.fn(),
    } as any;

    const licenseService = {
      revokeByPaymentId: jest.fn(),
      revokeByMembershipId: jest.fn(),
      createLicense: jest.fn(),
    } as any;

    const whopUsageBillingService = {
      resetPlanToFixedPrice: jest.fn(),
    } as any;

    const notificationDispatcher = {
      dispatch: jest.fn(),
    } as any;

    const recoveryService = {
      cancelPendingRecoveryEmails: jest.fn(),
      handlePaymentFailed: jest.fn(),
      handleCheckoutIncomplete: jest.fn(),
      handleMembershipEvent: jest.fn(),
    } as any;

    const whopService = {
      listPaymentFees: jest.fn(),
    } as any;

    const svixService = {
      sendMessage: jest.fn().mockResolvedValue({}),
    } as any;

    const checkoutService = {
      createSession: jest.fn(),
    } as any;

    const operationalWebhookService = {
      dispatchEvent: jest.fn(),
    } as any;

    // Instantiate sub-services
    const paymentService = new WebhookPaymentService(
      prisma,
      mailService,
      licenseService,
      whopUsageBillingService,
      notificationDispatcher,
      recoveryService,
      whopService,
      svixService,
      checkoutService,
    );

    const refundService = new WebhookRefundService(
      prisma,
      licenseService,
      notificationDispatcher,
      svixService,
      mailService,
    );

    const disputeService = new WebhookDisputeService(
      prisma,
      licenseService,
      notificationDispatcher,
      svixService,
    );

    const payoutService = new WebhookPayoutService(
      prisma,
      notificationDispatcher,
    );

    const membershipService = new WebhookMembershipService(
      prisma,
      licenseService,
      notificationDispatcher,
      recoveryService,
      svixService,
      mailService,
    );

    // 3. Initialize Service
    service = new WebhookService(
      paymentService,
      refundService,
      disputeService,
      payoutService,
      membershipService,
      prisma,
      svixService,
      operationalWebhookService,
    );
  });

  it('should process payment.succeeded and trigger fulfillment', async () => {
    const mockBiz = {
      id: 'biz_123',
      livemode: true,
      merchant: { email: 'test@example.com', notifyOnSuccess: true },
    };

    prisma.product.findFirst.mockResolvedValue({
      id: 'prod_1',
      whopId: 'prod_whop_1',
      stock: 10,
      hasLicenseKey: true,
      productFiles: [],
    });

    prisma.license.findFirst.mockResolvedValue({ id: 'lic_1', key: 'KEY-123' });
    prisma.payment.findUnique.mockResolvedValue(null); // Force create
    prisma.payment.create.mockResolvedValue({ id: 'pay_internal_1' });

    const payload = {
      type: 'payment.succeeded',
      id: 'msg_pay_1',
      data: {
        id: 'pay_whop_1',
        total: 100,
        currency: 'usd',
        amount_after_fees: 98,
        product: { id: 'prod_whop_1' },
        user: { email: 'customer@example.com' },
      },
    };

    await service.processWebhook(payload, 'biz_123', mockBiz);

    // Verify Stock decrement
    expect(prisma.product.update).toHaveBeenCalledWith({
      where: { id: 'prod_1' },
      data: { stock: { decrement: 1 } },
    });

    // Verify License marked as SOLD
    expect(prisma.license.update).toHaveBeenCalledWith({
      where: { id: 'lic_1' },
      data: expect.objectContaining({ status: 'SOLD' }),
    });

    // Verify Payment created
    expect(prisma.payment.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'succeeded',
        }),
      }),
    );
  });

  it('should handle refund.created and update payment totals', async () => {
    const mockBiz = { id: 'biz_123', livemode: true };
    const mockPayment = {
      id: 'pay_123',
      whopId: 'pay_whop_123',
      amount: 10.0,
      status: 'succeeded',
    };
    prisma.payment.findUnique.mockResolvedValue(mockPayment);
    prisma.refund.findMany.mockResolvedValue([
      { amount: 5.0, status: 'succeeded' },
    ]);

    const payload = {
      type: 'refund.created',
      data: {
        id: 'rf_999',
        amount: 5.0,
        status: 'succeeded',
        payment: { id: 'pay_whop_123' },
      },
    };

    prisma.refund.upsert.mockResolvedValue({ id: 'ref_internal_1', status: 'succeeded', amount: 5.0 });

    await service.processWebhook(payload, 'biz_123', mockBiz);

    // Verify Refund was created
    expect(prisma.refund.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { whopId: 'rf_999' },
      }),
    );

    // Verify Payment update
    expect(prisma.payment.update).toHaveBeenCalledWith({
      where: { id: 'pay_123' },
      data: expect.objectContaining({
        refundedAmount: 5n,
        substatus: 'partially_refunded',
      }),
    });
  });

  it('should handle dispute.created and mark payment as REFUNDED if visa_rdr is true', async () => {
    const mockBiz = { id: 'biz_123', livemode: true };
    const mockPayment = { id: 'pay_123', whopId: 'pay_whop_123' };
    prisma.payment.findUnique.mockResolvedValue(mockPayment);
    prisma.dispute.upsert.mockResolvedValue({ id: 'dsp_internal_1' });

    const payload = {
      type: 'dispute.created',
      data: {
        id: 'dspt_123',
        status: 'warning_needs_response',
        visa_rdr: true,
        amount: 100,
        payment: { id: 'pay_whop_123' },
      },
    };

    await service.processWebhook(payload, 'biz_123', mockBiz);

    expect(prisma.dispute.upsert).toHaveBeenCalled();
    expect(prisma.payment.update).toHaveBeenCalledWith({
      where: { id: 'pay_123' },
      data: expect.objectContaining({
        status: 'REFUNDED',
        substatus: 'dispute_closed',
      }),
    });
  });

  it('should update user plan to Pro after payment.succeeded webhook', async () => {
    const mockBiz = {
      id: 'biz_123',
      livemode: true,
    };

    const { PLATFORM_PLANS } = require('../src/billing/plans.config');
    const proPlan = PLATFORM_PLANS.find((p: any) => p.id === 'PRO');
    const proProductId = proPlan ? proPlan.whopProductId : 'prod_Z6WUp3C9rHoCS';

    prisma.product.findFirst.mockResolvedValue(null);
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.payment.create.mockResolvedValue({ id: 'pay_internal_1' });
    prisma.business.update = jest.fn().mockResolvedValue({});

    const payload = {
      type: 'payment.succeeded',
      id: 'msg_pay_2',
      data: {
        id: 'pay_whop_2',
        total: 2000,
        currency: 'usd',
        amount_after_fees: 1940,
        product: { id: proProductId },
        user: { email: 'customer@example.com' },
        metadata: {
          upgradingBusinessId: 'biz_123',
        },
      },
    };

    await service.processWebhook(payload, 'biz_123', mockBiz);

    expect(prisma.business.update).toHaveBeenCalledWith({
      where: { id: 'biz_123' },
      data: {
        plan: 'PRO',
        applicationFeePercent: 0.022,
        applicationFeeFlat: 30,
      },
    });
  });

  it('should be idempotent if same webhook fires twice', async () => {
    const mockBiz = { id: 'biz_123', livemode: true };
    const mockPayment = { id: 'pay_123', whopId: 'pay_whop_1' };
    prisma.payment.findUnique.mockResolvedValue(mockPayment);
    prisma.payment.update = jest.fn().mockResolvedValue(mockPayment);
    prisma.payment.create = jest.fn();

    const payload = {
      type: 'payment.succeeded',
      id: 'msg_pay_1',
      data: {
        id: 'pay_whop_1',
        total: 100,
        currency: 'usd',
        amount_after_fees: 98,
        product: { id: 'prod_whop_1' },
        user: { email: 'customer@example.com' },
      },
    };

    await service.processWebhook(payload, 'biz_123', mockBiz);

    expect(prisma.payment.update).toHaveBeenCalled();
    expect(prisma.payment.create).not.toHaveBeenCalled();
  });

  it('should not process Business plan (hidden)', async () => {
    const mockBiz = {
      id: 'biz_123',
      livemode: true,
    };

    const { PLATFORM_PLANS } = require('../src/billing/plans.config');
    const bizPlan = PLATFORM_PLANS.find((p: any) => p.id === 'BUSINESS');
    const bizProductId = bizPlan ? bizPlan.whopProductId : 'prod_2klrIimfR4RCQ';

    prisma.product.findFirst.mockResolvedValue(null);
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.payment.create.mockResolvedValue({ id: 'pay_internal_1' });
    prisma.business.update = jest.fn();

    const payload = {
      type: 'payment.succeeded',
      id: 'msg_pay_3',
      data: {
        id: 'pay_whop_3',
        total: 10000,
        currency: 'usd',
        amount_after_fees: 9600,
        product: { id: bizProductId },
        user: { email: 'customer@example.com' },
        metadata: {
          upgradingBusinessId: 'biz_123',
        },
      },
    };

    await service.processWebhook(payload, 'biz_123', mockBiz);

    expect(prisma.business.update).not.toHaveBeenCalled();
  });

  it('should apply correct Starter rate: 2.6% + $0.35', () => {
    const { PLATFORM_PLANS } = require('../src/billing/plans.config');
    const starterPlan = PLATFORM_PLANS.find((p: any) => p.id === 'STARTER');
    expect(starterPlan.feePercent).toBe(0.026);
    expect(starterPlan.feeFlat).toBe(0.35);
  });

  it('should apply correct Pro rate: 2.2% + $0.30', () => {
    const { PLATFORM_PLANS } = require('../src/billing/plans.config');
    const proPlan = PLATFORM_PLANS.find((p: any) => p.id === 'PRO');
    expect(proPlan.feePercent).toBe(0.022);
    expect(proPlan.feeFlat).toBe(0.30);
  });
});

describe('Webhook Controller Signature Verification', () => {
  it('should not update plan if webhook signature is invalid', async () => {
    const mockPrisma = {
      business: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'biz_123',
          whopWebhookSecret: 'sec_123',
          whopApiKey: 'key_123',
        }),
      },
    } as any;

    const mockWebhookService = {} as any;
    const mockQueue = { add: jest.fn() } as any;

    const { WebhookController } = require('../src/webhook/webhook.controller');
    const { UnauthorizedException } = require('@nestjs/common');

    const controller = new WebhookController(mockPrisma, mockWebhookService, mockQueue);

    const mockReq = {
      rawBody: Buffer.from('invalid body'),
    } as any;

    await expect(
      controller.handleWebhook(
        {},
        { 'x-whop-signature': 'invalid' },
        mockReq,
        'biz_123',
      ),
    ).rejects.toThrow(UnauthorizedException);

    expect(mockQueue.add).not.toHaveBeenCalled();
  });
});
