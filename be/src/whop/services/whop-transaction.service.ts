import { Injectable } from '@nestjs/common';
import { WhopClientService } from './whop-client.service';

@Injectable()
export class WhopTransactionService extends WhopClientService {
  constructor() {
    super();
  }

  // --- PAYMENTS ---
  async listPayments(apiKey: string, isLive: boolean, options?: any) {
    const url = new URL(`${this.getBaseUrl(isLive)}/payments`);
    if (options) {
      Object.keys(options).forEach((key) => {
        if (options[key] !== undefined && options[key] !== null) {
          if (Array.isArray(options[key])) {
            options[key].forEach((val: string) =>
              url.searchParams.append(`${key}[]`, val),
            );
          } else {
            url.searchParams.append(key, options[key].toString());
          }
        }
      });
    }
    return this.fetchWhop(url.toString(), 'GET', apiKey);
  }

  async retrievePayment(paymentId: string, apiKey: string, isLive: boolean) {
    const url = `${this.getBaseUrl(isLive)}/payments/${paymentId}`;
    return this.fetchWhop(url, 'GET', apiKey);
  }

  async listPaymentFees(paymentId: string, apiKey: string, isLive: boolean) {
    const url = `${this.getBaseUrl(isLive)}/payments/${paymentId}/fees`;
    return this.fetchWhop(url, 'GET', apiKey);
  }

  // --- REFUNDS ---
  async refundPayment(
    paymentId: string,
    apiKey: string,
    isLive: boolean,
    partialAmount?: number,
  ) {
    const url = `${this.getBaseUrl(isLive)}/payments/${paymentId}/refund`;
    return this.fetchWhop(url, 'POST', apiKey, {
      partial_amount: partialAmount,
    });
  }

  async listRefunds(apiKey: string, isLive: boolean, options: any = {}) {
    const url = new URL(`${this.getBaseUrl(isLive)}/refunds`);
    Object.keys(options).forEach((key) => {
      if (options[key] !== undefined && options[key] !== null) {
        url.searchParams.append(key, options[key].toString());
      }
    });
    return this.fetchWhop(url.toString(), 'GET', apiKey);
  }

  async retrieveRefund(refundId: string, apiKey: string, isLive: boolean) {
    const url = `${this.getBaseUrl(isLive)}/refunds/${refundId}`;
    return this.fetchWhop(url, 'GET', apiKey);
  }

  // --- DISPUTES ---
  async listDisputes(
    apiKey: string,
    companyId: string,
    isLive: boolean,
    options: any = {},
  ) {
    const url = new URL(`${this.getBaseUrl(isLive)}/disputes`);
    url.searchParams.append('company_id', companyId);
    Object.keys(options).forEach((key) => {
      if (options[key] !== undefined && options[key] !== null) {
        url.searchParams.append(key, options[key].toString());
      }
    });
    return this.fetchWhop(url.toString(), 'GET', apiKey);
  }

  async retrieveDispute(disputeId: string, apiKey: string, isLive: boolean) {
    const url = `${this.getBaseUrl(isLive)}/disputes/${disputeId}`;
    return this.fetchWhop(url, 'GET', apiKey);
  }

  async updateDisputeEvidence(
    disputeId: string,
    apiKey: string,
    isLive: boolean,
    evidence: any,
  ) {
    const url = `${this.getBaseUrl(isLive)}/disputes/${disputeId}/update_evidence`;
    return this.fetchWhop(url, 'POST', apiKey, evidence);
  }

  async submitDisputeEvidence(
    disputeId: string,
    apiKey: string,
    isLive: boolean,
  ) {
    const url = `${this.getBaseUrl(isLive)}/disputes/${disputeId}/submit_evidence`;
    return this.fetchWhop(url, 'POST', apiKey);
  }

  async listDisputeAlerts(
    apiKey: string,
    companyId: string,
    isLive: boolean,
    options: any = {},
  ) {
    const url = new URL(`${this.getBaseUrl(isLive)}/dispute_alerts`);
    url.searchParams.append('company_id', companyId);
    Object.keys(options).forEach((key) => {
      if (options[key] !== undefined && options[key] !== null) {
        url.searchParams.append(key, options[key].toString());
      }
    });
    return this.fetchWhop(url.toString(), 'GET', apiKey);
  }

  async retrieveDisputeAlert(alertId: string, apiKey: string, isLive: boolean) {
    const url = `${this.getBaseUrl(isLive)}/dispute_alerts/${alertId}`;
    return this.fetchWhop(url, 'GET', apiKey);
  }
}
