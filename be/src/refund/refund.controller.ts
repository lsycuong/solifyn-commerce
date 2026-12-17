import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  Request,
  Header,
  Response,
} from '@nestjs/common';
import { RefundService } from './refund.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
  ApiExcludeEndpoint,
} from '@nestjs/swagger';
import * as express from 'express';
import { RefundResponseDto } from './dto/refund-response.dto';

@ApiTags('Refunds & Chargebacks')
@ApiBearerAuth()
@UseGuards(JwtOrApiKeyGuard, BusinessGuard)
@Controller('refunds')
export class RefundController {
  constructor(private readonly refundService: RefundService) {}

  @Get()
  @ApiOperation({
    operationId: 'refunds:list',
    summary: 'List Refunds',
    description:
      'Retrieve a list of processed refunds and chargeback transactions.',
  })
  @ApiResponse({
    status: 200,
    type: [RefundResponseDto],
    description: 'Refunds list retrieved successfully.',
  })
  async findAll(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query() query: any,
  ) {
    return this.refundService.findAll(req.user.id, businessId, query);
  }

  @Get('report')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename=refund_report.csv')
  @ApiExcludeEndpoint()
  @ApiOperation({
    operationId: 'refunds:report',
    summary: 'Export Refund CSV Report',
    description:
      'Export a raw CSV table list of processed refunds suitable for bookkeeping.',
  })
  @ApiResponse({
    status: 200,
    description: 'CSV table data generated successfully.',
  })
  async generateReport(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query() query: any,
    @Response() res: express.Response,
  ) {
    const csv = await this.refundService.generateReport(
      req.user.id,
      businessId,
      query,
    );
    return res.send(csv);
  }

  @Get(':id')
  @ApiOperation({
    operationId: 'refunds:get',
    summary: 'Retrieve Refund details',
    description:
      'Get parameters of a specific processed refund by database ID.',
  })
  @ApiParam({ name: 'id', description: 'Refund ID', example: 'ref_123' })
  @ApiResponse({
    status: 200,
    type: RefundResponseDto,
    description: 'Refund resolved successfully.',
  })
  async findOne(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.refundService.findOne(req.user.id, businessId, id);
  }

  @Get(':id/receipt')
  @ApiExcludeEndpoint()
  @ApiOperation({
    operationId: 'refunds:receipt',
    summary: 'Print Refund Receipt',
    description:
      'Resolve HTML print template matching a processed refund transaction.',
  })
  @ApiParam({ name: 'id', description: 'Refund ID', example: 'ref_123' })
  @ApiResponse({ status: 200, description: 'HTML receipt solved.' })
  async getReceipt(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Response() res: express.Response,
  ) {
    return this.refundService.getReceipt(req.user.id, businessId, id, res);
  }
}
