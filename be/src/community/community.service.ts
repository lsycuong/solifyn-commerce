import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class CommunityService {
  constructor(private prisma: PrismaService) {}

  async getPosts(businessId: string) {
    return this.prisma.communityPost.findMany({
      where: { businessId },
      include: {
        report: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createPost(businessId: string, data: any) {
    return this.prisma.communityPost.create({
      data: {
        ...data,
        businessId,
      },
    });
  }

  async updatePost(id: string, businessId: string, data: any) {
    return this.prisma.communityPost.update({
      where: { id, businessId },
      data,
    });
  }

  async deletePost(id: string, businessId: string) {
    return this.prisma.communityPost.delete({
      where: { id, businessId },
    });
  }

  async likePost(id: string) {
    return this.prisma.communityPost.update({
      where: { id },
      data: { likesCount: { increment: 1 } },
    });
  }

  async unlikePost(id: string) {
    const post = await this.prisma.communityPost.findUnique({ where: { id } });
    if (!post || (post.likesCount || 0) <= 0) return post;

    return this.prisma.communityPost.update({
      where: { id },
      data: { likesCount: { decrement: 1 } },
    });
  }

  async sharePost(id: string) {
    return this.prisma.communityPost.update({
      where: { id },
      data: { sharesCount: { increment: 1 } },
    });
  }

  async reportPost(id: string, userId: string) {
    const post = await this.prisma.communityPost.findUnique({ where: { id } });
    if (!post) {
      throw new Error('Post not found');
    }

    let report = await this.prisma.communityPostReport.findUnique({
      where: { postId: id },
    });

    if (!report) {
      report = await this.prisma.communityPostReport.create({
        data: {
          postId: id,
          reportsCount: 1,
          reporterIds: [userId],
        },
      });
    } else {
      if (report.reporterIds.includes(userId)) {
        return report;
      }
      report = await this.prisma.communityPostReport.update({
        where: { postId: id },
        data: {
          reportsCount: { increment: 1 },
          reporterIds: { push: userId },
        },
      });
    }

    return report;
  }
}
