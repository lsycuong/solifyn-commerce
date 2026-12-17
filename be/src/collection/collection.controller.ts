import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Request,
  Delete,
} from '@nestjs/common';
import { CollectionService } from './collection.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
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
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';
import { CollectionResponseDto, CollectionDetailResponseDto } from './dto/collection-response.dto';
import { AddCollectionProductsDto } from './dto/add-collection-products.dto';
import { UpdateCollectionProductDto } from './dto/update-collection-product.dto';
import {
  CollectionMessageResponseDto,
  CollectionUpdatedResponseDto,
  CollectionArchivedResponseDto,
  CollectionUnarchivedResponseDto,
  CollectionProductUpdatedResponseDto,
  CollectionProductDeletedResponseDto,
} from './dto/collection-message-response.dto';

@ApiTags('Collections')
@Controller('collections')
export class CollectionController {
  constructor(private readonly collectionService: CollectionService) { }

  @Get('public/:subdomain')
  @ApiOperation({
    operationId: 'collections:list_public',
    summary: 'List Public Collections',
    description:
      'Fetch all active, unarchived collections for a public storefront subdomain.',
  })
  @ApiParam({
    name: 'subdomain',
    description: 'Store subdomain (e.g. store1)',
    example: 'store1',
  })
  @ApiResponse({
    status: 200,
    type: [CollectionResponseDto],
    description: 'Public collections resolved successfully.',
  })
  findPublicAll(@Param('subdomain') subdomain: string) {
    return this.collectionService.findPublicCollections(subdomain);
  }

  @Get('public/:subdomain/:id')
  @ApiOperation({
    operationId: 'collections:get_public',
    summary: 'Retrieve Public Collection Details',
    description:
      'Resolve full details of a specific active collection on a public storefront subdomain.',
  })
  @ApiParam({
    name: 'subdomain',
    description: 'Store subdomain (e.g. store1)',
    example: 'store1',
  })
  @ApiParam({
    name: 'id',
    description: 'Collection database ID',
    example: 'col_123',
  })
  @ApiResponse({
    status: 200,
    type: CollectionDetailResponseDto,
    description: 'Public collection solved.',
  })
  findPublic(@Param('subdomain') subdomain: string, @Param('id') id: string) {
    return this.collectionService.findPublicCollection(subdomain, id);
  }

