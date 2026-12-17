import { Injectable } from '@nestjs/common';
import { WhopBusinessService } from './services/whop-business.service';
import { WhopBillingService } from './services/whop-billing.service';
import { WhopTransactionService } from './services/whop-transaction.service';
import { WhopPayoutService } from './services/whop-payout.service';
import { WhopClientService } from './services/whop-client.service';

@Injectable()
export class WhopService {
  constructor(
    private readonly clientService: WhopClientService,
    private readonly businessService: WhopBusinessService,
    private readonly billingService: WhopBillingService,
    private readonly transactionService: WhopTransactionService,
    private readonly payoutService: WhopPayoutService,
  ) { }

  // --- CORE & CLIENT ---
  getClient(isLive: boolean) {
    return this.clientService.getClient(isLive);
  }

  getWhopSdkClient(apiKey: string, isLive: boolean, companyId?: string) {
    return this.clientService.getWhopSdkClient(apiKey, isLive, companyId);
  }

  getParentCompanyId(isLive: boolean): string {
    return this.clientService.getParentCompanyId(isLive);
  }

  // --- BUSINESS / MERCHANT ---
  async createCompany(
    email: string,
    title: string,
    internalUserId: string,
    isLive: boolean,
  ) {
    return this.businessService.createCompany(
      email,
      title,
      internalUserId,
      isLive,
    );
  }

  async retrieveCompany(companyId: string, apiKey: string, isLive: boolean) {
    return this.businessService.retrieveCompany(companyId, apiKey, isLive);
  }

  async updateCompany(
    companyId: string,
    apiKey: string,
    isLive: boolean,
    data: { title: string },
  ) {
    return this.businessService.updateCompany(companyId, apiKey, isLive, data);
  }

  async createChildCompanyApiKey(childCompanyId: string, isLive: boolean) {
    return this.businessService.createChildCompanyApiKey(
      childCompanyId,
      isLive,
    );
  }

  async createAccessToken(apiKey: string, isLive: boolean, data: any) {
    return this.businessService.createAccessToken(apiKey, isLive, data);
  }

  async createWebhook(
    webhookUrl: string,
    apiKey: string,
    isLive: boolean,
    resourceId: string,
  ) {
    return this.businessService.createWebhook(
      webhookUrl,
      apiKey,
      isLive,
      resourceId,
    );
  }

  async retrieveWebhook(webhookId: string, apiKey: string, isLive: boolean) {
    return this.businessService.retrieveWebhook(webhookId, apiKey, isLive);
  }

  // --- BILLING / PRODUCTS ---
  async createCheckoutSession(
    merchantBizId: string,
    price: number,
    currency: string,
    isLive: boolean,
    whopProductId: string,
    planTitle: string,
    options?: any,
  ) {
    return this.billingService.createCheckoutSession(
      merchantBizId,
      price,
      currency,
      isLive,
      whopProductId,
      planTitle,
      options,
    );
  }

  async createProduct(
    companyId: string,
    title: string,
    apiKey: string,
    isLive: boolean,
    options?: any,
  ) {
    return this.billingService.createProduct(
      companyId,
      title,
      apiKey,
      isLive,
      options,
    );
  }

  async retrieveProduct(
    whopProductId: string,
    apiKey: string,
    isLive: boolean,
  ) {
    return this.billingService.retrieveProduct(whopProductId, apiKey, isLive);
  }

  async updateProduct(
    whopProductId: string,
    title: string,
    apiKey: string,
    isLive: boolean,
    options?: any,
  ) {
    return this.billingService.updateProduct(
      whopProductId,
      title,
      apiKey,
      isLive,
      options,
    );
  }

  async createPlan(
    companyId: string,
    productId: string,
    apiKey: string,
    isLive: boolean,
    details: any,
  ) {
    return this.billingService.createPlan(
      companyId,
      productId,
      apiKey,
      isLive,
      details,
    );
  }

  async updatePlan(
    planId: string,
    apiKey: string,
    isLive: boolean,
    details: any,
  ) {
    return this.billingService.updatePlan(planId, apiKey, isLive, details);
  }

  // --- TRANSACTIONS (PAYMENTS, REFUNDS, DISPUTES) ---
  async listPayments(apiKey: string, isLive: boolean, options?: any) {
    return this.transactionService.listPayments(apiKey, isLive, options);
  }

  async retrievePayment(paymentId: string, apiKey: string, isLive: boolean) {
    return this.transactionService.retrievePayment(paymentId, apiKey, isLive);
  }

  async listPaymentFees(paymentId: string, apiKey: string, isLive: boolean) {
    return this.transactionService.listPaymentFees(paymentId, apiKey, isLive);
  }

