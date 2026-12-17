import { Injectable } from '@nestjs/common';
import { WhopClientService } from './whop-client.service';

@Injectable()
export class WhopPayoutService extends WhopClientService {
  constructor() {
    super();
  }

  async listPayoutMethods(
    apiKey: string,
    companyId: string,
    isLive: boolean,
    options: any = {},
  ) {
    const url = new URL(`${this.getBaseUrl(isLive)}/payout_methods`);
    url.searchParams.append('company_id', companyId);
    Object.keys(options).forEach((key) => {
      if (options[key] !== undefined && options[key] !== null) {
        url.searchParams.append(key, options[key].toString());
      }
    });
    return this.fetchWhop(url.toString(), 'GET', apiKey);
  }

  async listVerifications(
    apiKey: string,
    payoutAccountId: string,
    isLive: boolean,
    options: any = {},
  ) {
    const url = new URL(`${this.getBaseUrl(isLive)}/verifications`);
    url.searchParams.append('payout_account_id', payoutAccountId);
    Object.keys(options).forEach((key) => {
      if (options[key] !== undefined && options[key] !== null) {
        url.searchParams.append(key, options[key].toString());
      }
    });
    return this.fetchWhop(url.toString(), 'GET', apiKey);
  }

  async listWithdrawals(
    apiKey: string,
    companyId: string,
    isLive: boolean,
    options: any = {},
  ) {
    const url = new URL(`${this.getBaseUrl(isLive)}/withdrawals`);
    url.searchParams.append('company_id', companyId);
    Object.keys(options).forEach((key) => {
      if (options[key] !== undefined && options[key] !== null) {
        url.searchParams.append(key, options[key].toString());
      }
    });
    return this.fetchWhop(url.toString(), 'GET', apiKey);
  }

  async createWithdrawal(
    apiKey: string,
    isLive: boolean,
    data: {
      amount: number;
      company_id: string;
      currency: string;
      payout_method_id?: string;
    },
  ) {
    const url = `${this.getBaseUrl(isLive)}/withdrawals`;
    return this.fetchWhop(url, 'POST', apiKey, data);
  }

  async retrieveWithdrawal(
    withdrawalId: string,
    apiKey: string,
    isLive: boolean,
  ) {
    const url = `${this.getBaseUrl(isLive)}/withdrawals/${withdrawalId}`;
    return this.fetchWhop(url, 'GET', apiKey);
  }

  async retrievePayoutAccount(
    payoutAccountId: string,
    apiKey: string,
    isLive: boolean,
  ) {
    const url = `${this.getBaseUrl(isLive)}/payout_accounts/${payoutAccountId}`;
    return this.fetchWhop(url, 'GET', apiKey);
  }

  async createAccountLink(
    apiKey: string,
    isLive: boolean,
    data: {
      company_id: string;
      refresh_url: string;
      return_url: string;
      use_case: 'account_onboarding' | 'payouts_portal';
    },
  ) {
    const url = `${this.getBaseUrl(isLive)}/account_links`;
    return this.fetchWhop(url, 'POST', apiKey, data);
  }
}
