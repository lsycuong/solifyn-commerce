import {
  Controller,
  Get,
  Query,
  UseGuards,
  Request,
  Header,
  Response,
} from '@nestjs/common';
import { BalanceService } from './balance.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import * as express from 'express';

@Controller('balances')
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get()
  async findAll(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query() query: any,
  ) {
    return this.balanceService.findAll(businessId, query);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('summary')
  async getSummary(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query() query: any,
  ) {
    return this.balanceService.getSummary(businessId, query);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('report')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename=balance_report.csv')
  async generateReport(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query() query: any,
    @Response() res: express.Response,
  ) {
    const csv = await this.balanceService.generateReport(businessId, query);
    return res.send(csv);
  }
}
