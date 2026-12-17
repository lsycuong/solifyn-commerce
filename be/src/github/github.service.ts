import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import axios from 'axios';
import * as crypto from 'crypto';
import { SvixService } from '../webhook/svix.service';

@Injectable()
export class GithubService {
  private readonly logger = new Logger(GithubService.name);

  constructor(
    private prisma: PrismaService,
    private readonly svixService: SvixService,
  ) {}

  private getPrivateKey(): string {
    let key = process.env.GITHUB_PRIVATE_KEY;
    if (!key) {
      this.logger.warn('GITHUB_PRIVATE_KEY is not configured in .env');
      return '';
    }
    if (!key.includes('-----BEGIN')) {
      try {
        key = Buffer.from(key, 'base64').toString('utf8');
      } catch (err) {
        this.logger.error('Failed to decode GITHUB_PRIVATE_KEY from Base64: ' + err.message);
      }
    }
    return key;
  }

  private generateAppJwt(): string {
    const appId = process.env.GITHUB_APP_ID;
    const privateKey = this.getPrivateKey();

    if (!appId || !privateKey) {
      throw new BadRequestException('GitHub App is not fully configured on the server.');
    }

    const now = Math.floor(Date.now() / 1000);
    const payload = {
      iat: now - 60, // 60 seconds clock drift allowance
      exp: now + 540, // 9 minutes expiration
      iss: appId,
    };

    const header = {
      alg: 'RS256',
      typ: 'JWT',
    };

    const base64UrlEncode = (str: string) => {
      return Buffer.from(str)
        .toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
    };

    const headerB64 = base64UrlEncode(JSON.stringify(header));
    const payloadB64 = base64UrlEncode(JSON.stringify(payload));
    const signatureInput = `${headerB64}.${payloadB64}`;

    try {
      const signer = crypto.createSign('RSA-SHA256');
      signer.update(signatureInput);
      const signature = signer.sign(privateKey, 'base64');
      const signatureB64Url = signature
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');

      return `${signatureInput}.${signatureB64Url}`;
    } catch (err) {
      this.logger.error('Failed to sign GitHub App JWT: ' + err.message);
      throw new BadRequestException('GitHub App authorization failed: key error.');
    }
  }

