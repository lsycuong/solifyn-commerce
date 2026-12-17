import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request as Req,
  Patch,
} from '@nestjs/common';
import { LicenseService } from './license.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateLicenseDto } from './dto/create-license.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { UpdateInstanceDto } from './dto/update-instance.dto';
import { LicenseResponseDto } from './dto/license-response.dto';
import { InstanceResponseDto } from './dto/instance-response.dto';

@ApiBearerAuth()
@UseGuards(JwtOrApiKeyGuard, BusinessGuard)
@Controller('licenses')
export class LicenseController {
  constructor(private readonly licenseService: LicenseService) {}

  @ApiTags('License Keys')
  @Post()
  @ApiOperation({
    operationId: 'licenses:create',
    summary: 'Create License Key',
    description: 'Manually issue a new license key for a specific product.',
  })
  @ApiBody({ type: CreateLicenseDto })
  @ApiResponse({
    status: 201,
    type: LicenseResponseDto,
    description: 'License key created successfully.',
  })
  async create(@Req() req: any, @Body() body: CreateLicenseDto) {
    const payload = {
      ...body,
      manualKey: body.key || (body as any).manualKey,
    };
    return this.licenseService.createLicense(payload);
  }

  @ApiTags('License Keys')
  @Get()
  @ApiOperation({
    operationId: 'licenses:list',
    summary: 'List License Keys',
    description:
      'List all administrative license keys belonging to products under your active business.',
  })
  @ApiResponse({
    status: 200,
    type: [LicenseResponseDto],
    description: 'Successfully retrieved licenses list.',
  })
  async findAll(@Req() req: any, @ActiveBusiness() businessId: string) {
    return this.licenseService.findAllByMerchant(req.user.id, businessId);
  }

  @ApiTags('License Keys')
  @Get(':id')
  @ApiOperation({
    operationId: 'licenses:get',
    summary: 'Get License Key',
    description:
      'Retrieve complete administrative details of a specific license key.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique license key ID.',
    example: 'lic_123',
  })
  @ApiResponse({
    status: 200,
    type: LicenseResponseDto,
    description: 'Successfully retrieved license details.',
  })
  async findOne(
    @Param('id') id: string,
    @Req() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.licenseService.findOne(id, req.user.id, businessId);
  }

  @ApiTags('License Keys')
  @Patch(':id')
  @ApiOperation({
    operationId: 'licenses:update',
    summary: 'Update License Key',
    description: 'Update limits or status of an existing license key.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique license key ID.',
    example: 'lic_123',
  })
  @ApiBody({ type: UpdateLicenseDto })
  @ApiResponse({
    status: 200,
    type: LicenseResponseDto,
    description: 'Successfully updated license.',
  })
  async updateLicense(
    @Param('id') id: string,
    @Req() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: UpdateLicenseDto,
  ) {
    return this.licenseService.updateLicense(id, req.user.id, businessId, body);
  }

  @ApiTags('License Keys')
  @Get(':id/instances')
  @ApiOperation({
    operationId: 'licenses:getInstances',
    summary: 'Get License Key Instances',
    description:
      'Retrieve all active devices/instances for a specific administrative license key.',
  })
  @ApiParam({
    name: 'id',
    description:
      'The unique administrative identifier (UUID) of the parent license key.',
    example: 'lic_123',
  })
  @ApiResponse({
    status: 200,
    type: [InstanceResponseDto],
    description: 'Successfully retrieved instances.',
  })
  async getInstances(
    @Param('id') id: string,
    @Req() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.licenseService.getLicenseInstances(id, businessId);
  }

  @ApiTags('License Keys')
  @Get(':id/instances/:instanceId')
  @ApiOperation({
    operationId: 'licenses:getInstance',
    summary: 'Get License Key Instance',
    description:
      'Retrieve administrative details of a specific software license instance.',
  })
  @ApiParam({
    name: 'id',
    description:
      'The unique administrative identifier (UUID) of the parent license key.',
    example: 'lic_123',
  })
  @ApiParam({
    name: 'instanceId',
    description:
      'The client-generated instance ID (hardware hash) or the internal database UUID of the instance.',
    example: 'inc_123',
  })
  @ApiResponse({
    status: 200,
    type: InstanceResponseDto,
    description: 'Successfully retrieved instance.',
  })
  async getInstance(
    @Param('id') id: string,
    @Param('instanceId') instanceId: string,
    @Req() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.licenseService.getLicenseInstance(instanceId, businessId);
  }

  @ApiTags('License Keys')
  @Patch(':id/instances/:instanceId')
  @ApiOperation({
    operationId: 'licenses:updateInstance',
    summary: 'Update License Key Instance',
    description:
      'Update administrative details (like friendly display name or custom IP) of an active license device instance.',
  })
  @ApiParam({
    name: 'id',
    description:
      'The unique administrative identifier (UUID) of the parent license key.',
    example: 'lic_123',
  })
  @ApiParam({
    name: 'instanceId',
    description:
      'The client-generated instance ID (hardware hash) or the internal database UUID of the instance.',
    example: 'inc_123',
  })
  @ApiBody({ type: UpdateInstanceDto })
  @ApiResponse({
    status: 200,
    type: InstanceResponseDto,
    description: 'Successfully updated instance.',
  })
  async updateInstance(
    @Param('instanceId') instanceId: string,
    @Req() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: UpdateInstanceDto,
  ) {
    return this.licenseService.updateLicenseInstance(
      instanceId,
      businessId,
      body,
    );
  }

  @ApiTags('License Keys')
  @Post(':id/toggle')
  @ApiOperation({
    operationId: 'licenses:toggle',
    summary: 'Toggle License Status',
    description:
      'Toggle the status of a specific license key between ACTIVE and DISABLED.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique license key ID.',
    example: 'lic_123',
  })
  @ApiResponse({
    status: 200,
    type: LicenseResponseDto,
    description: 'Status toggled successfully.',
  })
  async toggle(
    @Param('id') id: string,
    @Req() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.licenseService.toggleStatus(id, businessId);
  }

  @ApiTags('License Keys')
  @Delete('instances/:instanceId')
  @ApiOperation({
    operationId: 'licenses:deleteInstance',
    summary: 'Force Delete Instance',
    description:
      'Administrative endpoint to force-delete an instance globally by its database ID.',
  })
  @ApiParam({
    name: 'instanceId',
    description: 'The unique hardware activation instance ID.',
    example: 'inc_123',
  })
  @ApiResponse({
    status: 200,
    type: InstanceResponseDto,
    description: 'Instance deactivated/deleted successfully.',
  })
  async deleteInstance(@Param('instanceId') instanceId: string) {
    return this.licenseService.deactivateInstance(instanceId);
  }
}
