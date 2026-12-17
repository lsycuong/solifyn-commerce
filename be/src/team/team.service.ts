import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { MailService } from '../mail/mail.service';
import { AuthService } from '../auth/auth.service';
import * as crypto from 'crypto';

@Injectable()
export class TeamService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
    private authService: AuthService,
  ) {}

  private async getUserRole(businessId: string, userId: string): Promise<string> {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });
    if (!business) throw new NotFoundException('Business not found');

    if (business.ownerUserId === userId) {
      return 'owner';
    }

    const member = await this.prisma.teamMember.findFirst({
      where: {
        team: { businessId },
        userId,
        status: 'active',
      },
    });

    if (!member) {
      throw new ForbiddenException('You do not have access to this business');
    }

    return member.role;
  }

  async getTeamMembers(businessId: string) {
    const team = await this.prisma.team.findUnique({
      where: { businessId },
      include: {
        members: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                avatarUrl: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!team) {
      throw new NotFoundException('Team not found for this business');
    }

    return team.members;
  }

  async inviteMember(
    businessId: string,
    email: string,
    role: string,
    invitedByEmail: string,
    currentUserId: string,
    meta: { ipAddress?: string; userAgent?: string } = {},
  ) {
    const normalizedEmail = email.trim().toLowerCase();
    if (role !== 'editor' && role !== 'viewer') {
      throw new BadRequestException('Invalid role. Role must be editor or viewer.');
    }

    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
      include: { team: true },
    });
    if (!business || !business.team) {
      throw new NotFoundException('Business team not found');
    }

    const currentUserRole = await this.getUserRole(businessId, currentUserId);

    // Enforce permission checks
    if (currentUserRole === 'viewer') {
      throw new ForbiddenException('Viewers cannot invite team members');
    }
    if (currentUserRole === 'editor' && role === 'editor') {
      throw new ForbiddenException('Editors can only invite Viewers');
    }

    // Check if the invited email belongs to the business owner
    if (business.ownerUserId) {
      const owner = await this.prisma.user.findUnique({
        where: { id: business.ownerUserId },
      });
      if (owner && owner.email.toLowerCase() === normalizedEmail) {
        throw new BadRequestException('The business owner is already part of the team');
      }
    }

    // Check if member already exists in team
    const existingMember = await this.prisma.teamMember.findFirst({
      where: {
        teamId: business.team.id,
        email: normalizedEmail,
      },
    });

    if (existingMember) {
      if (existingMember.status === 'active') {
        throw new ConflictException('User is already an active member of this team');
      }
      
      // Look up user by email
      const user = await this.prisma.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (user) {
        // If user exists, update teamMember to active directly, clear inviteToken and expiresAt, and send notification
        const updatedMember = await this.prisma.teamMember.update({
          where: { id: existingMember.id },
          data: {
            role,
            userId: user.id,
            status: 'active',
            invitedBy: invitedByEmail,
            inviteToken: null,
            expiresAt: null,
            createdAt: new Date(),
          },
        });

        await this.mailService.sendTeamJoinedNotificationEmail(normalizedEmail, {
          businessName: business.title,
          invitedBy: invitedByEmail,
          role,
        });

        await (this.prisma as any).auditLog.create({
          data: {
            userId: currentUserId,
            businessId,
            action: 'TEAM_MEMBER_INVITED',
            entityType: 'TEAM_MEMBER',
            entityId: updatedMember.id,
            metadata: { email: normalizedEmail, role, autoActivated: true },
            status: 'SUCCESS',
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
        });

        return updatedMember;
      } else {
        // If invited, we allow updating their role and regenerating the token to resend
        const inviteToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

        const updatedMember = await this.prisma.teamMember.update({
          where: { id: existingMember.id },
          data: {
            role,
            invitedBy: invitedByEmail,
            inviteToken,
            expiresAt,
            createdAt: new Date(),
          },
        });

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const inviteLink = `${frontendUrl}/settings/team/accept?token=${inviteToken}`;
        await this.mailService.sendTeamInviteEmail(normalizedEmail, {
          businessName: business.title,
          inviteLink,
          invitedBy: invitedByEmail,
          role,
        });

        await (this.prisma as any).auditLog.create({
          data: {
            userId: currentUserId,
            businessId,
            action: 'TEAM_MEMBER_INVITED',
            entityType: 'TEAM_MEMBER',
            entityId: updatedMember.id,
            metadata: { email: normalizedEmail, role, resent: true },
            status: 'SUCCESS',
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
        });

        return updatedMember;
      }
    }

    // Check if user exists for the email to see if we can auto-activate
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (user) {
      // Create team member directly as active
      const newMember = await this.prisma.teamMember.create({
        data: {
          teamId: business.team.id,
          email: normalizedEmail,
          userId: user.id,
          role,
          status: 'active',
          invitedBy: invitedByEmail,
          inviteToken: null,
          expiresAt: null,
        },
      });

      await this.mailService.sendTeamJoinedNotificationEmail(normalizedEmail, {
        businessName: business.title,
        invitedBy: invitedByEmail,
        role,
      });

      await (this.prisma as any).auditLog.create({
        data: {
          userId: currentUserId,
          businessId,
          action: 'TEAM_MEMBER_INVITED',
          entityType: 'TEAM_MEMBER',
          entityId: newMember.id,
          metadata: { email: normalizedEmail, role, autoActivated: true },
          status: 'SUCCESS',
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
      });

      return newMember;
    } else {
      // Create team member as invited and send invitation link
      const inviteToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      const newMember = await this.prisma.teamMember.create({
        data: {
          teamId: business.team.id,
          email: normalizedEmail,
          role,
          status: 'invited',
          invitedBy: invitedByEmail,
          inviteToken,
          expiresAt,
        },
      });

      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const inviteLink = `${frontendUrl}/settings/team/accept?token=${inviteToken}`;
      await this.mailService.sendTeamInviteEmail(normalizedEmail, {
        businessName: business.title,
        inviteLink,
        invitedBy: invitedByEmail,
        role,
      });

      await (this.prisma as any).auditLog.create({
        data: {
          userId: currentUserId,
          businessId,
          action: 'TEAM_MEMBER_INVITED',
          entityType: 'TEAM_MEMBER',
          entityId: newMember.id,
          metadata: { email: normalizedEmail, role, linkSent: true },
          status: 'SUCCESS',
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
      });

      return newMember;
    }
  }

  async resendInvite(
    businessId: string,
    memberId: string,
    currentUserId: string,
    invitedByEmail: string,
    meta: { ipAddress?: string; userAgent?: string } = {},
  ) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
      include: { team: true },
    });
    if (!business || !business.team) {
      throw new NotFoundException('Business team not found');
    }

    const currentUserRole = await this.getUserRole(businessId, currentUserId);
    const member = await this.prisma.teamMember.findUnique({
      where: { id: memberId },
    });

    if (!member || member.teamId !== business.team.id) {
      throw new NotFoundException('Team member not found');
    }

    if (member.status !== 'invited') {
      throw new BadRequestException('Only pending invitations can be resent');
    }

    // Enforce permission checks
    if (currentUserRole === 'viewer') {
      throw new ForbiddenException('Viewers cannot resend invitations');
    }
    if (currentUserRole === 'editor' && member.role !== 'viewer') {
      throw new ForbiddenException('Editors can only resend invitations for Viewers');
    }

    const inviteToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const updatedMember = await this.prisma.teamMember.update({
      where: { id: memberId },
      data: {
        inviteToken,
        expiresAt,
        invitedBy: invitedByEmail,
        createdAt: new Date(),
      },
    });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const inviteLink = `${frontendUrl}/settings/team/accept?token=${inviteToken}`;
    await this.mailService.sendTeamInviteEmail(member.email, {
      businessName: business.title,
      inviteLink,
      invitedBy: invitedByEmail,
      role: member.role,
    });

    await (this.prisma as any).auditLog.create({
      data: {
        userId: currentUserId,
        businessId,
        action: 'TEAM_INVITE_RESENT',
        entityType: 'TEAM_MEMBER',
        entityId: memberId,
        metadata: { email: member.email, role: member.role },
        status: 'SUCCESS',
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
    });

    return updatedMember;
  }

  async removeMember(
    businessId: string,
    memberId: string,
    currentUserId: string,
    meta: { ipAddress?: string; userAgent?: string } = {},
  ) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
      include: { team: true },
    });
    if (!business || !business.team) {
      throw new NotFoundException('Business team not found');
    }

    const currentUserRole = await this.getUserRole(businessId, currentUserId);
    const member = await this.prisma.teamMember.findUnique({
      where: { id: memberId },
    });

    if (!member || member.teamId !== business.team.id) {
      throw new NotFoundException('Team member not found');
    }

    // Cannot remove Owner
    if (member.role === 'owner' || business.ownerUserId === member.userId) {
      throw new BadRequestException('The business owner cannot be removed from the team');
    }

    // Enforce permission checks
    if (currentUserRole === 'viewer') {
      throw new ForbiddenException('Viewers cannot remove team members');
    }
    if (currentUserRole === 'editor' && member.role !== 'viewer') {
      throw new ForbiddenException('Editors can only remove Viewers');
    }

    await this.prisma.teamMember.delete({
      where: { id: memberId },
    });

    await (this.prisma as any).auditLog.create({
      data: {
        userId: currentUserId,
        businessId,
        action: 'TEAM_MEMBER_REMOVED',
        entityType: 'TEAM_MEMBER',
        entityId: memberId,
        metadata: {
          removedEmail: member.email,
          removedRole: member.role,
        },
        status: 'SUCCESS',
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
    });

    return { success: true };
  }

  async acceptInvite(token: string, currentUser?: any) {
    const teamMember = await this.prisma.teamMember.findUnique({
      where: { inviteToken: token },
      include: {
        team: {
          include: { business: true },
        },
      },
    });

    if (!teamMember) {
      throw new BadRequestException('Invalid or expired invitation token');
    }

    if (teamMember.expiresAt && teamMember.expiresAt < new Date()) {
      throw new BadRequestException('Invitation token has expired');
    }

    let user: any;

    if (currentUser) {
      // Attach to the current logged-in user
      user = await this.prisma.user.findUnique({
        where: { id: currentUser.id },
      });
      if (!user) {
        throw new NotFoundException('Current logged-in user not found');
      }

      // Check if they are already the owner
      if (teamMember.team.business.ownerUserId === user.id) {
        // Already the owner, just invalidate the token and return auth
        await this.prisma.teamMember.update({
          where: { id: teamMember.id },
          data: {
            inviteToken: null,
            expiresAt: null,
          },
        });
        const authResult = await this.authService.login(user);
        return {
          ...authResult,
          activeBusinessId: teamMember.team.businessId,
        };
      }

      // Check if this user is already an active member of this team under their current email/id
      const existingMember = await this.prisma.teamMember.findFirst({
        where: {
          teamId: teamMember.teamId,
          OR: [
            { userId: user.id },
            { email: user.email },
          ],
          status: 'active',
          id: { not: teamMember.id },
        },
      });

      if (existingMember) {
        // Already a member, so delete the redundant pending one and invalidate token
        await this.prisma.teamMember.delete({
          where: { id: teamMember.id },
        });
        const authResult = await this.authService.login(user);
        return {
          ...authResult,
          activeBusinessId: teamMember.team.businessId,
        };
      }

      // Update the teamMember record with the current user's details
      await this.prisma.teamMember.update({
        where: { id: teamMember.id },
        data: {
          userId: user.id,
          email: user.email,
          status: 'active',
          inviteToken: null,
          expiresAt: null,
        },
      });
    } else {
      // Find or create user by the email they were invited with
      user = await this.prisma.user.findUnique({
        where: { email: teamMember.email },
      });

      if (!user) {
        user = await this.prisma.user.create({
          data: {
            email: teamMember.email,
            isOnboarded: true, // Bypass business onboarding screen
          },
        });
      }

      // Activate member profile
      await this.prisma.teamMember.update({
        where: { id: teamMember.id },
        data: {
          userId: user.id,
          status: 'active',
          inviteToken: null,
          expiresAt: null,
        },
      });
    }

    // Automatically log the user in and return token/session info
    const authResult = await this.authService.login(user);
    return {
      ...authResult,
      activeBusinessId: teamMember.team.businessId,
    };
  }
}
