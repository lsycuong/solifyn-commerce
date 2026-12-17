import {
  Injectable,
  CanActivate,
  ExecutionContext,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class BusinessGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const merchantId = request.user?.id;
    const businessId = request.headers['x-business-id'];

    if (!merchantId) {
      throw new ForbiddenException('User not authenticated');
    }

    if (!businessId) {
      throw new BadRequestException('x-business-id header is required');
    }

    // Verify ownership or team membership
    const business = await this.prisma.business.findUnique({
      where: {
        id: businessId as string,
      },
      include: {
        team: {
          include: {
            members: {
              where: {
                userId: merchantId,
                status: 'active',
              },
            },
          },
        },
      },
    });

    if (!business) {
      throw new ForbiddenException('You do not have access to this business');
    }

    if (business.status === 'deleted') {
      throw new ForbiddenException({
        error: 'BUSINESS_NOT_FOUND_ON_WHOP',
        message: 'The associated business was deleted on Whop.',
      });
    }

    let role: string | null = null;

    if (business.ownerUserId === merchantId) {
      role = 'owner';
    } else {
      const activeMember = business.team?.members?.[0];
      if (activeMember) {
        role = activeMember.role;
      }
    }

    if (!role) {
      throw new ForbiddenException('You do not have access to this business');
    }

    // Block write requests (POST, PUT, PATCH, DELETE) for viewers
    if (role === 'viewer' && request.method !== 'GET') {
      throw new ForbiddenException('Viewers are not allowed to perform write operations');
    }

    // Attach to request for easy access
    request.businessId = businessId;
    request.business = business;
    request.userRole = role;

    return true;
  }
}
