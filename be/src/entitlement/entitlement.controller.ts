import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiHeader,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { EntitlementService } from './entitlement.service';
import { CreateEntitlementDto } from './dto/create-entitlement.dto';
import { UpdateEntitlementDto } from './dto/update-entitlement.dto';
import {
  EntitlementDetailResponseDto,
  EntitlementResponseDto,
} from './dto/entitlement-response.dto';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';

@ApiTags('Entitlements')
@ApiBearerAuth()
@ApiHeader({
  name: 'x-business-id',
  description: 'The business ID to scope this request (required if using JWT session auth)',
  required: false,
})
@UseGuards(JwtOrApiKeyGuard, BusinessGuard)
@Controller('entitlements')
export class EntitlementController {
  constructor(private readonly entitlementService: EntitlementService) {}

  @Get()
  @ApiOperation({
    operationId: 'entitlements:list',
    summary: 'List Entitlements',
    description: 'List all independent entitlements for the active business.',
  })
  @ApiResponse({
    status: 200,
    type: [EntitlementDetailResponseDto],
    description: 'Entitlements retrieved successfully.',
  })
  findAll(@ActiveBusiness() businessId: string) {
    return this.entitlementService.findAll(businessId);
  }

  @Get(':id')
  @ApiOperation({
    operationId: 'entitlements:get',
    summary: 'Retrieve Entitlement',
    description: 'Retrieve a specific entitlement definition by ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique entitlement ID.',
    example: 'ent_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  @ApiResponse({
    status: 200,
    type: EntitlementDetailResponseDto,
    description: 'Entitlement retrieved successfully.',
  })
  findOne(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    return this.entitlementService.findOne(id, businessId);
  }

  @Post()
  @ApiOperation({
    operationId: 'entitlements:create',
    summary: 'Create Entitlement',
    description: 'Create a new independent access entitlement.',
  })
  @ApiBody({ type: CreateEntitlementDto })
  @ApiResponse({
    status: 201,
    type: EntitlementDetailResponseDto,
    description: 'Entitlement created successfully.',
  })
  create(
    @ActiveBusiness() businessId: string,
    @Body() dto: CreateEntitlementDto & { productIds?: string[] },
  ) {
    return this.entitlementService.create(businessId, dto);
  }

  @Patch(':id')
  @ApiOperation({
    operationId: 'entitlements:update',
    summary: 'Update Entitlement',
    description: 'Update details of an existing independent entitlement.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique entitlement ID.',
    example: 'ent_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  @ApiBody({ type: UpdateEntitlementDto })
  @ApiResponse({
    status: 200,
    type: EntitlementDetailResponseDto,
    description: 'Entitlement updated successfully.',
  })
  update(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
    @Body() dto: UpdateEntitlementDto & { productIds?: string[] },
  ) {
    return this.entitlementService.update(id, businessId, dto);
  }

  @Delete(':id')
  @ApiOperation({
    operationId: 'entitlements:delete',
    summary: 'Delete Entitlement',
    description: 'Delete an independent entitlement and unlink all mapped products.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique entitlement ID.',
    example: 'ent_8Z1aB2cD3eF4gH5iJ6kL7m',
  })
  @ApiResponse({
    status: 200,
    type: EntitlementDetailResponseDto,
    description: 'Entitlement deleted successfully.',
  })
  remove(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    return this.entitlementService.remove(id, businessId);
  }
}
