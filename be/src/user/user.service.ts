import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UserCoreService } from './services/user-core.service';

/**
 * UserService — Delegates all calls to UserCoreService.
 */
@Injectable()
export class UserService {
  constructor(
    public prisma: PrismaService,
    private userCore: UserCoreService,
  ) {}

  enrichUserData(user: any, activeBusinessId?: string) {
    return this.userCore.enrichUserData(user, activeBusinessId);
  }

  async getUserById(userId: string) {
    return this.userCore.getUserById(userId);
  }

  async getUserForAuth(userId: string, activeBusinessId?: string) {
    return this.userCore.getUserForAuth(userId, activeBusinessId);
  }

  async validateAndRepairWebhook(userId: string, businessId: string) {
    return this.userCore.validateAndRepairWebhook(userId, businessId);
  }

  async getUserBySubdomain(subdomain: string) {
    return this.userCore.getUserBySubdomain(subdomain);
  }

  async getMyTheme(userId: string, businessId: string) {
    return this.userCore.getMyTheme(userId, businessId);
  }

  async getStats(businessId: string) {
    return this.userCore.getStats(businessId);
  }

  async getAllUsers() {
    return this.userCore.getAllUsers();
  }
}
