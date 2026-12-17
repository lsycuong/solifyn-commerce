import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CommunityService } from './community.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';

@Controller('community')
export class CommunityController {
  constructor(private communityService: CommunityService) {}

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('posts')
  async getPosts(@ActiveBusiness() businessId: string) {
    return this.communityService.getPosts(businessId);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Post('posts')
  async createPost(@ActiveBusiness() businessId: string, @Body() data) {
    return this.communityService.createPost(businessId, data);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Patch('posts/:id')
  async updatePost(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
    @Body() data,
  ) {
    return this.communityService.updatePost(id, businessId, data);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Delete('posts/:id')
  async deletePost(
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    return this.communityService.deletePost(id, businessId);
  }

  @Patch('posts/:id/like')
  async likePost(@Param('id') id: string) {
    return this.communityService.likePost(id);
  }

  @Patch('posts/:id/unlike')
  async unlikePost(@Param('id') id: string) {
    return this.communityService.unlikePost(id);
  }

  @Patch('posts/:id/share')
  async sharePost(@Param('id') id: string) {
    return this.communityService.sharePost(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('posts/:id/report')
  async reportPost(@Param('id') id: string, @Request() req) {
    return this.communityService.reportPost(id, req.user.id);
  }
}
