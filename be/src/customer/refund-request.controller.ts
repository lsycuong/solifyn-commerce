import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { RefundRequestService } from './refund-request.service';
import { R2Service } from '../utils/r2.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';

const ALLOWED_MIME_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
  'application/pdf',
  'video/mp4', 'video/webm',
];

const evidenceFileInterceptor = FileInterceptor('file', {
  storage: memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max for evidence
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new BadRequestException(`File type '${file.mimetype}' is not allowed.`), false);
    }
  },
});

@ApiTags('Refund Requests')
@Controller()
export class RefundRequestController {
  constructor(
    private readonly refundRequestService: RefundRequestService,
    private readonly r2Service: R2Service,
  ) {}

  // ────────────────────────────────────────────────────────────────────────────
  // Customer portal – token-authenticated routes
  // ────────────────────────────────────────────────────────────────────────────

  @Post('customers/customer-portal/upload-evidence')
  @ApiOperation({
    summary: 'Upload Evidence File (Customer Self-Service – token auth)',
    operationId: 'customers:upload_evidence',
  })
  @UseInterceptors(evidenceFileInterceptor)
  async portalUploadEvidence(
    @UploadedFile() file: Express.Multer.File,
    @Body('token') token: string,
  ) {
    if (!file) throw new BadRequestException('No file uploaded');
    if (!token) throw new BadRequestException('Token is required');

    // Validate the token by checking the shared portal record
    await this.refundRequestService.validatePortalToken(token);

    try {
      const url = await this.r2Service.uploadFile(file, `portal-${token.slice(0, 8)}`);
      return { url };
    } catch (error) {
      console.error('Portal evidence upload failed:', error);
      throw new BadRequestException('Upload failed: ' + error.message);
    }
  }

  @Post('customers/customer-portal/refund-requests')
  @ApiOperation({
    summary: 'Submit Refund Request (Customer Self-Service)',
    operationId: 'customers:submit_refund_request',
  })
  async portalSubmitRequest(
    @Body() body: { token: string; paymentId: string; reason: string; description: string; evidenceUrls?: string[] },
  ) {
    return this.refundRequestService.createPortalRequest(
      body.token,
      body.paymentId,
      body.reason,
      body.description,
      body.evidenceUrls,
    );
  }

  @Post('customers/customer-portal/refund-requests/:id/messages')
  @ApiOperation({
    summary: 'Send Refund Request Message (Customer Portal)',
    operationId: 'customers:add_refund_request_message',
  })
  async portalAddMessage(
    @Param('id') id: string,
    @Body() body: { token: string; message: string; evidenceUrls?: string[] },
  ) {
    return this.refundRequestService.addPortalMessage(
      body.token,
      id,
      body.message,
      body.evidenceUrls,
    );
  }

  @Post('customers/customer-portal/refund-requests/:id/cancel')
  @ApiOperation({
    summary: 'Cancel/Withdraw Refund Request (Customer Portal)',
    operationId: 'customers:cancel_refund_request',
  })
  async portalCancelRequest(
    @Param('id') id: string,
    @Body() body: { token: string },
  ) {
    return this.refundRequestService.cancelPortalRequest(body.token, id);
  }

  @Post('customers/customer-portal/refund-requests/:id/get-messages')
  @ApiOperation({
    summary: 'List Messages for Refund Request (Customer Portal)',
    operationId: 'customers:list_refund_request_messages',
  })
  async portalGetMessages(
    @Param('id') id: string,
    @Body() body: { token: string },
  ) {
    return this.refundRequestService.getPortalMessages(body.token, id);
  }

  // ────────────────────────────────────────────────────────────────────────────
  // Merchant – JWT-authenticated routes
  // ────────────────────────────────────────────────────────────────────────────

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-business-id', description: 'Active business context ID', required: true })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post('refund-requests/upload-evidence')
  @ApiOperation({
    summary: 'Upload Dispute Evidence File (Merchant)',
    operationId: 'refund_requests:upload_evidence',
  })
  @UseInterceptors(evidenceFileInterceptor)
  async merchantUploadEvidence(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    if (!file) throw new BadRequestException('No file uploaded');
    try {
      const url = await this.r2Service.uploadFile(file, `merchant-${req.user.id}`);
      return { url };
    } catch (error) {
      console.error('Merchant evidence upload failed:', error);
      throw new BadRequestException('Upload failed: ' + error.message);
    }
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-business-id', description: 'Active business context ID', required: true })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('refund-requests')
  @ApiOperation({
    summary: 'List Refund Requests (Merchant)',
    operationId: 'refund_requests:list',
  })
  async findAll(@ActiveBusiness() businessId: string) {
    return this.refundRequestService.findAllForBusiness(businessId);
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-business-id', description: 'Active business context ID', required: true })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Patch('refund-requests/:id/status')
  @ApiOperation({
    summary: 'Update Refund Request Status (Merchant)',
    operationId: 'refund_requests:update_status',
  })
  async updateStatus(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
    @Body() body: { status: 'PENDING' | 'MORE_INFO_NEEDED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'CLOSED' },
  ) {
    return this.refundRequestService.updateStatus(businessId, id, body.status);
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-business-id', description: 'Active business context ID', required: true })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('refund-requests/:id/messages')
  @ApiOperation({
    summary: 'List Messages for Refund Request (Merchant)',
    operationId: 'refund_requests:list_messages',
  })
  async getMessages(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    return this.refundRequestService.getMerchantMessages(businessId, id);
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-business-id', description: 'Active business context ID', required: true })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post('refund-requests/:id/messages')
  @ApiOperation({
    summary: 'Send Refund Request Message (Merchant)',
    operationId: 'refund_requests:send_message',
  })
  async addMessage(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
    @Body() body: { message: string; evidenceUrls?: string[] },
  ) {
    return this.refundRequestService.addMerchantMessage(
      businessId,
      id,
      body.message,
      body.evidenceUrls,
    );
  }
}
