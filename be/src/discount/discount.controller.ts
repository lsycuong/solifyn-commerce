import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { DiscountService } from './discount.service';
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
  ApiQuery,
} from '@nestjs/swagger';
import { CreateDiscountDto } from './dto/create-discount.dto';
import { UpdateDiscountDto } from './dto/update-discount.dto';
import { DiscountResponseDto } from './dto/discount-response.dto';

@ApiTags('Discounts')
@Controller('discounts')
export class DiscountController {
  constructor(private readonly discountService: DiscountService) { }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get()
  @ApiOperation({
    operationId: 'discounts:list',
    summary: 'List Discounts',
    description:
      'List and query discounts belonging to your active business with support for fuzzy search by code, pagination, and sorting.',
  })
  @ApiQuery({
    name: 'id',
    description: 'Filter by discount ID.',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'query',
    description: 'Filter by discount code (fuzzy, case-insensitive).',
    required: false,
    type: String,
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
    enum: ['created_at', '-created_at'],
  })
  @ApiResponse({
    status: 200,
    type: [DiscountResponseDto],
    description: 'Successfully retrieved discounts list.',
  })
  async findAll(@Request() req: any, @ActiveBusiness() businessId: string) {
    const isApiKey =
      req.headers['authorization']?.includes('fyn_') ||
      req.headers['x-api-key'] ||
      req.query?.api_key;

    if (isApiKey) {
      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const limit = req.query.limit
        ? Math.min(parseInt(req.query.limit as string), 100)
        : 10;

      const filters = {
        id: req.query.id,
        query: req.query.query,
        page,
        limit,
        sorting: req.query.sorting as string,
      };

      return this.discountService.findAllPaged(
        req.user.id,
        businessId,
        filters,
      );
    }

    return this.discountService.findAll(req.user.id, businessId, req.query);
  }

  @Get('validate')
  @ApiOperation({
    operationId: 'discounts:validate',
    summary: 'Validate Code',
    description:
      'Validate if a specific discount code is active and valid for purchase checkout.',
  })
  @ApiQuery({
    name: 'code',
    description: 'The plain discount code string',
    example: 'SAVE20',
  })
  @ApiQuery({
    name: 'businessId',
    description: 'The business database ID context',
    example: 'biz_123',
  })
  @ApiResponse({
    status: 200,
    type: DiscountResponseDto,
    description: 'Validation query results.',
  })
  async validate(
    @Query('code') code: string,
    @Query('businessId') businessId: string,
  ) {
    console.log('[DiscountController] validate called with:', { code, businessId });
    const result = await this.discountService.validateDiscount(businessId, code);
    console.log('[DiscountController] validate result:', result);
    return result;
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get(':id')
  @ApiOperation({
    operationId: 'discounts:get',
    summary: 'Retrieve Discount',
    description: 'Retrieve details of a specific discount code using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique discount ID.',
    example: 'disc_123',
  })
  @ApiResponse({
    status: 200,
    type: DiscountResponseDto,
    description: 'Successfully retrieved discount details.',
  })
  async findOne(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.discountService.findOne(req.user.id, businessId, id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post()
  @ApiOperation({
    operationId: 'discounts:create',
    summary: 'Create Discount',
    description: 'Create a new discount code within your active business.',
  })
  @ApiBody({ type: CreateDiscountDto })
  @ApiResponse({
    status: 201,
    type: DiscountResponseDto,
    description: 'Discount created successfully.',
  })
  async create(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: CreateDiscountDto,
  ) {
    return this.discountService.create(req.user.id, businessId, body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Patch(':id')
  @ApiOperation({
    operationId: 'discounts:update',
    summary: 'Update Discount',
    description: 'Update details of an existing discount code.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique discount ID.',
    example: 'disc_123',
  })
  @ApiBody({ type: UpdateDiscountDto })
  @ApiResponse({
    status: 200,
    type: DiscountResponseDto,
    description: 'Discount updated successfully.',
  })
  async update(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: UpdateDiscountDto,
  ) {
    return this.discountService.update(req.user.id, businessId, id, body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Delete(':id')
  @ApiOperation({
    operationId: 'discounts:delete',
    summary: 'Delete Discount',
    description: 'Delete a specific discount code by ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique discount ID.',
    example: 'disc_123',
  })
  @ApiResponse({
    status: 200,
    type: DiscountResponseDto,
    description: 'Discount deleted successfully.',
  })
  async remove(
    @Param('id') id: string,
    @Request() req: any,
    @ActiveBusiness() businessId: string,
  ) {
    return this.discountService.remove(req.user.id, businessId, id);
  }

}
