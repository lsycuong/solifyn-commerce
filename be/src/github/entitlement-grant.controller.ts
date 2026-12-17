import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { GithubService } from './github.service';
import { DiscordService } from '../discord/discord.service';
import { PrismaService } from '../prisma.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { EntitlementGrantResponseDto } from './dto/entitlement-grant-response.dto';
import { SvixService } from '../webhook/svix.service';

@ApiTags('Entitlement Grants')
@ApiBearerAuth()
@UseGuards(JwtOrApiKeyGuard, BusinessGuard)
@Controller('entitlement-grants')
export class EntitlementGrantController {
  constructor(
    private readonly githubService: GithubService,
    private readonly discordService: DiscordService,
    private readonly prisma: PrismaService,
    private readonly svixService: SvixService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List Entitlement Grants',
    operationId: 'entitlement-grants:list',
    description: 'Retrieve all GitHub repository entitlement grants for the active business.',
  })
  @ApiQuery({ name: 'status', description: 'Filter by status (PENDING, DELIVERED, FAILED, REVOKED)', required: false })
  @ApiQuery({ name: 'entitlementId', description: 'Filter by entitlement config ID', required: false })
  @ApiQuery({ name: 'productId', description: 'Filter by product ID', required: false })
  @ApiResponse({ status: 200, type: [EntitlementGrantResponseDto], description: 'Successfully retrieved list of grants.' })
  async list(
    @ActiveBusiness() businessId: string,
    @Query('status') status?: string,
    @Query('entitlementId') entitlementId?: string,
    @Query('productId') productId?: string,
  ) {
    const where: any = { businessId };
    if (status) {
      where.status = status;
    }
    if (entitlementId) {
      where.entitlementId = entitlementId;
    }
    if (productId) {
      where.productId = productId;
    }

    const grants = await this.prisma.entitlementGrant.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return grants.map((g: any) => ({
      ...g,
      createdAt: g.createdAt.toISOString(),
      updatedAt: g.updatedAt.toISOString(),
    }));
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Retrieve Entitlement Grant',
    operationId: 'entitlement-grants:get',
    description: 'Retrieve details of a specific entitlement grant.',
  })
  @ApiParam({ name: 'id', description: 'The unique grant ID' })
  @ApiResponse({ status: 200, type: EntitlementGrantResponseDto, description: 'Details of the grant.' })
  async get(@Param('id') id: string, @ActiveBusiness() businessId: string) {
    const grant = await this.prisma.entitlementGrant.findFirst({
      where: { id, businessId },
    });

    if (!grant) {
      throw new NotFoundException('Entitlement grant not found.');
    }

    return {
      ...grant,
      createdAt: grant.createdAt.toISOString(),
      updatedAt: grant.updatedAt.toISOString(),
    };
  }

  @Post(':id/revoke')
  @ApiOperation({
    summary: 'Manually Revoke Entitlement Grant',
    operationId: 'entitlement-grants:revoke',
    description: 'Manually remove the customer collaborator access from the repository and revoke the grant.',
  })
  @ApiParam({ name: 'id', description: 'The unique grant ID' })
  @ApiResponse({ status: 200, type: EntitlementGrantResponseDto, description: 'Grant successfully revoked.' })
  async revoke(@Param('id') id: string, @ActiveBusiness() businessId: string) {
    const grant = await this.prisma.entitlementGrant.findFirst({
      where: { id, businessId },
      include: { business: true },
    });

    if (!grant) {
      throw new NotFoundException('Entitlement grant not found.');
    }

    if (grant.githubRepo && grant.githubUsername && grant.business.githubInstallationId) {
      // Remove collaborator on GitHub
      await this.githubService.removeCollaborator(
        grant.business.githubInstallationId,
        grant.githubRepo,
        grant.githubUsername,
      );
    } else if (grant.type === 'DISCORD' && grant.discordUserId && grant.discordGuildId && grant.discordRoleId) {
      // Remove Discord role
      await this.discordService.removeMemberRole(
        grant.discordGuildId,
        grant.discordUserId,
        grant.discordRoleId,
      );
    }

    const updated = await this.prisma.entitlementGrant.update({
      where: { id },
      data: { status: 'revoked' },
    });

    // Trigger entitlement_grant.revoked event via Svix
    await this.svixService
      .sendMessage(businessId, 'entitlement_grant.revoked', {
        id: updated.id,
        type: updated.type,
        status: updated.status,
        oauthUrl: updated.oauthUrl,
        githubRepo: updated.githubRepo,
        githubPermission: updated.githubPermission,
        githubUsername: updated.githubUsername,
        discordGuildId: updated.discordGuildId,
        discordRoleId: updated.discordRoleId,
        discordUsername: updated.discordUsername,
        framerTemplateId: updated.framerTemplateId,
        framerRemixLink: updated.framerRemixLink,
        customerId: updated.customerId,
        paymentId: updated.paymentId,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      })
      .catch((svixErr) => {
        console.error(
          `Failed to send entitlement_grant.revoked webhook: ${svixErr.message}`,
        );
      });

    return {
      ...updated,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  @Post(':id/retry')
  @ApiOperation({
    summary: 'Retry Entitlement Grant Delivery',
    operationId: 'entitlement-grants:retry',
    description: 'Attempts to re-invite the collaborator if GitHub username is already connected, or resets the OAuth URL redirect.',
  })
  @ApiParam({ name: 'id', description: 'The unique grant ID' })
  @ApiResponse({ status: 200, type: EntitlementGrantResponseDto, description: 'Grant delivery retried.' })
  async retry(@Param('id') id: string, @ActiveBusiness() businessId: string) {
    const grant = await this.prisma.entitlementGrant.findFirst({
      where: { id, businessId },
      include: { business: true },
    });

    if (!grant) {
      throw new NotFoundException('Entitlement grant not found.');
    }

    // If Framer type, perform Framer retry flow
    if (grant.type === 'FRAMER') {
      const metadata = (grant.metadata as Record<string, any>) || {};
      delete metadata.usedAt; // Allow the single-use link to be clicked again

      const updated = await this.prisma.entitlementGrant.update({
        where: { id },
        data: {
          status: 'delivered',
          metadata,
          errorDetails: null,
        },
      });

      await this.svixService
        .sendMessage(businessId, 'entitlement_grant.delivered', {
          id: updated.id,
          type: updated.type,
          status: updated.status,
          oauthUrl: updated.oauthUrl,
          framerTemplateId: updated.framerTemplateId,
          framerRemixLink: updated.framerRemixLink,
          customerId: updated.customerId,
          paymentId: updated.paymentId,
          createdAt: updated.createdAt,
          updatedAt: updated.updatedAt,
        })
        .catch((svixErr) => {
          console.error(
            `Failed to send entitlement_grant.delivered (FRAMER) webhook: ${svixErr.message}`,
          );
        });

      return {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      };
    }

    // If Discord type, perform Discord retry flow
    if (grant.type === 'DISCORD') {
      if (grant.discordUserId && grant.discordGuildId && grant.discordRoleId) {
        try {
          await this.discordService.addMemberRole(
            grant.discordGuildId,
            grant.discordUserId,
            grant.discordRoleId,
          );

          const updated = await this.prisma.entitlementGrant.update({
            where: { id },
            data: { status: 'delivered', errorDetails: null },
          });

          await this.svixService
            .sendMessage(businessId, 'entitlement_grant.delivered', {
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

          return {
            ...updated,
            createdAt: updated.createdAt.toISOString(),
            updatedAt: updated.updatedAt.toISOString(),
          };
        } catch (err: any) {
          const errorDetails = err.message || 'Retry Discord role delivery failed.';
          const updated = await this.prisma.entitlementGrant.update({
            where: { id },
            data: { status: 'failed', errorDetails },
          });

          await this.svixService
            .sendMessage(businessId, 'entitlement_grant.failed', {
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

          return {
            ...updated,
            createdAt: updated.createdAt.toISOString(),
            updatedAt: updated.updatedAt.toISOString(),
          };
        }
      } else {
        // Reset OAuth URL and set status to PENDING
        const newOauthUrl = await this.discordService.getCustomerOauthUrl(grant.id);
        const updated = await this.prisma.entitlementGrant.update({
          where: { id },
          data: { status: 'pending', oauthUrl: newOauthUrl, errorDetails: null },
        });

        return {
          ...updated,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        };
      }
    }

    // If customer already has connected their username, attempt direct re-invite
    if (grant.githubRepo && grant.githubUsername && grant.business.githubInstallationId) {
      try {
        await this.githubService.inviteCollaborator(
          grant.business.githubInstallationId,
          grant.githubRepo,
          grant.githubUsername,
          grant.githubPermission || 'pull',
        );

        const updated = await this.prisma.entitlementGrant.update({
          where: { id },
          data: { status: 'delivered', errorDetails: null },
        });

        // Trigger entitlement_grant.delivered event via Svix
        await this.svixService
          .sendMessage(businessId, 'entitlement_grant.delivered', {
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

        return {
          ...updated,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        };
      } catch (err: any) {
        const errorDetails = err.message || 'Retry invitation delivery failed.';
        const updated = await this.prisma.entitlementGrant.update({
          where: { id },
          data: { status: 'failed', errorDetails },
        });

        // Trigger entitlement_grant.failed event via Svix
        await this.svixService
          .sendMessage(businessId, 'entitlement_grant.failed', {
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

        return {
          ...updated,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        };
      }
    } else {
      // Regenerate OAuth URL and reset status to PENDING
      const newOauthUrl = await this.githubService.getCustomerOauthUrl(grant.id);
      const updated = await this.prisma.entitlementGrant.update({
        where: { id },
        data: { status: 'pending', oauthUrl: newOauthUrl, errorDetails: null },
      });

      return {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      };
    }
  }
}
