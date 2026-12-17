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
  Query,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiExcludeEndpoint,
} from '@nestjs/swagger';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { ProductListResponseDto } from './dto/product-list-response.dto';
import { ProductMessageResponseDto } from './dto/product-message-response.dto';

@ApiTags('Products')
@ApiBearerAuth()
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get('public/:subdomain')
  @ApiExcludeEndpoint()
  @ApiOperation({
    summary: 'Get public products by subdomain',
    description:
      'Retrieve active public products for a specific shop subdomain.',
  })
  @ApiParam({
    name: 'subdomain',
    description: 'Shop subdomain name',
    example: 'store1',
  })
  @ApiResponse({
    status: 200,
    type: [ProductResponseDto],
    description: 'Products retrieved successfully.',
  })
  async getPublicProducts(@Param('subdomain') subdomain: string) {
    return this.productService.findBySubdomain(subdomain);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post()
  @ApiOperation({
    operationId: 'products:create',
    summary: 'Create Product',
    description: 'Create a new product within your active business.',
  })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({
    status: 201,
    type: ProductResponseDto,
    description: 'Product created successfully.',
  })
  async create(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: CreateProductDto,
  ) {
    return this.productService.create(req.user.id, businessId, body);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get()
  @ApiOperation({
    operationId: 'products:list',
    summary: 'List Products',
    description:
      'List and query products belonging to your active business with support for fuzzy search, filters, pagination, and sorting.',
  })
  @ApiQuery({
    name: 'id',
    description: 'Filter by product ID.',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'query',
    description: 'Filter by product name (fuzzy, case-insensitive).',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'is_archived',
    description: 'Filter by archived status.',
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: 'is_recurring',
    description:
      'Filter on recurring products (subscriptions). If true, only subscription tiers are returned. If false, only one-time purchase products are returned.',
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: 'page',
    description: 'Page number, defaults to 1.',
    required: false,
    type: Number,
    default: 1,
  })
  @ApiQuery({
    name: 'limit',
    description: 'Size of a page, defaults to 10. Maximum is 100.',
    required: false,
    type: Number,
    default: 10,
  })
  @ApiQuery({
    name: 'sorting',
    description:
      'Sorting criterion. Add a minus sign - before the criteria name to sort by descending order.',
    required: false,
    enum: [
      'created_at',
      '-created_at',
      'name',
      '-name',
      'price_amount',
      '-price_amount',
    ],
  })
  @ApiQuery({
    name: 'pricingType',
    description: 'Filter by pricing type.',
    required: false,
    type: String,
  })
  @ApiResponse({
    status: 200,
    type: ProductListResponseDto,
    description: 'Successfully retrieved products list.',
  })
  async findAll(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Query('pricingType') pricingType?: string,
  ) {
    const isApiKey = req.headers['authorization']?.includes('fyn_');

    if (isApiKey) {
      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const limit = req.query.limit
        ? Math.min(parseInt(req.query.limit as string), 100)
        : 10;

      const filters = {
        id: req.query.id,
        query: req.query.query,
        isArchived:
          req.query.is_archived === 'true'
            ? true
            : req.query.is_archived === 'false'
              ? false
              : undefined,
        pricingType:
          req.query.is_recurring === 'true'
            ? { in: ['renewal', 'usage_based'] }
            : req.query.is_recurring === 'false'
              ? 'one_time'
              : pricingType || undefined,
        page,
        limit,
        sorting: req.query.sorting as string,
      };

      return this.productService.findAllPaged(businessId, filters);
    }

    return this.productService.findAll(businessId, pricingType);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('archived')
  @ApiExcludeEndpoint()
  @ApiOperation({
    summary: 'List Archived Products',
    description: 'Retrieve archived products for the active business.',
  })
  @ApiResponse({
    status: 200,
    type: [ProductResponseDto],
    description: 'Archived products retrieved successfully.',
  })
  async findArchived(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.productService.findArchived(businessId);
  }

  @Get('details/:id')
  @ApiExcludeEndpoint()
  @ApiOperation({
    summary: 'Get Public Product Details',
    description: 'Retrieve public details of a product by ID.',
  })
  @ApiParam({ name: 'id', description: 'Product ID', example: 'prod_123' })
  @ApiResponse({
    status: 200,
    type: ProductResponseDto,
    description: 'Product details retrieved successfully.',
  })
  async getProductDetails(@Param('id') id: string) {
    return this.productService.findPublicOne(id);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get(':id')
  @ApiOperation({
    operationId: 'products:get',
    summary: 'Retrieve Product',
    description: 'Retrieve details of a specific product using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique product ID.',
    example: 'prod_123',
  })
  @ApiResponse({
    status: 200,
    type: ProductResponseDto,
    description: 'Successfully retrieved product details.',
  })
  async findOne(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.productService.findOne(id, businessId);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Patch(':id')
  @ApiOperation({
    operationId: 'products:update',
    summary: 'Update Product',
    description: 'Update details of an existing product.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique product ID.',
    example: 'prod_123',
  })
  @ApiResponse({
    status: 200,
    type: ProductMessageResponseDto,
    description: 'Product updated successfully.',
  })
  async update(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: UpdateProductDto,
  ) {
    await this.productService.update(id, req.user.id, businessId, body);
    return { message: 'Product updated successfully' };
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Delete(':id')
  @ApiOperation({
    operationId: 'products:archive',
    summary: 'Archive Product',
    description:
      'Archive a specific product to hide it from checkout pages and search results. Products are soft-deleted (archived) and can be restored using the unarchive endpoint.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique product ID to archive.',
    example: 'prod_123',
  })
  @ApiResponse({
    status: 200,
    type: ProductMessageResponseDto,
    description: 'Product archived successfully.',
  })
  async archive(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.productService.remove(id, req.user.id, businessId);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post(':id/unarchive')
  @ApiOperation({
    operationId: 'products:unarchive',
    summary: 'Unarchive Product',
    description:
      'Restore an archived product back to active status, making it visible again.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique product ID to unarchive.',
    example: 'prod_123',
  })
  @ApiResponse({
    status: 200,
    type: ProductMessageResponseDto,
    description: 'Product restored successfully.',
  })
  async unarchive(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.productService.unarchive(id, req.user.id, businessId);
  }

  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post(':id/duplicate')
  @ApiExcludeEndpoint()
  @ApiOperation({
    summary: 'Duplicate Product',
    description: 'Clone an existing product.',
  })
  @ApiParam({ name: 'id', description: 'Product ID', example: 'prod_123' })
  @ApiResponse({
    status: 201,
    type: ProductResponseDto,
    description: 'Product duplicated successfully.',
  })
  async duplicate(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.productService.duplicate(id, req.user.id, businessId);
  }
}
