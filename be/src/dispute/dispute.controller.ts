import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  Request,
  NotFoundException,
  Body,
  Patch,
  Post,
  Header,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { DisputeService } from './dispute.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { UpdateDisputeEvidenceDto } from './dto/update-dispute-evidence.dto';
import {
  DisputeResponseDto,
  DisputeListResponseDto,
  DisputeFileUploadResponseDto,
} from './dto/dispute-response.dto';

@ApiTags('Disputes')
@ApiBearerAuth()
@ApiHeader({
  name: 'x-business-id',
  description: 'Active business context ID',
  required: true,
})
@Controller('transactions/disputes')
export class DisputeController {
  constructor(private readonly disputeService: DisputeService) {}

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get('report')
  @Header('Content-Type', 'text/csv')
  @ApiOperation({
    operationId: 'disputes:generate_report',
    summary: 'Generate Dispute CSV Report',
    description: 'Generates a downloadable CSV report of disputes matching the filters.',
  })
  @ApiQuery({
    name: 'createdAtGte',
    required: false,
    description: 'Filter disputes created after this ISO date-time string',
    type: String,
  })
  @ApiQuery({
    name: 'createdAtLte',
    required: false,
    description: 'Filter disputes created before this ISO date-time string',
    type: String,
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter disputes by status',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'CSV report file contents generated successfully.',
  })
  async getReport(
    @ActiveBusiness() businessId: string,
    @Query('createdAtGte') startDate?: string,
    @Query('createdAtLte') endDate?: string,
    @Query('status') status?: string,
  ) {
    return this.disputeService.generateReport(
      businessId,
      startDate,
      endDate,
      status,
    );
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get()
  @ApiOperation({
    operationId: 'disputes:list',
    summary: 'List Disputes',
    description: 'Retrieve disputes associated with the active business.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number for pagination',
    type: String,
    example: '1',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Page size limit for pagination',
    type: String,
    example: '10',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter disputes by status',
    type: String,
  })
  @ApiQuery({
    name: 'type',
    required: false,
    description: 'Filter by type: dispute or alert',
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: DisputeListResponseDto,
    description: 'Dispute list retrieved successfully.',
  })
  async getDisputes(
    @ActiveBusiness() businessId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 10;

    return this.disputeService.findAll(
      businessId,
      pageNumber,
      limitNumber,
      status,
      type,
    );
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Get(':id')
  @ApiOperation({
    operationId: 'disputes:get',
    summary: 'Retrieve Dispute',
    description: 'Retrieve details of a specific dispute by ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'The dispute ID',
    example: 'dsp_123',
  })
  @ApiResponse({
    status: 200,
    type: DisputeResponseDto,
    description: 'Dispute details retrieved successfully.',
  })
  async getDisputeById(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    const dispute = await this.disputeService.findOne(
      businessId,
      id,
    );
    if (!dispute) throw new NotFoundException(`Dispute ${id} not found`);
    return dispute;
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Patch(':id/evidence')
  @ApiOperation({
    operationId: 'disputes:update_evidence',
    summary: 'Update Dispute Evidence',
    description: 'Upload and update evidence attachments for a dispute.',
  })
  @ApiParam({
    name: 'id',
    description: 'The dispute ID',
    example: 'dsp_123',
  })
  @ApiBody({ type: UpdateDisputeEvidenceDto })
  @ApiResponse({
    status: 200,
    type: DisputeResponseDto,
    description: 'Dispute evidence successfully updated.',
  })
  async updateEvidence(
    @Param('id') id: string,
    @Body() evidence: UpdateDisputeEvidenceDto,
    @ActiveBusiness() businessId: string,
  ) {
    return this.disputeService.updateEvidence(
      businessId,
      id,
      evidence,
    );
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Post(':id/submit')
  @ApiOperation({
    operationId: 'disputes:submit_evidence',
    summary: 'Submit Dispute Evidence',
    description: 'Finalize and submit the uploaded evidence for review.',
  })
  @ApiParam({
    name: 'id',
    description: 'The dispute ID',
    example: 'dsp_123',
  })
  @ApiResponse({
    status: 200,
    type: DisputeResponseDto,
    description: 'Dispute evidence successfully submitted.',
  })
  async submitEvidence(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    return this.disputeService.submitEvidence(businessId, id);
  }

  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB for dispute evidence
    fileFilter: (req, file, cb) => {
      const allowedMimeTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'application/pdf',
        'video/mp4', 'video/webm', 'video/quicktime',
      ];
      if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new BadRequestException(
          `File type '${file.mimetype}' is not allowed for dispute evidence.`
        ), false);
      }
    },
  }))
  @ApiOperation({
    operationId: 'disputes:upload_evidence_file',
    summary: 'Upload Evidence File',
    description: 'Upload a support file (image, PDF, video) to use as dispute evidence.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'The evidence file to upload (Max 25MB: JPEG, PNG, GIF, WEBP, PDF, MP4, WEBM, QuickTime)',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    type: DisputeFileUploadResponseDto,
    description: 'File upload details successfully created.',
  })
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @ActiveBusiness() businessId: string,
  ) {
    return this.disputeService.uploadFile(businessId, file);
  }
}
