import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  Param,
  UnauthorizedException,
  Headers,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  // Customer: Send a message to a store owner/business
  @Post('customer/message')
  async sendCustomerMessage(
    @Request() req: any,
    @Body('businessId') businessId: string,
    @Body('content') content: string,
  ) {
    return this.chatService.createCustomerMessage(req.user.id, businessId, content);
  }

  // Customer: Get message history with a business
  @Get('customer/messages/:businessId')
  async getCustomerMessages(
    @Request() req: any,
    @Param('businessId') businessId: string,
  ) {
    return this.chatService.getMessages(businessId, req.user.id);
  }

  // Merchant: Get all active chat sessions (conversations) for active business
  @Get('merchant/sessions')
  async getMerchantSessions(
    @Request() req: any,
    @Headers('x-business-id') businessId: string,
  ) {
    if (!businessId) {
      throw new UnauthorizedException('x-business-id header required');
    }
    return this.chatService.getChatSessions(req.user.id, businessId);
  }

  // Merchant: Get message history with a specific customer
  @Get('merchant/messages/:customerId')
  async getMerchantMessages(
    @Request() req: any,
    @Headers('x-business-id') businessId: string,
    @Param('customerId') customerId: string,
  ) {
    if (!businessId) {
      throw new UnauthorizedException('x-business-id header required');
    }
    return this.chatService.getMessages(businessId, customerId);
  }

  // Merchant: Reply to a customer
  @Post('merchant/message')
  async sendMerchantMessage(
    @Request() req: any,
    @Headers('x-business-id') businessId: string,
    @Body('customerId') customerId: string,
    @Body('content') content: string,
  ) {
    if (!businessId) {
      throw new UnauthorizedException('x-business-id header required');
    }
    return this.chatService.createMerchantMessage(req.user.id, businessId, customerId, content);
  }
}
