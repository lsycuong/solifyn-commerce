import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { PaymentService } from '../payment/payment.service';

@Injectable()
export class RefundRequestService {
  constructor(
    private prisma: PrismaService,
    private paymentService: PaymentService,
  ) {}

  async createPortalRequest(
    token: string,
    paymentId: string,
    reason: string,
    description: string,
    evidenceUrls?: string[],
  ) {
    const invite = await this.prisma.customerInvite.findUnique({
      where: { token },
      include: { customer: true },
    });

    if (!invite || invite.expiresAt < new Date()) {
      throw new UnauthorizedException('Access token expired or invalid');
    }

    const customer = invite.customer;
    const payment = await this.prisma.payment.findFirst({
      where: {
        OR: [{ id: paymentId }, { whopId: paymentId }],
        businessId: invite.businessId,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Verify payment belongs to this customer
    const matchesEmail = payment.customerEmail?.toLowerCase() === customer.email.toLowerCase();
    const matchesWhopId = payment.customerWhopId && customer.whopId && payment.customerWhopId === customer.whopId;

    if (!matchesEmail && !matchesWhopId) {
      throw new UnauthorizedException('This payment does not belong to your account');
    }

    return this.prisma.refundRequest.create({
      data: {
        paymentId: payment.id,
        businessId: invite.businessId,
        reason,
        description,
        evidenceUrls: evidenceUrls || [],
        status: 'PENDING',
      },
    });
  }

  async findAllForBusiness(businessId: string) {
    return this.prisma.refundRequest.findMany({
      where: { businessId },
      include: {
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(businessId: string, id: string, status: string) {
    const request = await this.prisma.refundRequest.findFirst({
      where: { id, businessId },
    });

    if (!request) {
      throw new NotFoundException('Refund request not found');
    }

    if (status === 'APPROVED') {
      const payment = await this.prisma.payment.findUnique({
        where: { id: request.paymentId },
      });
      if (!payment) {
        throw new NotFoundException('Associated payment not found');
      }

      const business = await this.prisma.business.findUnique({
        where: { id: businessId },
      });
      if (!business) {
        throw new NotFoundException('Business not found');
      }

      await this.paymentService.createRefund(
        business.userId,
        businessId,
        {
          paymentId: payment.whopId || payment.id,
          amount: Number(payment.amount ?? 0n),
          isFullRefund: true,
          idempotencyKey: `refund-req-approve-${request.id}`,
          autoRevokeSeats: true,
        },
      );
    }

    return this.prisma.refundRequest.update({
      where: { id },
      data: { status },
    });
  }

  async validatePortalToken(token: string) {
    const invite = await this.prisma.customerInvite.findUnique({
      where: { token },
      include: { customer: true },
    });

    if (!invite || invite.expiresAt < new Date()) {
      throw new UnauthorizedException('Access token expired or invalid');
    }

    return invite;
  }

  async addPortalMessage(
    token: string,
    id: string,
    message: string,
    evidenceUrls?: string[],
  ) {
    const invite = await this.validatePortalToken(token);
    const request = await this.prisma.refundRequest.findFirst({
      where: { id, businessId: invite.businessId },
    });

    if (!request) {
      throw new NotFoundException('Refund request not found');
    }

    const msg = await this.prisma.refundRequestMessage.create({
      data: {
        refundRequestId: id,
        sender: 'CUSTOMER',
        message,
        evidenceUrls: evidenceUrls || [],
      },
    });

    // Automatically transition to UNDER_REVIEW when customer responds
    await this.prisma.refundRequest.update({
      where: { id },
      data: { status: 'UNDER_REVIEW' },
    });

    return msg;
  }

  async addMerchantMessage(
    businessId: string,
    id: string,
    message: string,
    evidenceUrls?: string[],
  ) {
    const request = await this.prisma.refundRequest.findFirst({
      where: { id, businessId },
    });

    if (!request) {
      throw new NotFoundException('Refund request not found');
    }

    return this.prisma.refundRequestMessage.create({
      data: {
        refundRequestId: id,
        sender: 'MERCHANT',
        message,
        evidenceUrls: evidenceUrls || [],
      },
    });
  }

  async cancelPortalRequest(token: string, id: string) {
    const invite = await this.validatePortalToken(token);
    const request = await this.prisma.refundRequest.findFirst({
      where: { id, businessId: invite.businessId },
    });

    if (!request) {
      throw new NotFoundException('Refund request not found');
    }

    return this.prisma.refundRequest.update({
      where: { id },
      data: { status: 'CLOSED' },
    });
  }

  async getPortalMessages(token: string, id: string) {
    const invite = await this.validatePortalToken(token);
    const request = await this.prisma.refundRequest.findFirst({
      where: { id, businessId: invite.businessId },
    });

    if (!request) {
      throw new NotFoundException('Refund request not found');
    }

    return this.prisma.refundRequestMessage.findMany({
      where: { refundRequestId: id },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getMerchantMessages(businessId: string, id: string) {
    const request = await this.prisma.refundRequest.findFirst({
      where: { id, businessId },
    });

    if (!request) {
      throw new NotFoundException('Refund request not found');
    }

    return this.prisma.refundRequestMessage.findMany({
      where: { refundRequestId: id },
      orderBy: { createdAt: 'asc' },
    });
  }
}
