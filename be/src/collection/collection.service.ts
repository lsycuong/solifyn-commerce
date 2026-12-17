import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { deleteFileFromUrl } from '../utils/storage';
import { generateId } from '../utils/crypto';
import { getCurrencyDivisor } from '../utils/currencies';
import axios from 'axios';

@Injectable()
export class CollectionService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async create(userId: string, businessId: string, data: any) {
    const {
      products: productEntries,
      user_id: _,
      slug: __,
      ...rest
    } = data;

    if (!productEntries || !Array.isArray(productEntries) || productEntries.length === 0) {
      throw new BadRequestException('At least one product is required');
    }

    const isLive = process.env.NODE_ENV === 'production';

    let mappedProductEntries: any[] = [];
    if (productEntries && productEntries.length > 0) {
      const products = await this.prisma.product.findMany({
        where: {
          OR: [
            { id: { in: productEntries.map((p: any) => p.id) } },
            { whopId: { in: productEntries.map((p: any) => p.id) } },
          ],
        },
        select: { id: true, whopId: true, brandId: true },
      });

      const foundIds = new Set(products.flatMap((p: any) => [p.id, p.whopId].filter(Boolean)));
      for (const entry of productEntries) {
        if (!foundIds.has(entry.id)) {
          throw new BadRequestException(`Product with ID ${entry.id} not found`);
        }
      }

      if (products.length > 0) {
        if (isLive) {
          const firstBrand = products[0].brandId;
          if (!products.every((p: any) => p.brandId === firstBrand)) {
            throw new BadRequestException(
              'All products in a live collection must have the same brand',
            );
          }
        }
      }

      const getInternalId = (frontendId: string) => {
        const found = products.find(
          (p: any) => p.id === frontendId || p.whopId === frontendId,
        );
        return found ? found.id : frontendId;
      };

      const seenIds = new Set<string>();
      const uniqueProductEntries: any[] = [];
      for (const entry of productEntries) {
        const internalId = getInternalId(entry.id);
        if (!seenIds.has(internalId)) {
          seenIds.add(internalId);
          uniqueProductEntries.push({
            id: internalId,
            quantity: entry.quantity || 1,
          });
        } else {
          const existing = uniqueProductEntries.find(e => e.id === internalId);
          if (existing) {
            existing.quantity += (entry.quantity || 1);
          }
        }
      }

      mappedProductEntries = uniqueProductEntries.map((entry: any) => ({
        product: { connect: { id: entry.id } },
        quantity: entry.quantity,
      }));
    }

    const collection = await this.prisma.collection.create({
      data: {
        id: generateId('col'),
        ...rest,
        businessId,
        products: {
          create: mappedProductEntries,
        },
      },
      include: {
        products: {
          select: {
            product: { select: { whopId: true, id: true } },
            quantity: true,
          },
        },
      },
    });

