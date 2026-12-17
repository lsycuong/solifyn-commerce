import { Injectable } from '@nestjs/common';
import { WhopClientService } from './whop-client.service';

@Injectable()
export class WhopBusinessService extends WhopClientService {
  constructor() {
    super();
  }

  async createCompany(
    email: string,
    title: string,
    internalUserId: string,
    isLive: boolean,
  ) {
    const client = this.getClient(isLive);
    const parentCompanyId = this.getParentCompanyId(isLive);

    let currentTitle = title;
    let attempts = 0;
    const maxAttempts = 5;

    while (true) {
      try {
        return await client.companies.create({
          email,
          title: currentTitle,
          send_customer_emails: false,
          parent_company_id: parentCompanyId,
          metadata: {
            internal_user_id: internalUserId,
          },
        } as any);
      } catch (error: any) {
        // Helper function to extract Whop error message
        const extractWhopErrorMessage = (err: any): string => {
          const errMsg = err?.message || 'Unknown error';
          if (typeof errMsg === 'string') {
            const jsonMatch = errMsg.match(/\{.*\}/);
            if (jsonMatch) {
              try {
                const parsed = JSON.parse(jsonMatch[0]);
                if (parsed?.error?.message) return parsed.error.message;
                if (parsed?.message) return parsed.message;
              } catch (e) { }
            }
          }
          if (err?.error?.error?.message) return err.error.error.message;
          if (err?.error?.message) return err.error.message;
          return errMsg;
        };

        const errorMsg = extractWhopErrorMessage(error);
        const isNameConflict = errorMsg.includes(
          'You have already created a company with the same name. Please choose a different name.',
        );

        if (isNameConflict && attempts < maxAttempts - 1) {
          attempts++;
          const suffix = Math.random().toString(36).substring(2, 5); // 3-char alphanumeric suffix
          currentTitle = `${title}-${suffix}`;
          this.logger.warn(
            `Whop company name conflict. Retrying creation (Attempt ${attempts}/${maxAttempts}) with modified name: ${currentTitle}`,
          );
        } else {
          this.logger.error(`Failed to create Whop company: ${error.message}`);
          throw error;
        }
      }
    }
  }

  async retrieveCompany(companyId: string, apiKey: string, isLive: boolean) {
    const url = `${this.getBaseUrl(isLive)}/companies/${companyId}`;
    return this.fetchWhop(url, 'GET', apiKey);
  }

  async updateCompany(
    companyId: string,
    apiKey: string,
    isLive: boolean,
    data: { title: string },
  ) {
    const url = `${this.getBaseUrl(isLive)}/companies/${companyId}`;
    return this.fetchWhop(url, 'PATCH', apiKey, data);
  }

  async createChildCompanyApiKey(childCompanyId: string, isLive: boolean) {
    const parentCompanyId = this.getParentCompanyId(isLive);
    const apiKey = process.env.WHOP_API_KEY || '';
    const url = `${this.getBaseUrl(isLive)}/companies/${parentCompanyId}/api_keys`;

    return this.fetchWhop(url, 'POST', apiKey, {
      child_company_id: childCompanyId,
      name: `${isLive ? 'Live' : 'Test'} API Key`,
      role: 'owner',
    });
  }

  async createAccessToken(
    apiKey: string,
    isLive: boolean,
    data: {
      company_id?: string;
      user_id?: string;
      expires_at?: string;
      scoped_actions?: string[];
    },
  ) {
    const url = `${this.getBaseUrl(isLive)}/access_tokens`;
    return this.fetchWhop(url, 'POST', apiKey, data);
  }

