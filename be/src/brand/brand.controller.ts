import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  UseGuards,
  Request,
  Param,
} from '@nestjs/common';
import { BrandService } from './brand.service';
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
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { BrandResponseDto } from './dto/brand-response.dto';

@ApiTags('Brands')
@ApiBearerAuth()
@ApiHeader({
  name: 'x-business-id',
  description: 'Active business context ID',
  required: true,
})
@UseGuards(JwtOrApiKeyGuard, BusinessGuard)
@Controller('user')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Post('brand')
  @ApiOperation({
    operationId: 'brands:create',
    summary: 'Create Brand',
    description: 'Add a new brand identity under the current active business.',
  })
  @ApiBody({ type: CreateBrandDto })
  @ApiResponse({
    status: 201,
    type: BrandResponseDto,
    description: 'Brand successfully created.',
  })
  async createBrand(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Body() body: CreateBrandDto,
  ) {
    return this.brandService.createBrand(req.user.id, businessId, body);
  }

  @Get('brands')
  @ApiOperation({
    operationId: 'brands:list',
    summary: 'List Brands',
    description: 'Retrieve all brands associated with the current business context.',
  })
  @ApiResponse({
    status: 200,
    type: [BrandResponseDto],
    description: 'List of brands successfully retrieved.',
  })
  async getBrands(@Request() req: any, @ActiveBusiness() businessId: string) {
    return this.brandService.getBrands(req.user.id, businessId);
  }

  @Get('brand/:id')
  @ApiOperation({
    operationId: 'brands:get',
    summary: 'Retrieve Brand',
    description: 'Retrieve details of a brand identity by ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'The brand ID to retrieve',
    example: 'brd_123',
  })
  @ApiResponse({
    status: 200,
    type: BrandResponseDto,
    description: 'Brand details retrieved successfully.',
  })
  async getBrand(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('id') brandId: string,
  ) {
    return this.brandService.getBrand(req.user.id, businessId, brandId);
  }

  @Patch('brand/:id')
  @ApiOperation({
    operationId: 'brands:update',
    summary: 'Update Brand',
    description: 'Update website, logo, description, or statement descriptors of a brand.',
  })
  @ApiParam({
    name: 'id',
    description: 'The brand ID to update',
    example: 'brd_123',
  })
  @ApiBody({ type: UpdateBrandDto })
  @ApiResponse({
    status: 200,
    type: BrandResponseDto,
    description: 'Brand settings updated successfully.',
  })
  async updateBrand(
    @Request() req: any,
    @ActiveBusiness() businessId: string,
    @Param('id') brandId: string,
    @Body() body: UpdateBrandDto,
  ) {
    return this.brandService.updateBrand(
      req.user.id,
      businessId,
      brandId,
      body,
    );
  }
}
