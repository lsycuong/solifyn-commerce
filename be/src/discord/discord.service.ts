import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import axios from 'axios';
import { SvixService } from '../webhook/svix.service';

interface DiscordUserResponse {
  id: string;
  username: string;
  discriminator: string;
}

export interface DiscordRole {
  id: string;
  name: string;
  position: number;
  color: number;
}

@Injectable()
export class DiscordService {
  private readonly logger = new Logger(DiscordService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly svixService: SvixService,
  ) {}

  private getBotToken(): string {
    const token = process.env.DISCORD_BOT_TOKEN;
    if (!token) {
      this.logger.warn('DISCORD_BOT_TOKEN is not configured in .env');
      return '';
    }
    return token;
  }

  async getCustomerOauthUrl(grantId: string): Promise<string> {
    const clientId = process.env.DISCORD_CLIENT_ID;
    if (!clientId) {
      throw new BadRequestException('Discord Client ID is not configured.');
    }

    const redirectUri = process.env.DISCORD_CALLBACK_URL || 'https://api.solifyn.com/v1/discord/oauth/callback';
    return `https://discord.com/oauth2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri,
    )}&response_type=code&scope=identify%20guilds.join&state=${grantId}`;
  }

  async exchangeOauthCode(code: string): Promise<string> {
    const clientId = process.env.DISCORD_CLIENT_ID;
    const clientSecret = process.env.DISCORD_CLIENT_SECRET;
    const redirectUri = process.env.DISCORD_CALLBACK_URL || 'https://api.solifyn.com/v1/discord/oauth/callback';

    if (!clientId || !clientSecret) {
      throw new BadRequestException('Discord app credentials are missing.');
    }

    try {
      const params = new URLSearchParams();
      params.append('client_id', clientId);
      params.append('client_secret', clientSecret);
      params.append('grant_type', 'authorization_code');
      params.append('code', code);
      params.append('redirect_uri', redirectUri);

      const response = await axios.post('https://discord.com/api/v10/oauth2/token', params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      return response.data.access_token;
    } catch (err: any) {
      this.logger.error('Failed to exchange Discord OAuth code: ' + (err.response?.data?.error_description || err.response?.data?.error || err.message));
      throw new BadRequestException('Failed to authenticate with Discord.');
    }
  }

  async getDiscordUser(accessToken: string): Promise<DiscordUserResponse> {
    try {
      const response = await axios.get<DiscordUserResponse>('https://discord.com/api/v10/users/@me', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (err: any) {
      this.logger.error('Failed to fetch user details from Discord: ' + (err.response?.data?.message || err.message));
      throw new BadRequestException('Failed to retrieve Discord profile information.');
    }
  }

  async listGuildRoles(guildId: string): Promise<DiscordRole[]> {
    const botToken = this.getBotToken();
    if (!botToken) {
      throw new BadRequestException('Discord Bot Token is not configured.');
    }

    try {
      const response = await axios.get<DiscordRole[]>(`https://discord.com/api/v10/guilds/${guildId}/roles`, {
        headers: {
          Authorization: `Bot ${botToken}`,
        },
      });
      return response.data.map((role: any) => ({
        id: role.id,
        name: role.name,
        position: role.position,
        color: role.color,
      }));
    } catch (err: any) {
      this.logger.error(
        `Failed to retrieve roles for guild ${guildId}: ` +
          (err.response?.data?.message || JSON.stringify(err.response?.data) || err.message),
      );
      throw new BadRequestException('Failed to fetch Discord roles.');
    }
  }

  async addMemberToGuild(
    guildId: string,
    userId: string,
    accessToken: string,
    roleId?: string,
  ): Promise<boolean> {
    const botToken = this.getBotToken();
    if (!botToken) {
      throw new BadRequestException('Discord Bot Token is not configured.');
    }

    try {
      const roles = roleId ? [roleId] : [];
      const response = await axios.put(
        `https://discord.com/api/v10/guilds/${guildId}/members/${userId}`,
        {
          access_token: accessToken,
          roles,
        },
        {
          headers: {
            Authorization: `Bot ${botToken}`,
            'Content-Type': 'application/json',
          },
        },
      );

      // Status 201 means user was added. Status 204 means user was already in guild.
      if (response.status === 204 && roleId) {
        // User already present, assign the role explicitly
        await this.addMemberRole(guildId, userId, roleId);
      }
      return true;
    } catch (err: any) {
      this.logger.error(
        `Failed to add Discord member ${userId} to Guild ${guildId}: ` +
          (err.response?.data?.message || JSON.stringify(err.response?.data) || err.message),
      );
      throw new Error(err.response?.data?.message || 'Discord Guild Member Add API failed.');
    }
  }

  async addMemberRole(guildId: string, userId: string, roleId: string): Promise<boolean> {
    const botToken = this.getBotToken();
    if (!botToken) return false;

    try {
      await axios.put(
        `https://discord.com/api/v10/guilds/${guildId}/members/${userId}/roles/${roleId}`,
        {},
        {
          headers: {
            Authorization: `Bot ${botToken}`,
          },
        },
      );
      return true;
    } catch (err: any) {
      this.logger.error(
        `Failed to assign role ${roleId} to user ${userId} in Guild ${guildId}: ` +
          (err.response?.data?.message || err.message),
      );
      throw new Error(err.response?.data?.message || 'Discord Assign Role API failed.');
    }
  }

  async removeMemberRole(guildId: string, userId: string, roleId: string): Promise<boolean> {
    const botToken = this.getBotToken();
    if (!botToken) return false;

    try {
      await axios.delete(
        `https://discord.com/api/v10/guilds/${guildId}/members/${userId}/roles/${roleId}`,
        {
          headers: {
            Authorization: `Bot ${botToken}`,
          },
        },
      );
      return true;
    } catch (err: any) {
      this.logger.error(
        `Failed to remove role ${roleId} from user ${userId} in Guild ${guildId}: ` +
          (err.response?.data?.message || err.message),
      );
      return false;
    }
  }

  async revokeByPaymentId(paymentId: string): Promise<void> {
    const grants = await this.prisma.entitlementGrant.findMany({
      where: { paymentId, status: 'delivered', type: 'DISCORD' },
    });

    for (const grant of grants) {
      if (grant.discordUserId && grant.discordGuildId && grant.discordRoleId) {
        const success = await this.removeMemberRole(
          grant.discordGuildId,
          grant.discordUserId,
          grant.discordRoleId,
        );
        if (success) {
          const updated = await this.prisma.entitlementGrant.update({
            where: { id: grant.id },
            data: { status: 'revoked' },
          });
          this.logger.log(`Revoked Discord user ${grant.discordUsername} role ${grant.discordRoleId} in Server ${grant.discordGuildId}`);

          // Trigger entitlement_grant.revoked event via Svix
          await this.svixService
            .sendMessage(grant.businessId, 'entitlement_grant.revoked', {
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
              this.logger.error(
                `Failed to send entitlement_grant.revoked (DISCORD) webhook via Svix: ${svixErr.message}`,
              );
            });
        }
      }
    }
  }

  async revokeByMembershipId(membershipId: string): Promise<void> {
    const membership = await this.prisma.membership.findUnique({
      where: { id: membershipId },
    });

    if (!membership || !membership.customerId || !membership.productId) return;

    const grants = await this.prisma.entitlementGrant.findMany({
      where: {
        customerId: membership.customerId,
        productId: membership.productId,
        status: 'delivered',
        type: 'DISCORD',
      },
    });

    for (const grant of grants) {
      if (grant.discordUserId && grant.discordGuildId && grant.discordRoleId) {
        const success = await this.removeMemberRole(
          grant.discordGuildId,
          grant.discordUserId,
          grant.discordRoleId,
        );
        if (success) {
          const updated = await this.prisma.entitlementGrant.update({
            where: { id: grant.id },
            data: { status: 'revoked' },
          });
          this.logger.log(`Revoked Discord user ${grant.discordUsername} role ${grant.discordRoleId} in Server ${grant.discordGuildId}`);

          // Trigger entitlement_grant.revoked event via Svix
          await this.svixService
            .sendMessage(grant.businessId, 'entitlement_grant.revoked', {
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
              this.logger.error(
                `Failed to send entitlement_grant.revoked (DISCORD) webhook via Svix: ${svixErr.message}`,
              );
            });
        }
      }
    }
  }
}