  async createWebhook(
    webhookUrl: string,
    apiKey: string,
    isLive: boolean,
    resourceId: string,
  ) {
    const url = `${this.getBaseUrl(isLive)}/webhooks`;
    return this.fetchWhop(url, 'POST', apiKey, {
      url: webhookUrl,
      api_version: 'v1',
      child_resource_events: false,
      resource_id: resourceId,
      events: [
        // Payment Lifecycle
        'payment.created',
        'payment.succeeded',
        'payment.failed',
        'payment.pending',
        // Refunds
        'refund.created',
        'refund.updated',
        // Disputes & Resolution
        'dispute.created',
        'dispute.updated',
        'dispute_alert.created',
        'resolution_center_case.created',
        'resolution_center_case.updated',
        'resolution_center_case.decided',
        // Withdrawals & Payouts
        'withdrawal.created',
        'withdrawal.updated',
        'payout_method.created',
        'verification.succeeded',
        'payout_account.status_updated',
        // Subscriptions & Memberships
        'membership.activated',
        'membership.deactivated',
        'membership.cancel_at_period_end_changed',
      ],
    });
  }

  async retrieveWebhook(webhookId: string, apiKey: string, isLive: boolean) {
    const url = `${this.getBaseUrl(isLive)}/webhooks/${webhookId}`;
    try {
      return await this.fetchWhop(url, 'GET', apiKey);
    } catch (error: any) {
      if (error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  async listMemberships(
    companyId: string,
    userId: string | null,
    apiKey: string,
    isLive: boolean,
    params: any = {},
  ) {
    const client = this.getWhopSdkClient(apiKey, isLive, companyId);

    try {
      const listParams: any = {
        company_id: companyId,
        ...params,
      };

      if (userId) {
        listParams.user_ids = [userId];
      }

      // If we have pagination params, return the raw response for the caller to handle page_info
      if (params.first || params.after) {
        return await client.memberships.list(listParams);
      }

      // Otherwise, accumulate all results (legacy behavior)
      const memberships: any[] = [];
      for await (const membership of client.memberships.list(listParams)) {
        memberships.push(membership);
      }
      return memberships;
    } catch (error: any) {
      const isAuthError =
        error.message.includes('401') ||
        error.message.includes('unauthorized') ||
        error.message.includes('Authentication failed');

      if (isAuthError) {
        this.logger.warn(
          `Unauthorized Whop memberships request for company ${companyId}. Initiating auto-healing...`,
        );
        const newKey = await this.autoRegenerateApiKey(companyId, isLive);
        if (newKey) {
          // Retry listing memberships with new key!
          return this.listMemberships(
            companyId,
            userId,
            newKey,
            isLive,
            params,
          );
        }
      }
      this.logger.error(`Failed to list Whop memberships: ${error.message}`);
      return [];
    }
  }

  async retrieveMembership(membershipId: string, apiKey: string, isLive: boolean) {
    const url = `${this.getBaseUrl(isLive)}/memberships/${membershipId}`;
    return this.fetchWhop(url, 'GET', apiKey);
  }


  async addFreeDays(
    membershipId: string,
    freeDays: number,
    apiKey: string,
    isLive: boolean,
  ) {
    const client = this.getWhopSdkClient(apiKey, isLive);
    return client.memberships.addFreeDays(membershipId, {
      free_days: freeDays,
    });
  }

  async cancelMembership(
    membershipId: string,
    apiKey: string,
    isLive: boolean,
    cancellationMode?: 'at_period_end' | 'immediate',
  ) {
    const client = this.getWhopSdkClient(apiKey, isLive);
    return client.memberships.cancel(membershipId, {
      cancellation_mode: cancellationMode,
    });
  }

  async pauseMembership(
    membershipId: string,
    apiKey: string,
    isLive: boolean,
    voidPayments?: boolean,
  ) {
    const client = this.getWhopSdkClient(apiKey, isLive);
    return client.memberships.pause(membershipId, {
      void_payments: voidPayments,
    });
  }

  async resumeMembership(
    membershipId: string,
    apiKey: string,
    isLive: boolean,
  ) {
    const client = this.getWhopSdkClient(apiKey, isLive);
    return client.memberships.resume(membershipId);
  }

  async uncancelMembership(
    membershipId: string,
    apiKey: string,
    isLive: boolean,
  ) {
    const client = this.getWhopSdkClient(apiKey, isLive);
    return client.memberships.uncancel(membershipId);
  }
}
