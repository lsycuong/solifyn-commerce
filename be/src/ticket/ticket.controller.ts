import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  UseGuards,
  Request,
  Param,
} from '@nestjs/common';
import { TicketService } from './ticket.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { ReplyTicketDto } from './dto/reply-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';

@UseGuards(JwtAuthGuard)
@Controller('tickets')
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  @Post()
  async createTicket(@Request() req: any, @Body() body: CreateTicketDto) {
    return this.ticketService.createTicket(req.user.id, body);
  }

  @Get()
  async getTickets(@Request() req: any) {
    return this.ticketService.listTickets(req.user.id, req.user.role);
  }

  @Get(':id')
  async getTicketDetails(@Request() req: any, @Param('id') ticketId: string) {
    return this.ticketService.getTicketDetails(req.user.id, req.user.role, ticketId);
  }

  @Post(':id/replies')
  async replyTicket(
    @Request() req: any,
    @Param('id') ticketId: string,
    @Body() body: ReplyTicketDto,
  ) {
    return this.ticketService.replyTicket(req.user.id, req.user.role, ticketId, body);
  }

  @Patch(':id')
  async updateTicket(
    @Request() req: any,
    @Param('id') ticketId: string,
    @Body() body: UpdateTicketDto,
  ) {
    return this.ticketService.updateTicket(req.user.id, req.user.role, ticketId, body);
  }
}