  @Get('details/:id')
  @ApiOperation({
    operationId: 'collections:get_details',
    summary: 'Resolve Collection Full Metadata',
    description:
      'Lookup any collection by ID to retrieve nested products and merchant context.',
  })
  @ApiParam({ name: 'id', description: 'Collection ID', example: 'col_123' })
  @ApiResponse({
    status: 200,
    type: CollectionDetailResponseDto,
    description: 'Collection details solved.',
  })
  findDetails(@Param('id') id: string) {
    return this.collectionService.findAnyById(id);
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
    operationId: 'collections:create',
    summary: 'Create Collection',
    description: 'Generate a new product collection for checkout packaging.',
  })
  @ApiBody({ type: CreateCollectionDto })
  @ApiResponse({
    status: 201,
    type: CollectionResponseDto,
    description: 'Collection created successfully.',
  })
  create(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() data: CreateCollectionDto,
  ) {
    return this.collectionService.create(req.user.id, businessId, data);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get()
  @ApiOperation({
    operationId: 'collections:list',
    summary: 'List Collections',
    description:
      'Get all active product collections linked to the current active business.',
  })
  @ApiResponse({
    status: 200,
    type: [CollectionResponseDto],
    description: 'Collections retrieved successfully.',
  })
  findAll(@Request() req: any, @ActiveBusiness() businessId: string) {
    return this.collectionService.findAll(req.user.id, businessId);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('archived')
  @ApiOperation({
    operationId: 'collections:list_archived',
    summary: 'List Archived Collections',
    description: 'Get all archived/deactivated product collections.',
  })
  @ApiResponse({
    status: 200,
    type: [CollectionResponseDto],
    description: 'Archived collections list retrieved.',
  })
  findArchived(@Request() req: any, @ActiveBusiness() businessId: string) {
    return this.collectionService.findArchived(req.user.id, businessId);
  }

  @Get(':id')
  @ApiOperation({
    operationId: 'collections:get',
    summary: 'Retrieve Collection',
    description: 'Get properties of a product collection by ID.',
  })
  @ApiParam({ name: 'id', description: 'Collection ID', example: 'col_123' })
  @ApiResponse({
    status: 200,
    type: CollectionDetailResponseDto,
    description: 'Collection details retrieved successfully.',
  })
  findOne(@Param('id') id: string) {
    return this.collectionService.findOne(id);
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
    operationId: 'collections:update',
    summary: 'Update Collection',
    description:
      'Update products, friendly name, status, or description of a collection.',
  })
  @ApiParam({ name: 'id', description: 'Collection ID', example: 'col_123' })
  @ApiBody({ type: UpdateCollectionDto })
  @ApiResponse({
    status: 200,
    type: CollectionUpdatedResponseDto,
    description: 'Collection updated successfully.',
  })
  update(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
    @Body() data: UpdateCollectionDto,
  ) {
    return this.collectionService.update(id, req.user.id, businessId, data, req.isApiKey);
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
    operationId: 'collections:archive',
    summary: 'Archive Collection',
    description: 'Deactivate and move a collection to archives.',
  })
  @ApiParam({ name: 'id', description: 'Collection ID', example: 'col_123' })
  @ApiResponse({
    status: 200,
    type: CollectionArchivedResponseDto,
    description: 'Collection archived successfully.',
  })
  archive(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    return this.collectionService.remove(id, req.user.id, businessId);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post(':id/unarchive')
  @ApiOperation({
    operationId: 'collections:unarchive',
    summary: 'Unarchive Collection',
    description: 'Restore an archived collection back to active status.',
  })
  @ApiParam({ name: 'id', description: 'Collection ID', example: 'col_123' })
  @ApiResponse({
    status: 201,
    type: CollectionUnarchivedResponseDto,
    description: 'Collection unarchived successfully.',
  })
  unarchive(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    return this.collectionService.unarchive(id, req.user.id, businessId);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtAuthGuard, BusinessGuard)
  @Post(':id/duplicate')
  @ApiOperation({
    operationId: 'collections:duplicate',
    summary: 'Duplicate Collection',
    description: 'Clone a collection structure under a friendly copy name.',
  })
  @ApiParam({ name: 'id', description: 'Collection ID', example: 'col_123' })
  @ApiResponse({
    status: 201,
    type: CollectionResponseDto,
    description: 'Collection cloned successfully.',
  })
  duplicate(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
  ) {
    return this.collectionService.duplicate(id, req.user.id, businessId);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post(':id/products')
  @ApiOperation({
    operationId: 'collections:add_products',
    summary: 'Add Products to Collection',
    description: 'Add one or more products to a collection. If a product already exists, its quantity is updated.',
  })
  @ApiParam({ name: 'id', description: 'Collection ID', example: 'col_123' })
  @ApiBody({ type: AddCollectionProductsDto })
  @ApiResponse({
    status: 200,
    type: CollectionResponseDto,
    description: 'Products added/updated successfully.',
  })
  addProducts(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
    @Body() data: AddCollectionProductsDto,
  ) {
    return this.collectionService.addProducts(id, req.user.id, businessId, data);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Patch(':id/products/:productId')
  @ApiOperation({
    operationId: 'collections:update_product',
    summary: 'Update Collection Product',
    description: 'Update quantity of a specific product inside a collection.',
  })
  @ApiParam({ name: 'id', description: 'Collection ID', example: 'col_123' })
  @ApiParam({ name: 'productId', description: 'Product ID', example: 'prod_123' })
  @ApiBody({ type: UpdateCollectionProductDto })
  @ApiResponse({
    status: 200,
    type: CollectionProductUpdatedResponseDto,
    description: 'Collection product quantity updated.',
  })
  updateProduct(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
    @Param('productId') productId: string,
    @Body() data: UpdateCollectionProductDto,
  ) {
    return this.collectionService.updateProduct(id, req.user.id, businessId, productId, data);
  }

  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-business-id',
    description: 'Active business context ID',
    required: true,
  })
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Delete(':id/products/:productId')
  @ApiOperation({
    operationId: 'collections:delete_product',
    summary: 'Remove Product from Collection',
    description: 'Remove a product from a collection.',
  })
  @ApiParam({ name: 'id', description: 'Collection ID', example: 'col_123' })
  @ApiParam({ name: 'productId', description: 'Product ID', example: 'prod_123' })
  @ApiResponse({
    status: 200,
    type: CollectionProductDeletedResponseDto,
    description: 'Product removed from collection successfully.',
  })
  deleteProduct(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('id') id: string,
    @Param('productId') productId: string,
  ) {
    return this.collectionService.deleteProduct(id, req.user.id, businessId, productId);
  }
}
