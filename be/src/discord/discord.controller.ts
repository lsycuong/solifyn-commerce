import {
  Controller,
  Get,
  Post,
  Query,
  Res,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import type { Response } from 'express';
import { DiscordService, DiscordRole } from './discord.service';
import { PrismaService } from '../prisma.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DiscordGuildsResponseDto } from './dto/discord-guilds-response.dto';
import { DiscordRolesResponseDto } from './dto/discord-roles-response.dto';
import { SvixService } from '../webhook/svix.service';

@ApiTags('Discord Integration')
@Controller('discord')
export class DiscordController {
  constructor(
    private readonly discordService: DiscordService,
    private readonly prisma: PrismaService,
    private readonly svixService: SvixService,
  ) {}

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('install')
  @ApiOperation({
    summary: 'Get Discord Bot Installation URL',
    operationId: 'discord:get_install_url',
    description: 'Generates the URL to invite the system-wide Discord Bot onto the merchant\'s Discord server.',
  })
  @ApiQuery({ name: 'productId', description: 'Optional Product ID to redirect back to after installation', required: false })
  @ApiResponse({ status: 200, description: 'Returns the generated installation URL.' })
  async installRedirect(
    @ActiveBusiness() businessId: string,
    @Query('productId') productId?: string,
  ) {
    const clientId = process.env.DISCORD_CLIENT_ID;
    if (!clientId) {
      throw new BadRequestException('Discord Client ID is not configured on the server.');
    }
    const state = productId ? `${businessId}:${productId}` : businessId;
    const redirectUri = process.env.DISCORD_BOT_CALLBACK_URL || 'https://api.solifyn.com/v1/discord/install/callback';
    const installUrl = `https://discord.com/oauth2/authorize?client_id=${clientId}&permissions=268435456&scope=bot%20applications.commands&redirect_uri=${encodeURIComponent(
      redirectUri,
    )}&response_type=code&state=${state}`;
    return { url: installUrl };
  }

  @Get('install/callback')
  @ApiOperation({
    summary: 'Discord Bot Invite Callback Handler',
    operationId: 'discord:install_callback',
    description: 'Receives the authorized guild_id from Discord and saves it to the merchant\'s business profile.',
  })
  @ApiQuery({ name: 'guild_id', description: 'Discord Guild ID' })
  @ApiQuery({ name: 'state', description: 'The Business ID context (and optional product ID) passed during installation initialization' })
  @ApiResponse({ status: 302, description: 'Saves configuration and redirects back to the dashboard settings.' })
  async installCallback(
    @Query('guild_id') guildId: string,
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    if (!guildId || !state) {
      throw new BadRequestException('Missing guild_id or state parameter.');
    }

    const parts = state.split(':');
    const businessId = parts[0];
    const productId = parts[1];

    // Save the Discord Guild ID to the Business model
    await this.prisma.business.update({
      where: { id: businessId },
      data: { discordGuildId: guildId },
    });

    const frontendBase = process.env.FRONTEND_URL || 'http://localhost:3000';
    const redirectUrl = productId
      ? `${frontendBase}/products/edit/${productId}?discord_success=true`
      : `${frontendBase}/products/create?discord_success=true`;

    return res.redirect(redirectUrl);
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post('disconnect')
  @ApiOperation({
    summary: 'Disconnect Discord Integration',
    operationId: 'discord:disconnect',
    description: 'Disconnects the Discord Bot integration by removing the guild ID from the business profile.',
  })
  @ApiResponse({ status: 200, description: 'Successfully disconnected.' })
  async disconnect(@ActiveBusiness() businessId: string) {
    await this.prisma.business.update({
      where: { id: businessId },
      data: { discordGuildId: null },
    });
    return { success: true };
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('roles')
  @ApiOperation({
    summary: 'List Guild Discord Roles',
    operationId: 'discord:list_roles',
    description: 'Retrieves all roles available in the connected merchant\'s Discord server/guild.',
  })
  @ApiResponse({ status: 200, type: [DiscordRolesResponseDto], description: 'List of server roles.' })
  async getRoles(@ActiveBusiness() businessId: string): Promise<DiscordRole[]> {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });

    if (!business || !business.discordGuildId) {
      return [];
    }

    return this.discordService.listGuildRoles(business.discordGuildId);
  }

  @Get('oauth/callback')
  @ApiOperation({
    summary: 'Customer Discord OAuth Callback Handler',
    operationId: 'discord:oauth_callback',
    description: 'Handles the OAuth redirect for customers, connects their Discord account, joins them to the server, and delivers their configured roles.',
  })
  @ApiQuery({ name: 'code', description: 'OAuth authorization code from Discord' })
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
          successRedirectUrl = `${protocol}://${storePage.subdomain}.${domain}/checkout/success?session_id=${checkout.id}&discord=connected`;
        } else {
          successRedirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout/success?session_id=${checkout.id}&discord=connected`;
        }
      }
    }

    try {
      // Exchange OAuth code for Customer Access Token
      const token = await this.discordService.exchangeOauthCode(code);

      // Get Discord Profile details
      const discordUser = await this.discordService.getDiscordUser(token);

      if (!grant.discordGuildId) {
        throw new Error('No target Discord Server is configured for this grant.');
      }

      // Add user to Discord guild and assign roles
      await this.discordService.addMemberToGuild(
        grant.discordGuildId,
        discordUser.id,
        token,
        grant.discordRoleId || undefined,
      );

      const username = `${discordUser.username}#${discordUser.discriminator}`;

      // Update grant status
      const updated = await this.prisma.entitlementGrant.update({
        where: { id: grantId },
        data: {
          status: 'delivered',
          discordUserId: discordUser.id,
          discordUsername: username,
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
          discordGuildId: updated.discordGuildId,
          discordRoleId: updated.discordRoleId,
          discordUsername: updated.discordUsername,
          customerId: updated.customerId,
          paymentId: updated.paymentId,
          createdAt: updated.createdAt,
          updatedAt: updated.updatedAt,
        })
        .catch((svixErr) => {
          console.error(
            `Failed to send entitlement_grant.delivered (DISCORD) webhook: ${svixErr.message}`,
          );
        });

      return res.redirect(successRedirectUrl);
    } catch (err: any) {
      const errorMessage = err.message || 'Verification and Discord server invitation delivery failed.';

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
          discordGuildId: updated.discordGuildId,
          discordRoleId: updated.discordRoleId,
          customerId: updated.customerId,
          paymentId: updated.paymentId,
          createdAt: updated.createdAt,
          updatedAt: updated.updatedAt,
        })
        .catch((svixErr) => {
          console.error(
            `Failed to send entitlement_grant.failed (DISCORD) webhook: ${svixErr.message}`,
          );
        });

      // Redirect back with error message
      const errorDelimiter = successRedirectUrl.includes('?') ? '&' : '?';
      return res.redirect(`${successRedirectUrl}${errorDelimiter}error=${encodeURIComponent(errorMessage)}`);
    }
  }
}
