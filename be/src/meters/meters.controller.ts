import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiExcludeEndpoint,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { MetersService } from './meters.service';
import {
  CreateMeterDto,
  MeterIngestRequestDto,
  UpdateMeterDto,
} from './dto/meter-request.dto';
import {
  MeterDetailResponseDto,
  MeterEventsResponseDto,
  MeterIngestResponseDto,
  MeterQuantitiesResponseDto,
  MeterResponseDto,
} from './dto/meter-response.dto';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';

@ApiTags('Meters')
@ApiBearerAuth()
@UseGuards(JwtOrApiKeyGuard, BusinessGuard)
@Controller('meters')
export class MetersController {
  constructor(private readonly metersService: MetersService) {}

  @Get()
  @ApiOperation({
    operationId: 'meters:list',
    summary: 'List Meters',
    description:
      'List meters belonging to your active business. You can filter by archived status.',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter by meter status.',
    enum: ['active', 'archived'],
  })
  @ApiResponse({
    status: 200,
    type: [MeterResponseDto],
    description: 'Meters retrieved successfully.',
  })
  findAll(
    @ActiveBusiness() businessId: string,
    @Query('status') status?: string,
  ) {
    return this.metersService.findAll(businessId, status);
  }

  @Get(':id')
  @ApiOperation({
    operationId: 'meters:get',
    summary: 'Retrieve Meter',
    description: 'Retrieve a meter and its most recent usage events.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique meter ID.',
    example: 'mtr_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  @ApiResponse({
    status: 200,
    type: MeterDetailResponseDto,
    description: 'Meter retrieved successfully.',
  })
  findOne(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    return this.metersService.findOne(id, businessId, startDate, endDate);
  }

  @Post()
  @ApiOperation({
    operationId: 'meters:create',
    summary: 'Create Meter',
    description:
      'Create a new usage meter for event-based billing and usage tracking.',
  })
  @ApiBody({ type: CreateMeterDto })
  @ApiResponse({
    status: 201,
    type: MeterResponseDto,
    description: 'Meter created successfully.',
  })
  create(
    @ActiveBusiness() businessId: string,
    @Body() data: CreateMeterDto,
  ) {
    return this.metersService.create(businessId, data);
  }

  @Patch(':id')
  @ApiOperation({
    operationId: 'meters:update',
    summary: 'Update Meter',
    description: 'Update an existing meter definition.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique meter ID.',
    example: 'mtr_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  @ApiBody({ type: UpdateMeterDto })
  @ApiResponse({
    status: 200,
    type: MeterResponseDto,
    description: 'Meter updated successfully.',
  })
  update(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
    @Body() data: UpdateMeterDto,
  ) {
    return this.metersService.update(id, businessId, data);
  }

  @Get(':id/events')
  @ApiOperation({
    operationId: 'meters:getEvents',
    summary: 'List Meter Events',
    description: 'List recent usage events recorded for a meter.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique meter ID.',
    example: 'mtr_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    default: 100,
    description: 'Maximum number of usage events to return.',
  })
  @ApiResponse({
    status: 200,
    type: MeterEventsResponseDto,
    description: 'Meter events retrieved successfully.',
  })
  getEvents(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
    @Query('limit') limit?: string,
  ) {
    return this.metersService.getEvents(id, businessId, limit);
  }

  @Get(':id/quantities')
  @ApiOperation({
    operationId: 'meters:getQuantities',
    summary: 'Get Meter Quantities',
    description:
      'Get aggregated usage quantities for a meter within an optional date range.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique meter ID.',
    example: 'mtr_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  @ApiQuery({
    name: 'start_date',
    required: false,
    type: String,
    description: 'Inclusive start date in ISO 8601 format.',
  })
  @ApiQuery({
    name: 'end_date',
    required: false,
    type: String,
    description: 'Inclusive end date in ISO 8601 format.',
  })
  @ApiResponse({
    status: 200,
    type: MeterQuantitiesResponseDto,
    description: 'Meter quantities retrieved successfully.',
  })
  getQuantities(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    return this.metersService.getQuantities(id, businessId, startDate, endDate);
  }

  @Delete(':id')
  @ApiExcludeEndpoint()
  remove(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    return this.metersService.archive(id, businessId);
  }

  @Patch(':id/unarchive')
  @ApiExcludeEndpoint()
  unarchive(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    return this.metersService.unarchive(id, businessId);
  }

  @Post('ingest')
  @ApiOperation({
    operationId: 'events:ingest',
    summary: 'Ingest Events',
    description: 'Ingest usage events for meters.',
  })
  @ApiBody({ type: MeterIngestRequestDto })
  @ApiResponse({
    status: 201,
    type: MeterIngestResponseDto,
    description: 'Events ingested successfully.',
  })
  ingest(
    @ActiveBusiness() businessId: string,
    @Body() payload: MeterIngestRequestDto,
  ) {
    return this.metersService.ingestEvents(businessId, payload.events);
  }
}
