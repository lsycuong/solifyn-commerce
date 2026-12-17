import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AddonService } from './addon.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateAddonDto } from './dto/create-addon.dto';
import { UpdateAddonDto } from './dto/update-addon.dto';
import { AddonResponseDto } from './dto/addon-response.dto';
import { ProductMessageResponseDto } from '../product/dto/product-message-response.dto';

@ApiTags('Product Add-ons')
@ApiBearerAuth()
@Controller('products')
export class AddonController {
  constructor(private readonly addonService: AddonService) {}

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('all-addons/list')
  @ApiOperation({
    operationId: 'products:list_all_addons',
    summary: 'List All Add-ons',
    description: 'Retrieve all configured add-on configurations for the active business.',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved list of all addons.',
  })
  async findAllAddons(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.addonService.findAllAddons(req.user.id, businessId);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get(':id/addons')
  @ApiOperation({
    operationId: 'products:list_addons',
    summary: 'List Product Add-ons',
    description: 'Retrieve all add-on configurations attached to a product.',
  })
  @ApiParam({
    name: 'id',
    description: 'The parent product ID.',
    example: 'prod_parent_123',
  })
  @ApiResponse({
    status: 200,
    type: [AddonResponseDto],
    description: 'List of product add-on configurations.',
  })
  async findAddons(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.addonService.findAddons(id, req.user.id, businessId);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post(':id/addons')
  @ApiOperation({
    operationId: 'products:create_addon',
    summary: 'Create Product Add-on',
    description: 'Attach a new add-on configuration to a product.',
  })
  @ApiParam({
    name: 'id',
    description: 'The parent product ID.',
    example: 'prod_parent_123',
  })
  @ApiBody({ type: CreateAddonDto })
  @ApiResponse({
    status: 201,
    type: AddonResponseDto,
    description: 'Add-on attached successfully.',
  })
  async createAddon(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: CreateAddonDto,
  ) {
    return this.addonService.createAddon(id, req.user.id, businessId, body);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get(':id/addons/:addonId')
  @ApiOperation({
    operationId: 'products:get_addon',
    summary: 'Retrieve Product Add-on',
    description: 'Retrieve a specific add-on configuration of a product.',
  })
  @ApiParam({
    name: 'id',
    description: 'The parent product ID.',
    example: 'prod_parent_123',
  })
  @ApiParam({
    name: 'addonId',
    description: 'The add-on product ID.',
    example: 'prod_addon_123',
  })
  @ApiResponse({
    status: 200,
    type: AddonResponseDto,
    description: 'Successfully retrieved add-on configuration.',
  })
  async findAddon(
    @Param('id') id: string,
    @Param('addonId') addonId: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.addonService.findAddon(id, addonId, req.user.id, businessId);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Patch(':id/addons/:addonId')
  @ApiOperation({
    operationId: 'products:update_addon',
    summary: 'Update Product Add-on',
    description: 'Update an existing add-on configuration for a product.',
  })
  @ApiParam({
    name: 'id',
    description: 'The parent product ID.',
    example: 'prod_parent_123',
  })
  @ApiParam({
    name: 'addonId',
    description: 'The add-on product ID.',
    example: 'prod_addon_123',
  })
  @ApiBody({ type: UpdateAddonDto })
  @ApiResponse({
    status: 200,
    type: AddonResponseDto,
    description: 'Add-on configuration updated successfully.',
  })
  async updateAddon(
    @Param('id') id: string,
    @Param('addonId') addonId: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: UpdateAddonDto,
  ) {
    return this.addonService.updateAddon(id, addonId, req.user.id, businessId, body);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Delete(':id/addons/:addonId')
  @ApiOperation({
    operationId: 'products:delete_addon',
    summary: 'Delete Product Add-on',
    description: 'Remove an add-on configuration from a product.',
  })
  @ApiParam({
    name: 'id',
    description: 'The parent product ID.',
    example: 'prod_parent_123',
  })
  @ApiParam({
    name: 'addonId',
    description: 'The add-on product ID to remove.',
    example: 'prod_addon_123',
  })
  @ApiResponse({
    status: 200,
    type: ProductMessageResponseDto,
    description: 'Add-on configuration removed successfully.',
  })
  async deleteAddon(
    @Param('id') id: string,
    @Param('addonId') addonId: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    await this.addonService.deleteAddon(id, addonId, req.user.id, businessId);
    return { message: 'Add-on configuration removed successfully' };
  }
}
