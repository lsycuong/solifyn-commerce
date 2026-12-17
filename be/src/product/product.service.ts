import { Injectable } from '@nestjs/common';
import { ProductQueryService } from './services/product-query.service';
import { ProductMutationService } from './services/product-mutation.service';

/**
 * ProductService — Backward-compatible Facade.
 * Delegates all calls to the specialized sub-services.
 */
@Injectable()
export class ProductService {
  constructor(
    private readonly productQuery: ProductQueryService,
    private readonly productMutation: ProductMutationService,
  ) {}

  // ---- ProductQueryService ----
  async findAll(businessId: string, pricingType?: string) {
    return this.productQuery.findAll(businessId, pricingType);
  }

  async findAllPaged(businessId: string, filters: any) {
    return this.productQuery.findAllPaged(businessId, filters);
  }

  async findArchived(businessId: string) {
    return this.productQuery.findArchived(businessId);
  }

  async findOne(id: string, businessId: string) {
    return this.productQuery.findOne(id, businessId);
  }

  async findPublicOne(id: string) {
    return this.productQuery.findPublicOne(id);
  }

  async findAnyById(id: string) {
    return this.productQuery.findAnyById(id);
  }

  async findBySubdomain(subdomain: string) {
    return this.productQuery.findBySubdomain(subdomain);
  }

  // ---- ProductMutationService ----
  async create(userId: string, businessId: string, data: any) {
    return this.productMutation.create(userId, businessId, data);
  }

  async update(id: string, userId: string, businessId: string, data: any) {
    return this.productMutation.update(id, userId, businessId, data);
  }

  async remove(id: string, userId: string, businessId: string) {
    return this.productMutation.remove(id, userId, businessId);
  }

  async duplicate(id: string, userId: string, businessId: string) {
    return this.productMutation.duplicate(id, userId, businessId);
  }

  async unarchive(id: string, userId: string, businessId: string) {
    return this.productMutation.unarchive(id, userId, businessId);
  }
}
