import {
  Controller,
  Get,
  Post,
  Query,
  Res,
  UseGuards,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import type { Response } from 'express';
import { GithubService } from './github.service';
import { PrismaService } from '../prisma.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { GithubReposResponseDto } from './dto/github-repos-response.dto';
import { SvixService } from '../webhook/svix.service';

@ApiTags('GitHub Integration')
@Controller('github')
export class GithubController {
  constructor(
    private readonly githubService: GithubService,
    private readonly prisma: PrismaService,
    private readonly svixService: SvixService,
  ) {}

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('install')
  @ApiOperation({
    summary: 'Get GitHub App Installation URL',
    operationId: 'github:get_install_url',
    description: 'Generates the URL to install the system-wide GitHub App onto the merchant\'s GitHub account/org.',
  })
  @ApiQuery({ name: 'productId', description: 'Optional Product ID to redirect back to after installation', required: false })
  @ApiResponse({ status: 200, description: 'Returns the generated installation URL.' })
  async installRedirect(
    @ActiveBusiness() businessId: string,
    @Query('productId') productId?: string,
  ) {
    const slug = process.env.GITHUB_APP_SLUG;
    if (!slug) {
      throw new BadRequestException('GitHub App Slug is not configured on the server.');
    }
    const state = productId ? `${businessId}:${productId}` : businessId;
    const installUrl = `https://github.com/apps/${slug}/installations/new?state=${state}`;
    return { url: installUrl };
  }

  @Get('install/callback')
  @ApiOperation({
    summary: 'GitHub App Installation Callback Handler',
    operationId: 'github:install_callback',
    description: 'Receives the installation ID from GitHub and saves it to the merchant\'s business profile.',
  })
  @ApiQuery({ name: 'installation_id', description: 'GitHub App Installation ID' })
  @ApiQuery({ name: 'state', description: 'The Business ID context (and optional product ID) passed during installation initialization' })
  @ApiResponse({ status: 302, description: 'Saves configuration and redirects back to the dashboard settings.' })
  async installCallback(
    @Query('installation_id') installationId: string,
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    if (!installationId || !state) {
      throw new BadRequestException('Missing installation_id or state parameter.');
    }

    const parts = state.split(':');
    const businessId = parts[0];
    const productId = parts[1];

    // Save the installation ID to the Business model
    await this.prisma.business.update({
      where: { id: businessId },
      data: { githubInstallationId: installationId },
    });

    const frontendBase = process.env.FRONTEND_URL || 'http://localhost:3000';
    let redirectUrl = productId 
      ? `${frontendBase}/products/edit/${productId}?github_success=true`
      : `${frontendBase}/products/create?github_success=true`;

    return res.redirect(redirectUrl);
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post('disconnect')
  @ApiOperation({
    summary: 'Disconnect GitHub Integration',
    operationId: 'github:disconnect',
    description: 'Disconnects the GitHub App integration by removing the installation ID from the business profile.',
  })
  @ApiResponse({ status: 200, description: 'Successfully disconnected.' })
  async disconnect(@ActiveBusiness() businessId: string) {
    await this.prisma.business.update({
      where: { id: businessId },
      data: { githubInstallationId: null },
    });
    return { success: true };
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('repos')
  @ApiOperation({
    summary: 'List Available GitHub Repositories',
    operationId: 'github:list_repos',
    description: 'Retrieves all repositories accessible by the merchant\'s installed GitHub App.',
  })
  @ApiResponse({ status: 200, type: [GithubReposResponseDto], description: 'List of repositories.' })
  async getRepos(@ActiveBusiness() businessId: string) {
    return this.githubService.listRepositories(businessId);
  }

  @Get('oauth/callback')
  @ApiOperation({
    summary: 'Customer GitHub OAuth Callback Handler',
    operationId: 'github:oauth_callback',
    description: 'Handles the OAuth redirect for customers, connects their GitHub account, sends the repo invite, and completes the entitlement grant.',
  })
  @ApiQuery({ name: 'code', description: 'OAuth authorization code from GitHub' })
  @ApiQuery({ name: 'state', description: 'The Entitlement Grant ID context' })
  @ApiResponse({ status: 302, description: 'Redirects the user back to the checkout success page.' })
  async oauthCallback(
    @Query('code') code: string,
    @Query('state') grantId: string,
    @Res() res: Response,
  ) {
    if (!code || !grantId) {
      throw new BadRequestException('OAuth code or grant ID state is missing.');
    }

    const grant = await this.prisma.entitlementGrant.findUnique({
      where: { id: grantId },
      include: { business: true },
    });

    if (!grant) {
      throw new BadRequestException('Invalid entitlement grant context.');
    }

    let successRedirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/customer/portal`;

    // Attempt to resolve the checkout session success redirect URL
    if (grant.paymentId) {
      const checkout = await this.prisma.checkout.findFirst({
        where: { paymentId: grant.paymentId },
      });
      if (checkout) {
        const storePage = await this.prisma.storePage.findUnique({
          where: { businessId: grant.businessId },
        });
        if (storePage && storePage.subdomain) {
          const domain = process.env.NODE_ENV === 'production' ? 'solifyn.com' : 'localhost:3000';
          const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
          // Check if subdomain is running on localhost or custom domain
          successRedirectUrl = `${protocol}://${storePage.subdomain}.${domain}/checkout/success?session_id=${checkout.id}&github=connected`;
        } else {
          successRedirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout/success?session_id=${checkout.id}&github=connected`;
        }
      }
    }

    try {
      // Exchange OAuth code for Customer Access Token
      const token = await this.githubService.exchangeOauthCode(code);

      // Get GitHub username
      const githubUsername = await this.githubService.getGithubUsername(token);

      if (!grant.business.githubInstallationId) {
        throw new Error('Merchant has not installed or connected the GitHub App.');
      }

      if (!grant.githubRepo) {
        throw new Error('No target GitHub repository is configured for this grant.');
      }

      // Invite user to repository
      await this.githubService.inviteCollaborator(
        grant.business.githubInstallationId,
        grant.githubRepo,
        githubUsername,
        grant.githubPermission || 'pull',
      );

      // Update grant status
      const updated = await this.prisma.entitlementGrant.update({
        where: { id: grantId },
        data: {
          status: 'delivered',
          githubUsername,
          oauthUrl: null, // Clear URL once connected
          errorDetails: null,
        },
      });

      // Trigger entitlement_grant.delivered event via Svix
      await this.svixService
        .sendMessage(grant.businessId, 'entitlement_grant.delivered', {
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
          console.error(
            `Failed to send entitlement_grant.delivered webhook: ${svixErr.message}`,
          );
        });

      return res.redirect(successRedirectUrl);
    } catch (err: any) {
      const errorMessage = err.message || 'Verification and invitation failed.';

      const updated = await this.prisma.entitlementGrant.update({
        where: { id: grantId },
        data: {
          status: 'failed',
          errorDetails: errorMessage,
        },
      });

      // Trigger entitlement_grant.failed event via Svix
      await this.svixService
        .sendMessage(grant.businessId, 'entitlement_grant.failed', {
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
          console.error(
            `Failed to send entitlement_grant.failed webhook: ${svixErr.message}`,
          );
        });

      // Redirect back with error message
      const errorDelimiter = successRedirectUrl.includes('?') ? '&' : '?';
      return res.redirect(`${successRedirectUrl}${errorDelimiter}error=${encodeURIComponent(errorMessage)}`);
    }
  }
}