  async refundPayment(
    paymentId: string,
    apiKey: string,
    isLive: boolean,
    partialAmount?: number,
  ) {
    return this.transactionService.refundPayment(
      paymentId,
      apiKey,
      isLive,
      partialAmount,
    );
  }

  async listRefunds(apiKey: string, isLive: boolean, options: any = {}) {
    return this.transactionService.listRefunds(apiKey, isLive, options);
  }

  async retrieveRefund(refundId: string, apiKey: string, isLive: boolean) {
    return this.transactionService.retrieveRefund(refundId, apiKey, isLive);
  }

  async listDisputes(
    apiKey: string,
    companyId: string,
    isLive: boolean,
    options: any = {},
  ) {
    return this.transactionService.listDisputes(
      apiKey,
      companyId,
      isLive,
      options,
    );
  }

  async retrieveDispute(disputeId: string, apiKey: string, isLive: boolean) {
    return this.transactionService.retrieveDispute(disputeId, apiKey, isLive);
  }

  async updateDisputeEvidence(
    disputeId: string,
    apiKey: string,
    isLive: boolean,
    evidence: any,
  ) {
    return this.transactionService.updateDisputeEvidence(
      disputeId,
      apiKey,
      isLive,
      evidence,
    );
  }

  async submitDisputeEvidence(
    disputeId: string,
    apiKey: string,
    isLive: boolean,
  ) {
    return this.transactionService.submitDisputeEvidence(
      disputeId,
      apiKey,
      isLive,
    );
  }

  async listDisputeAlerts(
    apiKey: string,
    companyId: string,
    isLive: boolean,
    options: any = {},
  ) {
    return this.transactionService.listDisputeAlerts(
      apiKey,
      companyId,
      isLive,
      options,
    );
  }

  async retrieveDisputeAlert(alertId: string, apiKey: string, isLive: boolean) {
    return this.transactionService.retrieveDisputeAlert(
      alertId,
      apiKey,
      isLive,
    );
  }

  // --- PAYOUTS & WITHDRAWALS ---
  async listPayoutMethods(
    apiKey: string,
    companyId: string,
    isLive: boolean,
    options: any = {},
  ) {
    return this.payoutService.listPayoutMethods(
      apiKey,
      companyId,
      isLive,
      options,
    );
  }

  async listVerifications(
    apiKey: string,
    payoutAccountId: string,
    isLive: boolean,
    options: any = {},
  ) {
    return this.payoutService.listVerifications(
      apiKey,
      payoutAccountId,
      isLive,
      options,
    );
  }

  async listWithdrawals(
    apiKey: string,
    companyId: string,
    isLive: boolean,
    options: any = {},
  ) {
    return this.payoutService.listWithdrawals(
      apiKey,
      companyId,
      isLive,
      options,
    );
  }

  async createWithdrawal(apiKey: string, isLive: boolean, data: any) {
    return this.payoutService.createWithdrawal(apiKey, isLive, data);
  }

  async retrieveWithdrawal(
    withdrawalId: string,
    apiKey: string,
    isLive: boolean,
  ) {
    return this.payoutService.retrieveWithdrawal(withdrawalId, apiKey, isLive);
  }

  async retrievePayoutAccount(
    payoutAccountId: string,
    apiKey: string,
    isLive: boolean,
  ) {
    return this.payoutService.retrievePayoutAccount(
      payoutAccountId,
      apiKey,
      isLive,
    );
  }

  async createAccountLink(apiKey: string, isLive: boolean, data: any) {
    return this.payoutService.createAccountLink(apiKey, isLive, data);
  }

  async uploadFile(
    apiKey: string,
    isLive: boolean,
    fileBuffer: Buffer,
    filename: string,
  ) {
    const client = this.clientService.getWhopSdkClient(apiKey, isLive);

    try {
      // Step 1: Create the file record to get presigned URL
      // We use 'any' because visibility might be missing in SDK types but supported by API
      const fileRecord = await client.files.create({
        filename,
        visibility: 'private',
      } as any);

      if (!fileRecord.upload_url) {
        return fileRecord; // Already ready or no upload needed
      }

      // Step 2: Upload directly to the presigned URL
      const headers: Record<string, string> = {};
      if (fileRecord.upload_headers) {
        for (const [key, value] of Object.entries(fileRecord.upload_headers)) {
          headers[key] = String(value);
        }
      }

      const response = await fetch(fileRecord.upload_url, {
        method: 'PUT',
        headers,
        body: fileBuffer as any,
      });

      if (!response.ok) {
        throw new Error(`Upload to S3 failed: ${response.statusText}`);
      }

      return fileRecord;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }
}