  async getInstallationToken(installationId: string): Promise<string> {
    const jwt = this.generateAppJwt();
    try {
      const response = await axios.post(
        `https://api.github.com/app/installations/${installationId}/access_tokens`,
        {},
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'Solifyn-Payments-App',
          },
        },
      );
      return response.data.token;
    } catch (err: any) {
      this.logger.error(
        `Failed to retrieve installation token for ID ${installationId}: ` +
          (err.response?.data?.message || err.message),
      );
      throw new BadRequestException('GitHub installation token could not be fetched.');
    }
  }

  async listRepositories(businessId: string): Promise<{ id: number; fullName: string; name: string }[]> {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });

    if (!business || !business.githubInstallationId) {
      return [];
    }

    try {
      const token = await this.getInstallationToken(business.githubInstallationId);
      const response = await axios.get('https://api.github.com/installation/repositories', {
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'Solifyn-Payments-App',
        },
      });

      return (response.data.repositories || []).map((repo: any) => ({
        id: repo.id,
        fullName: repo.full_name,
        name: repo.name,
      }));
    } catch (err: any) {
      this.logger.error(
        `Failed to list repositories for business ${businessId}: ` +
          (err.response?.data?.message || err.message),
      );
      return [];
    }
  }

  async getCustomerOauthUrl(grantId: string): Promise<string> {
    const clientId = process.env.GITHUB_APP_CLIENT_ID;
    if (!clientId) {
      throw new BadRequestException('GitHub App Client ID is not configured.');
    }

    const redirectUri = process.env.GITHUB_APP_CALLBACK_URL || 'https://api.solifyn.com/v1/github/oauth/callback';
    return `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri,
    )}&state=${grantId}&scope=user:email`;
  }

  async exchangeOauthCode(code: string): Promise<string> {
    const clientId = process.env.GITHUB_APP_CLIENT_ID;
    const clientSecret = process.env.GITHUB_APP_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new BadRequestException('GitHub Client configurations are missing.');
    }

    try {
      const response = await axios.post(
        'https://github.com/login/oauth/access_token',
        {
          client_id: clientId,
          client_secret: clientSecret,
          code,
        },
        {
          headers: {
            Accept: 'application/json',
            'User-Agent': 'Solifyn-Payments-App',
          },
        },
      );

      if (response.data.error) {
        throw new BadRequestException(`GitHub OAuth error: ${response.data.error_description}`);
      }

      return response.data.access_token;
    } catch (err: any) {
      this.logger.error('Failed to exchange GitHub OAuth code: ' + (err.response?.data?.message || err.message));
      throw new BadRequestException('Failed to authenticate with GitHub.');
    }
  }

  async getGithubUsername(token: string): Promise<string> {
    try {
      const response = await axios.get('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'Solifyn-Payments-App',
        },
      });
      return response.data.login;
    } catch (err: any) {
      this.logger.error('Failed to fetch user details from GitHub: ' + (err.response?.data?.message || err.message));
      throw new BadRequestException('Failed to retrieve GitHub username.');
    }
  }

  async inviteCollaborator(
    installationId: string,
    repo: string,
    username: string,
    permission: string,
  ): Promise<boolean> {
    try {
      const token = await this.getInstallationToken(installationId);
      const [owner, repoName] = repo.split('/');
      if (!owner || !repoName) {
        throw new BadRequestException('Invalid repository path format. Must be owner/repo.');
      }

      await axios.put(
        `https://api.github.com/repos/${owner}/${repoName}/collaborators/${username}`,
        { permission },
        {
          headers: {
            Authorization: `token ${token}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'Solifyn-Payments-App',
          },
        },
      );
      return true;
    } catch (err: any) {
      this.logger.error(
        `Failed to invite collaborator ${username} to ${repo}: ` +
          (err.response?.data?.message || JSON.stringify(err.response?.data) || err.message),
      );
      throw new Error(err.response?.data?.message || 'GitHub invite API call failed.');
    }
  }

  async removeCollaborator(installationId: string, repo: string, username: string): Promise<boolean> {
    try {
      const token = await this.getInstallationToken(installationId);
      const [owner, repoName] = repo.split('/');
      if (!owner || !repoName) {
        throw new BadRequestException('Invalid repository path format. Must be owner/repo.');
      }

      await axios.delete(`https://api.github.com/repos/${owner}/${repoName}/collaborators/${username}`, {
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'Solifyn-Payments-App',
        },
      });
      return true;
    } catch (err: any) {
      this.logger.error(
        `Failed to remove collaborator ${username} from ${repo}: ` +
          (err.response?.data?.message || err.message),
      );
      return false;
    }
  }

  async revokeByPaymentId(paymentId: string): Promise<void> {
    const grants = await this.prisma.entitlementGrant.findMany({
      where: { paymentId, status: 'delivered' },
      include: { business: true },
    });

    for (const grant of grants) {
      if (grant.githubUsername && grant.business.githubInstallationId && grant.githubRepo) {
        const success = await this.removeCollaborator(
          grant.business.githubInstallationId,
          grant.githubRepo,
          grant.githubUsername,
        );
        if (success) {
          const updated = await this.prisma.entitlementGrant.update({
            where: { id: grant.id },
            data: { status: 'revoked' },
          });
          this.logger.log(`Revoked collaborator ${grant.githubUsername} access from repo ${grant.githubRepo}`);

          // Trigger entitlement_grant.revoked event via Svix
          await this.svixService
            .sendMessage(grant.businessId, 'entitlement_grant.revoked', {
              id: updated.id,
              type: updated.type,
              status: updated.status,
              oauthUrl: updated.oauthUrl,
              githubRepo: updated.githubRepo,
              githubPermission: updated.githubPermission,
              githubUsername: updated.githubUsername,
              customerId: updated.customerId,
              paymentId: updated.paymentId,
              createdAt: updated.createdAt,
              updatedAt: updated.updatedAt,
            })
            .catch((svixErr) => {
              this.logger.error(
                `Failed to send entitlement_grant.revoked webhook via Svix: ${svixErr.message}`,
              );
            });
        }
      }
    }
  }

  async revokeByMembershipId(membershipId: string): Promise<void> {
    // Resolve payment matching membership ID or find grants via product/customer
    const membership = await this.prisma.membership.findUnique({
      where: { id: membershipId },
    });

    if (!membership || !membership.customerId || !membership.productId) return;

    const grants = await this.prisma.entitlementGrant.findMany({
      where: {
        customerId: membership.customerId,
        productId: membership.productId,
        status: 'delivered',
      },
      include: { business: true },
    });

    for (const grant of grants) {
      if (grant.githubUsername && grant.business.githubInstallationId && grant.githubRepo) {
        const success = await this.removeCollaborator(
          grant.business.githubInstallationId,
          grant.githubRepo,
          grant.githubUsername,
        );
        if (success) {
          const updated = await this.prisma.entitlementGrant.update({
            where: { id: grant.id },
            data: { status: 'revoked' },
          });
          this.logger.log(`Revoked collaborator ${grant.githubUsername} access from repo ${grant.githubRepo}`);

          // Trigger entitlement_grant.revoked event via Svix
          await this.svixService
            .sendMessage(grant.businessId, 'entitlement_grant.revoked', {
              id: updated.id,
              type: updated.type,
              status: updated.status,
              oauthUrl: updated.oauthUrl,
              githubRepo: updated.githubRepo,
              githubPermission: updated.githubPermission,
              githubUsername: updated.githubUsername,
              customerId: updated.customerId,
              paymentId: updated.paymentId,
              createdAt: updated.createdAt,
              updatedAt: updated.updatedAt,
            })
            .catch((svixErr) => {
              this.logger.error(
                `Failed to send entitlement_grant.revoked webhook via Svix: ${svixErr.message}`,
              );
            });
        }
      }
    }
  }
}