    await this.clearUserCache(userId);
    return this.mapCollectionRef(collection);
  }

  async findAll(userId: string, businessId: string) {
    const collections = await this.prisma.collection.findMany({
      where: {
        businessId,
        status: { not: 'ARCHIVED' },
        isPermanentlyDeleted: false,
      },
      include: {
        products: {
          select: {
            product: { select: { whopId: true, id: true } },
            quantity: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return this.mapCollectionsList(collections);
  }

  async findArchived(userId: string, businessId: string) {
    const collections = await this.prisma.collection.findMany({
      where: {
        businessId,
        status: 'ARCHIVED',
        isPermanentlyDeleted: false,
      },
      include: {
        products: {
          select: {
            product: { select: { whopId: true, id: true } },
            quantity: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return this.mapCollectionsList(collections);
  }

  async findOne(id: string) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            product: {
              omit: { whopRawResponse: true },
              include: {
                productFiles: { include: { file: true } },
                addons: { include: { addonProduct: true } }
              },
            },
          },
        },
      },
    });

    if (!collection || collection.isPermanentlyDeleted) {
      throw new NotFoundException('Collection not found');
    }

    return this.mapCollectionDetail(collection);
  }

  async update(id: string, userId: string, businessId: string, data: any, isApiKey = false) {
    const isLive = process.env.NODE_ENV === 'production';
    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: { products: { include: { product: { omit: { whopRawResponse: true } } } } },
    });

    if (!collection || collection.businessId !== businessId)
      throw new NotFoundException();

    const { products: productEntries, user_id: _, status: __, ...rest } = data;

    if (isApiKey && productEntries !== undefined) {
      throw new BadRequestException(
        'Updating products is not allowed via API Key. Use product sub-resource endpoints instead.',
      );
    }

    if (productEntries !== undefined) {
      if (!Array.isArray(productEntries) || productEntries.length === 0) {
        throw new BadRequestException('At least one product is required when updating products');
      }
    }

    if (
      data.imageUrl &&
      collection.imageUrl &&
      data.imageUrl !== collection.imageUrl
    ) {
      await deleteFileFromUrl(collection.imageUrl);
    }

    const updateData: any = { ...rest };

    if (productEntries !== undefined) {
      const products = await this.prisma.product.findMany({
        where: {
          OR: [
            { id: { in: productEntries.map((p: any) => p.id) } },
            { whopId: { in: productEntries.map((p: any) => p.id) } },
          ],
        },
        select: { id: true, whopId: true, brandId: true },
      });

      const foundIds = new Set(products.flatMap((p: any) => [p.id, p.whopId].filter(Boolean)));
      for (const entry of productEntries) {
        if (!foundIds.has(entry.id)) {
          throw new BadRequestException(`Product with ID ${entry.id} not found`);
        }
      }

      if (products.length > 0) {
        if (isLive) {
          const firstBrand = products[0].brandId;
          if (!products.every((p: any) => p.brandId === firstBrand)) {
            throw new BadRequestException(
              'All products in a live collection must have the same brand',
            );
          }
        }
      }

      const getInternalId = (frontendId: string) => {
        const found = products.find(
          (p: any) => p.id === frontendId || p.whopId === frontendId,
        );
        return found ? found.id : frontendId;
      };

      const seenIds = new Set<string>();
      const uniqueProductEntries: any[] = [];
      for (const entry of productEntries) {
        const internalId = getInternalId(entry.id);
        if (!seenIds.has(internalId)) {
          seenIds.add(internalId);
          uniqueProductEntries.push({
            id: internalId,
            quantity: entry.quantity || 1,
          });
        } else {
          const existing = uniqueProductEntries.find(e => e.id === internalId);
          if (existing) {
            existing.quantity += (entry.quantity || 1);
          }
        }
      }

      updateData.products = {
        deleteMany: {},
        create: uniqueProductEntries.map((entry: any) => ({
          product: { connect: { id: entry.id } },
          quantity: entry.quantity,
        })),
      };
    }

    await this.prisma.collection.update({
      where: { id },
      data: updateData,
    });

    await this.clearUserCache(userId);
    return { message: 'Collection updated successfully' };
  }

  async remove(id: string, userId: string, businessId: string) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
    });

    if (!collection || collection.businessId !== businessId || collection.isPermanentlyDeleted) {
      throw new NotFoundException('Collection not found');
    }

    await this.prisma.collection.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });
    await this.clearUserCache(userId);
    return { message: 'Collection archived successfully' };
  }

  async duplicate(id: string, userId: string, businessId: string) {
    const original = await this.findOne(id);
    if (original.businessId !== businessId) {
      throw new NotFoundException('Collection not found');
    }
    const {
      id: _,
      createdAt: __,
      updatedAt: ___,
      slug: ____,
      products: originalProducts,
      business: _____,
      user: ______,
      ...rest
    } = original as any;
    const newName = `${rest.name} (Copy)`;
    const products = (originalProducts || []).map((p: any) => ({
      id: p.id,
      quantity: p.quantity,
    }));
    return this.create(userId, businessId, {
      ...rest,
      name: newName,
      products,
    });
  }

  async unarchive(id: string, userId: string, businessId: string) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
    });

    if (!collection || collection.businessId !== businessId || collection.isPermanentlyDeleted) {
      throw new NotFoundException('Collection not found');
    }

    await this.prisma.collection.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });
    await this.clearUserCache(userId);
    return { message: 'Collection unarchived successfully' };
  }

  async addProducts(id: string, userId: string, businessId: string, data: any) {
    const isLive = process.env.NODE_ENV === 'production';
    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: { products: true },
    });

    if (!collection || collection.businessId !== businessId)
      throw new NotFoundException('Collection not found');

    const { products: productEntries } = data;

    if (!productEntries || !Array.isArray(productEntries) || productEntries.length === 0) {
      throw new BadRequestException('At least one product is required');
    }

    const products = await this.prisma.product.findMany({
      where: {
        OR: [
          { id: { in: productEntries.map((p: any) => p.id) } },
          { whopId: { in: productEntries.map((p: any) => p.id) } },
        ],
      },
      select: { id: true, whopId: true, brandId: true },
    });

    const foundIds = new Set(products.flatMap((p: any) => [p.id, p.whopId].filter(Boolean)));
    for (const entry of productEntries) {
      if (!foundIds.has(entry.id)) {
        throw new BadRequestException(`Product with ID ${entry.id} not found`);
      }
    }

    if (products.length > 0 && isLive) {
      const firstBrand = products[0].brandId;
      if (!products.every((p: any) => p.brandId === firstBrand)) {
        throw new BadRequestException(
          'All products in a live collection must have the same brand',
        );
      }

      const existingProductIds = collection.products.map(cp => cp.productId);
      if (existingProductIds.length > 0) {
        const existingProducts = await this.prisma.product.findMany({
          where: { id: { in: existingProductIds } },
          select: { brandId: true }
        });
        if (existingProducts.length > 0) {
          const existingBrand = existingProducts[0].brandId;
          if (firstBrand !== existingBrand) {
            throw new BadRequestException(
              'All products in a live collection must have the same brand',
            );
          }
        }
      }
    }

    const getInternalId = (frontendId: string) => {
      const found = products.find(
        (p: any) => p.id === frontendId || p.whopId === frontendId,
      );
      return found ? found.id : frontendId;
    };

    const seenIds = new Set<string>();
    const uniqueProductEntries: any[] = [];
    for (const entry of productEntries) {
      const internalId = getInternalId(entry.id);
      if (!seenIds.has(internalId)) {
        seenIds.add(internalId);
        uniqueProductEntries.push({
          id: internalId,
          quantity: entry.quantity || 1,
        });
      } else {
        const existing = uniqueProductEntries.find(e => e.id === internalId);
        if (existing) {
          existing.quantity += (entry.quantity || 1);
        }
      }
    }

    for (const entry of uniqueProductEntries) {
      const existing = await this.prisma.collectionProduct.findFirst({
        where: {
          collectionId: id,
          productId: entry.id,
        },
      });

      if (existing) {
        await this.prisma.collectionProduct.update({
          where: { id: existing.id },
          data: { quantity: existing.quantity + entry.quantity },
        });
      } else {
        await this.prisma.collectionProduct.create({
          data: {
            collectionId: id,
            productId: entry.id,
            quantity: entry.quantity,
          },
        });
      }
    }

    const updated = await this.prisma.collection.findUnique({
      where: { id },
      include: {
        products: {
          select: {
            product: { select: { whopId: true, id: true } },
            quantity: true,
          },
        },
      },
    });

    await this.clearUserCache(userId);
    return this.mapCollectionRef(updated);
  }

  async updateProduct(id: string, userId: string, businessId: string, productId: string, data: any) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
    });

    if (!collection || collection.businessId !== businessId)
      throw new NotFoundException('Collection not found');

    const product = await this.prisma.product.findFirst({
      where: {
        OR: [
          { id: productId },
          { whopId: productId },
        ],
      },
      select: { id: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const collectionProduct = await this.prisma.collectionProduct.findFirst({
      where: {
        collectionId: id,
        productId: product.id,
      },
    });

    if (!collectionProduct) {
      throw new NotFoundException('Product not found in this collection');
    }

    await this.prisma.collectionProduct.update({
      where: { id: collectionProduct.id },
      data: { quantity: data.quantity },
    });

    await this.clearUserCache(userId);
    return { message: 'Product updated successfully' };
  }

  async deleteProduct(id: string, userId: string, businessId: string, productId: string) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
    });

    if (!collection || collection.businessId !== businessId)
      throw new NotFoundException('Collection not found');

    const product = await this.prisma.product.findFirst({
      where: {
        OR: [
          { id: productId },
          { whopId: productId },
        ],
      },
      select: { id: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const collectionProduct = await this.prisma.collectionProduct.findFirst({
      where: {
        collectionId: id,
        productId: product.id,
      },
    });

    if (!collectionProduct) {
      throw new NotFoundException('Product not found in this collection');
    }

    await this.prisma.collectionProduct.delete({
      where: { id: collectionProduct.id },
    });

    await this.clearUserCache(userId);
    return { message: 'Product deleted successfully' };
  }

  async findPublicCollections(subdomain: string) {
    const cacheKey = `collections:subdomain:${subdomain}`;
    const cached = await this.redis.get<any>(cacheKey);
    if (cached) return cached;

    const storePage = await (this.prisma.storePage as any).findUnique({
      where: { subdomain },
    });
    if (!storePage) throw new NotFoundException('Store not found');

    const collections = await this.prisma.collection.findMany({
      where: {
        businessId: storePage.businessId,
        status: 'ACTIVE',
        isPermanentlyDeleted: false,
      },
      include: {
        products: {
          include: {
            product: {
              omit: { whopRawResponse: true },
              include: {
                productFiles: { include: { file: true } },
                brandRel: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const mapped = this.mapCollections(collections);
    await this.redis.set(cacheKey, mapped, 300);
    return mapped;
  }

  async findPublicCollection(subdomain: string, id: string) {
    const storePage = await (this.prisma.storePage as any).findUnique({
      where: { subdomain },
    });
    if (!storePage) throw new NotFoundException('Store not found');

    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            product: {
              omit: { whopRawResponse: true },
              include: {
                productFiles: { include: { file: true } },
                brandRel: true,
              },
            },
          },
        },
      },
    });

    if (
      !collection ||
      collection.status === 'ARCHIVED' ||
      collection.businessId !== storePage.businessId ||
      collection.isPermanentlyDeleted
    ) {
      throw new NotFoundException('Collection not found');
    }
    return this.mapCollection(collection);
  }

  async findAnyById(id: string) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            product: {
              omit: { whopRawResponse: true },
              include: { 
                productFiles: { include: { file: true } },
                addons: { include: { addonProduct: true } },
                brandRel: true,
              },
            },
          },
        },
        business: {
          select: {
            id: true,
            title: true,
            whopId: true,
            plan: true,
            storePages: {
              take: 1,
              select: {
                subdomain: true,
                storeName: true,
                avatarUrl: true,
              },
            },
            applicationFeePercent: true,
            applicationFeeFlat: true,
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    if (!collection || collection.isPermanentlyDeleted)
      throw new NotFoundException('Collection not found');
    return this.mapCollectionDetail(collection, true); // include applicationFeePercent for internal use
  }

  private async clearUserCache(userId: string) {
    const businesses = await this.prisma.business.findMany({
      where: { userId },
      include: { storePages: true },
    });

    for (const biz of businesses) {
      for (const page of biz.storePages) {
        if (page.subdomain) {
          await this.redis
            .del(`products:subdomain:${page.subdomain}`)
            .catch(() => {});
          await this.redis
            .del(`collections:subdomain:${page.subdomain}`)
            .catch(() => {});
          this.triggerRevalidation(page.subdomain);
        }
      }
    }
  }

  private triggerRevalidation(subdomain: string) {
    try {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      axios
        .post(`${frontendUrl}/api/revalidate?tag=products-${subdomain}`)
        .catch(() => {});
    } catch (e) {}
  }

  private mapCollectionDetail(collection: any, includeInternalFields = false): any {
    if (!collection) return collection;

    // Strip both 'business' and any raw 'merchant' — build clean context from scratch
    const { business, user: _rawUser, ...rest } = collection as any;

    // Build a clean minimal user context (public-safe)
    let user: any = null;
    let merchant: any = null;
    if (business) {
      const storePage = business.storePages?.[0];
      user = {
        id: business.user?.id,
        firstName: business.user?.firstName,
        lastName: business.user?.lastName,
        avatarUrl: business.user?.avatarUrl,
        whopId: business.whopId,
        storeName: storePage?.storeName,
        subdomain: storePage?.subdomain,
        storeAvatarUrl: storePage?.avatarUrl,
        ...(includeInternalFields
          ? { 
              plan: business.plan,
              applicationFeePercent: business.applicationFeePercent,
              applicationFeeFlat: business.applicationFeeFlat 
            }
          : {}),
      };

      merchant = {
        id: business.id,
        whopId: business.whopId,
        storeName: storePage?.storeName || business.title || 'Official Store',
        businessAvatarUrl: storePage?.avatarUrl || business.user?.avatarUrl,
        storePage: storePage ? {
          storeName: storePage.storeName,
        } : undefined,
      };
    }

    const mapped: any = { ...rest };
    // Only include user context for internal service calls (e.g. checkout)
    if (user && includeInternalFields) mapped.user = user;
    if (merchant) mapped.merchant = merchant;

    // Flatten products — each cp.product becomes a flat product object
    if (collection.products && Array.isArray(collection.products)) {
      const uniqueProductsMap = new Map<string, any>();
      for (const cp of collection.products) {
        const product = cp.product || cp.productLive;
        if (!product) continue;
        const { whopRawResponse, whopId, ...prodRest } = product;
        const id = whopId || product.id;

        // Map addons to root property instead of metadata
        const divisor = getCurrencyDivisor(product.currency || 'USD');
        const addonsMapped = product.addons ? product.addons.map((a: any) => ({
          productId: a.addonProduct.whopId || a.addonProduct.id,
          priceOverride: a.priceOverride !== null ? Number(a.priceOverride) / divisor : null,
          minQuantity: a.minQuantity,
          maxQuantity: a.maxQuantity,
        })) : [];
        const metadata = { ...(prodRest.metadata as any || {}) };

        const existing = uniqueProductsMap.get(id);
        if (existing) {
          existing.quantity += (cp.quantity || 0);
        } else {
          uniqueProductsMap.set(id, {
            ...prodRest,
            id,
            price: Number(prodRest.price) / divisor,
            metadata,
            addons: addonsMapped,
            quantity: cp.quantity || 0,
          });
        }
      }
      mapped.products = Array.from(uniqueProductsMap.values());
    }

    return mapped;
  }

  private mapCollectionsList(collections: any[]): any[] {
    if (!collections) return collections;
    return collections.map((c) => {
      const { products, ...rest } = c;
      const uniqueProductsMap = new Map<string, any>();
      for (const cp of products || []) {
        const id = cp.product?.whopId || cp.product?.id;
        if (!id) continue;
        const existing = uniqueProductsMap.get(id);
        if (existing) {
          existing.quantity += (cp.quantity || 0);
        } else {
          uniqueProductsMap.set(id, {
            id,
            quantity: cp.quantity || 0,
          });
        }
      }
      return {
        ...rest,
        products: Array.from(uniqueProductsMap.values()),
      };
    });
  }

  private mapCollectionRef(collection: any): any {
    if (!collection) return collection;
    const { products, ...rest } = collection;
    const uniqueProductsMap = new Map<string, any>();
    for (const cp of products || []) {
      const id = cp.product?.whopId || cp.product?.id;
      if (!id) continue;
      const existing = uniqueProductsMap.get(id);
      if (existing) {
        existing.quantity += (cp.quantity || 0);
      } else {
        uniqueProductsMap.set(id, {
          id,
          quantity: cp.quantity || 0,
        });
      }
    }
    return {
      ...rest,
      products: Array.from(uniqueProductsMap.values()),
    };
  }

  private mapCollection(collection: any): any {
    if (!collection) return collection;
    const mapped = { ...collection };
    if (collection.products && Array.isArray(collection.products)) {
      const uniqueProductsMap = new Map<string, any>();
      for (const cp of collection.products) {
        const product = cp.product || cp.productLive;
        if (!product) continue;
        const { whopRawResponse, whopId, ...prodRest } = product;
        const id = whopId || product.id;
        const divisor = getCurrencyDivisor(product.currency || 'USD');
        const existing = uniqueProductsMap.get(id);
        if (existing) {
          existing.quantity += (cp.quantity || 0);
        } else {
          uniqueProductsMap.set(id, {
            ...prodRest,
            id,
            price: Number(prodRest.price) / divisor,
            quantity: cp.quantity || 0,
          });
        }
      }
      mapped.products = Array.from(uniqueProductsMap.values());
    }
    return mapped;
  }

  private mapCollections(collections: any[]): any[] {
    if (!collections) return collections;
    return collections.map((c) => this.mapCollection(c));
  }
}
