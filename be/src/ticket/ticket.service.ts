import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { MailService } from '../mail/mail.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { ReplyTicketDto } from './dto/reply-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';

@Injectable()
export class TicketService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  private getPlatformTicketBusinessId(): string {
    const isSandbox = !process.env.NODE_ENV || process.env.NODE_ENV !== 'production' || process.env.WHOP_BASE_URL?.includes('sandbox');
    return process.env.PLATFORM_TICKET_BUSINESS_ID || (isSandbox ? '019e9567-1f88-70d8-a267-3de499207c48' : '019ed52f-d93a-761d-b35d-db98828f89bd');
  }

  async createTicket(userId: string, data: CreateTicketDto) {
    // Determine priority automatically from the user's active business plan.
    // PRO and BUSINESS plan holders receive HIGH priority support.
    // STARTER plan defaults to standard MEDIUM priority.
    const activeBusiness = await this.prisma.business.findFirst({
      where: {
        OR: [
          { ownerUserId: userId },
          {
            team: {
              members: {
                some: { userId, status: 'active' },
              },
            },
          },
        ],
      },
      select: { plan: true },
      orderBy: { createdAt: 'desc' },
    });

    const plan = activeBusiness?.plan ?? 'STARTER';
    const autoPriority = (plan === 'PRO' || plan === 'BUSINESS') ? 'HIGH' : 'MEDIUM';

    const result = await this.prisma.$transaction(async (tx) => {
      // 1. Create the Ticket
      const ticket = await tx.ticket.create({
        data: {
          subject: data.subject,
          userType: data.userType,
          department: data.department,
          priority: autoPriority,
          userId: userId,
          status: 'PENDING', // Default to Pending (Chờ nhận)
        },
      });

      // 2. Create the first message (content of the ticket)
      const message = await tx.ticketMessage.create({
        data: {
          ticketId: ticket.id,
          senderId: userId,
          content: data.content,
        },
      });

      // 3. Create attachments if provided
      if (data.attachments && data.attachments.length > 0) {
        await tx.ticketAttachment.createMany({
          data: data.attachments.map((att) => ({
            ticketId: ticket.id,
            messageId: message.id,
            fileName: att.fileName,
            fileUrl: att.fileUrl,
            fileSize: att.fileSize,
            mimeType: att.mimeType,
          })),
        });
      }

      // 4. Create B2B ChatMessage for the support business
      let finalContent = `[Subject: ${data.subject}]\n[Dept: ${data.department}]\n\n${data.content}`;
      if (data.attachments && data.attachments.length > 0) {
        const md = data.attachments.map(att =>
          att.mimeType?.startsWith("image/") ? `![${att.fileName}](${att.fileUrl})` : `[${att.fileName}](${att.fileUrl})`
        ).join('\n');
        finalContent = `${finalContent}\n\n${md}`;
      }

      const platformBizId = this.getPlatformTicketBusinessId();
      const supportBizExists = await tx.business.findUnique({
        where: { id: platformBizId },
        select: { id: true },
      });

      if (supportBizExists) {
        await tx.chatMessage.create({
          data: {
            content: finalContent,
            senderId: userId,
            senderType: 'CUSTOMER',
            businessId: platformBizId,
            customerId: userId,
          },
        });
      } else {
        console.warn(`Platform support business with ID ${platformBizId} not found in database. Skipping B2B ChatMessage creation.`);
      }

      // Return the complete ticket
      return tx.ticket.findUnique({
        where: { id: ticket.id },
        include: {
          messages: {
            include: {
              attachments: true,
            },
          },
          attachments: true,
        },
      });
    });

    const notificationEmail = process.env.TEST_NOTIFICATION_EMAIL;
    if (notificationEmail && result) {
      try {
        const user = await this.prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        });

        await this.mailService.sendTicketNotification(notificationEmail, {
          ticketId: result.id,
          subject: result.subject,
          userType: result.userType,
          department: result.department,
          priority: result.priority,
          content: data.content,
          userEmail: user?.email || 'Unknown User',
        });
      } catch (err) {
        console.error('Failed to send ticket creation email notification:', err);
      }
    }

    return result;
  }

  async listTickets(userId: string, role: string) {
    const isAdmin = role === 'ADMIN';

    const platformBizId = this.getPlatformTicketBusinessId();
    // Check if user belongs to the Platform Support business
    const isPlatformSupportAgent = await this.prisma.business.findFirst({
      where: {
        id: platformBizId,
        OR: [
          { ownerUserId: userId },
          {
            team: {
              members: {
                some: { userId, status: 'active' },
              },
            },
          },
        ],
      },
    });

    const isAuthorizedAgent = isAdmin || !!isPlatformSupportAgent;

    // If Admin or Platform Support Agent, fetch all tickets. Otherwise, only tickets owned by the user.
    const tickets = await this.prisma.ticket.findMany({
      where: isAuthorizedAgent ? {} : { userId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            content: true,
            createdAt: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    if (tickets.length === 0) return [];

    const creatorIds = Array.from(new Set(tickets.map(t => t.userId)));

    // Batch query businesses for creators
    const creatorBusinesses = await this.prisma.business.findMany({
      where: {
        OR: [
          { ownerUserId: { in: creatorIds } },
          {
            team: {
              members: {
                some: { userId: { in: creatorIds }, status: 'active' },
              },
            },
          },
        ],
      },
      select: {
        plan: true,
        title: true,
        ownerUserId: true,
        team: {
          select: {
            members: {
              where: { userId: { in: creatorIds }, status: 'active' },
              select: { userId: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const activeBusinessMap = new Map<string, { plan: string; title: string }>();
    for (const biz of creatorBusinesses) {
      if (biz.ownerUserId && creatorIds.includes(biz.ownerUserId)) {
        if (!activeBusinessMap.has(biz.ownerUserId)) {
          activeBusinessMap.set(biz.ownerUserId, { plan: biz.plan, title: biz.title });
        }
      }
      if (biz.team?.members) {
        for (const member of biz.team.members) {
          if (member.userId && !activeBusinessMap.has(member.userId)) {
            activeBusinessMap.set(member.userId, { plan: biz.plan, title: biz.title });
          }
        }
      }
    }

    return tickets.map((ticket) => {
      const activeBiz = activeBusinessMap.get(ticket.userId);
      return {
        ...ticket,
        user: {
          ...ticket.user,
          businessPlan: activeBiz?.plan || null,
          businessTitle: activeBiz?.title || null,
        },
      };
    });
  }

  async getTicketDetails(userId: string, role: string, ticketId: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
          },
        },
        attachments: true,
        messages: {
          include: {
            sender: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                avatarUrl: true,
                role: true,
              },
            },
            attachments: true,
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${ticketId} not found`);
    }

    const isAdmin = role === 'ADMIN';
    const platformBizId = this.getPlatformTicketBusinessId();

    // Check if user belongs to the Platform Support business
    const isPlatformSupportAgent = await this.prisma.business.findFirst({
      where: {
        id: platformBizId,
        OR: [
          { ownerUserId: userId },
          {
            team: {
              members: {
                some: { userId, status: 'active' },
              },
            },
          },
        ],
      },
    });

    const isAuthorizedAgent = isAdmin || !!isPlatformSupportAgent;

    // Verify permission to view details
    if (!isAuthorizedAgent && ticket.userId !== userId) {
      throw new ForbiddenException('You do not have permission to view this ticket');
    }

    // Find the creator's active business plan
    const userBusiness = await this.prisma.business.findFirst({
      where: {
        OR: [
          { ownerUserId: ticket.userId },
          {
            team: {
              members: {
                some: { userId: ticket.userId, status: 'active' },
              },
            },
          },
        ],
      },
      select: {
        plan: true,
        title: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Fetch primary brand of the support business
    const supportBrand = await this.prisma.brand.findFirst({
      where: {
        businessId: platformBizId,
        isPrimary: true,
      },
      select: {
        name: true,
        logoUrl: true,
      },
    });

    return {
      ...ticket,
      user: {
        ...ticket.user,
        businessPlan: userBusiness?.plan || null,
        businessTitle: userBusiness?.title || null,
      },
      supportBrand,
    };
  }

  async replyTicket(userId: string, role: string, ticketId: string, data: ReplyTicketDto) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${ticketId} not found`);
    }

    const isAdmin = role === 'ADMIN';

    const platformBizId = this.getPlatformTicketBusinessId();
    // Check if user belongs to the Platform Support business
    const isPlatformSupportAgent = await this.prisma.business.findFirst({
      where: {
        id: platformBizId,
        OR: [
          { ownerUserId: userId },
          {
            team: {
              members: {
                some: { userId, status: 'active' },
              },
            },
          },
        ],
      },
    });

    const isAuthorizedAgent = isAdmin || !!isPlatformSupportAgent;

    // Verify permission to reply
    if (!isAuthorizedAgent && ticket.userId !== userId) {
      throw new ForbiddenException('You do not have permission to reply to this ticket');
    }

    // State machine logic:
    // User replies -> state becomes PENDING (Waiting for Support review)
    // Authorized agent replies -> state becomes ANSWERED (Waiting for User response)
    const newStatus = isAuthorizedAgent ? 'ANSWERED' : 'PENDING';

    return this.prisma.$transaction(async (tx) => {
      // 1. Create reply message
      const message = await tx.ticketMessage.create({
        data: {
          ticketId,
          senderId: userId,
          content: data.content,
        },
      });

      // 2. Create attachments for reply
      if (data.attachments && data.attachments.length > 0) {
        await tx.ticketAttachment.createMany({
          data: data.attachments.map((att) => ({
            ticketId: ticketId,
            messageId: message.id,
            fileName: att.fileName,
            fileUrl: att.fileUrl,
            fileSize: att.fileSize,
            mimeType: att.mimeType,
          })),
        });
      }

      // 3. Update ticket status and timestamp
      await tx.ticket.update({
        where: { id: ticketId },
        data: {
          status: newStatus,
          updatedAt: new Date(),
        },
      });

      // 4. Sync reply as a ChatMessage to support business context
      let senderType = role === 'ADMIN' ? 'MERCHANT' : 'CUSTOMER';
      let finalContent = data.content;
      if (data.attachments && data.attachments.length > 0) {
        const md = data.attachments.map(att =>
          att.mimeType?.startsWith("image/") ? `![${att.fileName}](${att.fileUrl})` : `[${att.fileName}](${att.fileUrl})`
        ).join('\n');
        finalContent = `${finalContent}\n\n${md}`;
      }

      const supportBizExists = await tx.business.findUnique({
        where: { id: platformBizId },
        select: { id: true },
      });

      if (supportBizExists) {
        await tx.chatMessage.create({
          data: {
            content: finalContent,
            senderId: userId,
            senderType: senderType,
            businessId: platformBizId,
            customerId: ticket.userId,
          },
        });
      } else {
        console.warn(`Platform support business with ID ${platformBizId} not found in database. Skipping B2B ChatMessage sync.`);
      }

      // Return complete message with sender details and attachments
      return tx.ticketMessage.findUnique({
        where: { id: message.id },
        include: {
          sender: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatarUrl: true,
              role: true,
            },
          },
          attachments: true,
        },
      });
    });
  }

  async updateTicket(userId: string, role: string, ticketId: string, data: UpdateTicketDto) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${ticketId} not found`);
    }

    const isAdmin = role === 'ADMIN';

    const platformBizId = this.getPlatformTicketBusinessId();
    // Check if user belongs to the Platform Support business
    const isPlatformSupportAgent = await this.prisma.business.findFirst({
      where: {
        id: platformBizId,
        OR: [
          { ownerUserId: userId },
          {
            team: {
              members: {
                some: { userId, status: 'active' },
              },
            },
          },
        ],
      },
    });

    const isAuthorizedAgent = isAdmin || !!isPlatformSupportAgent;

    // Normal users can only close their own tickets
    if (!isAuthorizedAgent) {
      if (ticket.userId !== userId) {
        throw new ForbiddenException('You do not have permission to update this ticket');
      }
      if (data.status !== 'CLOSED') {
        throw new ForbiddenException('Normal users are only allowed to CLOSE their own tickets');
      }
    }

    // Perform updates
    return this.prisma.ticket.update({
      where: { id: ticketId },
      data: {
        ...(data.status && { status: data.status }),
        ...(data.priority && { priority: data.priority }),
        ...(data.department && { department: data.department }),
        updatedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });
  }
}
