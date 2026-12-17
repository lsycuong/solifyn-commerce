import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
} from '@nestjs/common';
import { CheckoutLinkService } from './checkout-link.service';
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
import { CreateCheckoutLinkDto } from './dto/create-checkout-link.dto';
import { UpdateCheckoutLinkDto } from './dto/update-checkout-link.dto';
import { CheckoutLinkResponseDto } from './dto/checkout-link-response.dto';
import { CheckoutLinkMessageResponseDto } from './dto/checkout-link-message-response.dto';

@ApiTags('Checkout Links')
@Controller('checkout-links')
export class CheckoutLinkController {
  constructor(private readonly service: CheckoutLinkService) {}

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get()
  @ApiOperation({
    operationId: 'checkout_links:list',
    summary: 'List Checkout Links',
    description:
      'Retrieve all active checkout session links for the active business.',
  })
  @ApiResponse({
    status: 200,
    type: [CheckoutLinkResponseDto],
    description: 'Checkout links retrieved successfully.',
  })
  async findAll(@Request() req: any, @ActiveBusiness() businessId: string) {
    return this.service.findAll(req.user.id, businessId);
  }

  @Get(':id')
  @ApiOperation({
    operationId: 'checkout_links:get',
    summary: 'Retrieve Checkout Link Details',
    description:
      'Get details of a specific checkout link by ID (public access).',
  })
  @ApiParam({ name: 'id', description: 'Checkout Link ID', example: 'chk_123' })
  @ApiResponse({
    status: 200,
    type: CheckoutLinkResponseDto,
    description: 'Checkout link resolved successfully.',
  })
  async findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post()
  @ApiOperation({
    operationId: 'checkout_links:create',
    summary: 'Create Checkout Link',
    description: 'Generate a new checkout session link.',
  })
  @ApiBody({ type: CreateCheckoutLinkDto })
  @ApiResponse({
    status: 201,
    type: CheckoutLinkResponseDto,
    description: 'Checkout link created successfully.',
  })
  async create(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() data: CreateCheckoutLinkDto,
  ) {
    return this.service.create(req.user.id, businessId, data);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Patch(':id')
  @ApiOperation({
    operationId: 'checkout_links:update',
    summary: 'Update Checkout Link',
    description:
      'Update title, custom pricing, redirection URLs, or friendly inputs for a checkout link.',
  })
  @ApiParam({ name: 'id', description: 'Checkout Link ID', example: 'chk_123' })
  @ApiBody({ type: UpdateCheckoutLinkDto })
  @ApiResponse({
    status: 200,
    type: CheckoutLinkMessageResponseDto,
    description: 'Checkout link updated successfully.',
  })
  async update(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: UpdateCheckoutLinkDto,
  ) {
    await this.service.update(id, req.user.id, businessId, body);
    return { message: 'Checkout link updated successfully' };
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Delete(':id')
  @ApiOperation({
    operationId: 'checkout_links:delete',
    summary: 'Delete Checkout Link',
    description: 'Permanently remove a checkout link.',
  })
  @ApiParam({ name: 'id', description: 'Checkout Link ID', example: 'chk_123' })
  @ApiResponse({
    status: 200,
    type: CheckoutLinkMessageResponseDto,
    description: 'Checkout link deleted successfully.',
  })
  async delete(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    await this.service.delete(id, req.user.id, businessId);
    return { message: 'Checkout link deleted successfully' };
  }
}
