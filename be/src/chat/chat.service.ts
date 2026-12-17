import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  private getPlatformTicketBusinessId(): string {
    const isSandbox = !process.env.NODE_ENV || process.env.NODE_ENV !== 'production' || process.env.WHOP_BASE_URL?.includes('sandbox');
    return process.env.PLATFORM_TICKET_BUSINESS_ID || (isSandbox ? '019e9567-1f88-70d8-a267-3de499207c48' : '019ed52f-d93a-761d-b35d-db98828f89bd');
  }

  // Create message as Customer
  async createCustomerMessage(customerId: string, businessId: string, content: string) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });
    if (!business) {
      throw new NotFoundException('Store/Business not found');
    }

    return this.prisma.chatMessage.create({
      data: {
        content,
        senderId: customerId,
        senderType: 'CUSTOMER',
        businessId,
        customerId,
      },
    });
  }

  // Create message as Merchant
  async createMerchantMessage(merchantUserId: string, businessId: string, customerId: string, content: string) {
    // Verify merchant is owner or member of business
    const business = await this.prisma.business.findFirst({
      where: {
        id: businessId,
        OR: [
          { ownerUserId: merchantUserId },
          {
            team: {
              members: {
                some: { userId: merchantUserId, status: 'active' },
              },
            },
          },
        ],
      },
    });
    if (!business) {
      throw new ForbiddenException('You do not have access to this business context');
    }

    const chatMsg = await this.prisma.chatMessage.create({
      data: {
        content,
        senderId: merchantUserId,
        senderType: 'MERCHANT',
        businessId,
        customerId,
      },
    });

    // Sync to active Ticket if platform support business replies
    const platformBizId = this.getPlatformTicketBusinessId();
    if (businessId === platformBizId) {
      try {
        const activeTicket = await this.prisma.ticket.findFirst({
          where: {
            userId: customerId,
            status: { not: 'CLOSED' },
          },
          orderBy: { updatedAt: 'desc' },
        });

        if (activeTicket) {
          await this.prisma.$transaction(async (tx) => {
            const ticketMsg = await tx.ticketMessage.create({
              data: {
                ticketId: activeTicket.id,
                senderId: merchantUserId,
                content: content,
              },
            });

            // Parse any attachments from the chat markdown content
            const images: { fileName: string; fileUrl: string; fileSize: number; mimeType: string }[] = [];
            const files: { fileName: string; fileUrl: string; fileSize: number; mimeType: string }[] = [];
            
            const imageRegex = /!\[(.*?)\]\((.*?)\)/g;
            const fileRegex = /(?<!\!)\[(.*?)\]\((.*?)\)/g;
            
            let match;
            while ((match = imageRegex.exec(content)) !== null) {
              images.push({ fileName: match[1], fileUrl: match[2], fileSize: 0, mimeType: 'image/png' });
            }
            while ((match = fileRegex.exec(content)) !== null) {
              files.push({ fileName: match[1], fileUrl: match[2], fileSize: 0, mimeType: 'application/octet-stream' });
            }

            const attachments = [...images, ...files];
            if (attachments.length > 0) {
              await tx.ticketAttachment.createMany({
                data: attachments.map((att) => ({
                  ticketId: activeTicket.id,
                  messageId: ticketMsg.id,
                  fileName: att.fileName,
                  fileUrl: att.fileUrl,
                  fileSize: att.fileSize,
                  mimeType: att.mimeType,
                })),
              });
            }

            await tx.ticket.update({
              where: { id: activeTicket.id },
              data: {
                status: 'ANSWERED',
                updatedAt: new Date(),
              },
            });
          });
        }
      } catch (err) {
        console.error("Failed to sync chat reply to ticket:", err);
      }
    }

    return chatMsg;
  }

  // Get messages between a business and a customer
  async getMessages(businessId: string, customerId: string) {
    return this.prisma.chatMessage.findMany({
      where: {
        businessId,
        customerId,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  // Get chat sessions for a business (conversations list for merchant dashboard)
  async getChatSessions(merchantUserId: string, businessId: string) {
    // Verify business access
    const business = await this.prisma.business.findFirst({
      where: {
        id: businessId,
        OR: [
          { ownerUserId: merchantUserId },
          {
            team: {
              members: {
                some: { userId: merchantUserId, status: 'active' },
              },
            },
          },
        ],
      },
    });
    if (!business) {
      throw new ForbiddenException('You do not have access to this business context');
    }

    // Fetch messages for the business
    const messages = await this.prisma.chatMessage.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
    });

    // Group by customerId, getting the latest message
    const sessionsMap = new Map<string, any>();
    for (const msg of messages) {
      if (!msg.customerId) continue;
      if (!sessionsMap.has(msg.customerId)) {
        sessionsMap.set(msg.customerId, msg);
      }
    }

    const sessions = Array.from(sessionsMap.values());
    const customerIds = sessions.map(s => s.customerId).filter(Boolean) as string[];

    if (customerIds.length === 0) {
      return [];
    }

    // Enrich sessions with customer user info using batch query
    const users = await this.prisma.user.findMany({
      where: { id: { in: customerIds } },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
      },
    });
    const userMap = new Map(users.map(u => [u.id, u]));

    // Query active businesses for these customers
    const businesses = await this.prisma.business.findMany({
      where: {
        OR: [
          { ownerUserId: { in: customerIds } },
          {
            team: {
              members: {
                some: {
                  userId: { in: customerIds },
                  status: 'active',
                },
              },
            },
          },
        ],
      },
      select: {
        id: true,
        plan: true,
        title: true,
        ownerUserId: true,
        createdAt: true,
        team: {
          select: {
            members: {
              where: {
                userId: { in: customerIds },
                status: 'active',
              },
              select: {
                userId: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Map each customer to their active business (newest first)
    const activeBusinessMap = new Map<string, { plan: string; title: string }>();
    for (const biz of businesses) {
      if (biz.ownerUserId && customerIds.includes(biz.ownerUserId)) {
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

    // Fetch latest ticket for each customer
    const tickets = await this.prisma.ticket.findMany({
      where: {
        userId: { in: customerIds },
      },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        userId: true,
        status: true,
      },
    });

    const ticketMap = new Map<string, { id: string; status: string }>();
    for (const t of tickets) {
      if (!ticketMap.has(t.userId)) {
        ticketMap.set(t.userId, { id: t.id, status: t.status });
      }
    }

    const enrichedSessions = sessions.map((session) => {
      const customerUser = userMap.get(session.customerId);
      const activeBiz = activeBusinessMap.get(session.customerId);
      const ticket = ticketMap.get(session.customerId);
      return {
        ...session,
        customer: customerUser ? {
          ...customerUser,
          businessPlan: activeBiz?.plan || null,
          businessTitle: activeBiz?.title || null,
        } : null,
        ticket: ticket ? {
          id: ticket.id,
          status: ticket.status,
        } : null,
      };
    });

    return enrichedSessions;
  }
}
