import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { RedisService } from '../../redis/redis.service';
import { getCurrencyDivisor } from '../../utils/currencies';
import { PLATFORM_PRODUCT_IDS, PLATFORM_PLANS } from '../../billing/plans.config';

@Injectable()
export class ProductQueryService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) { }

  async findAll(businessId: string, pricingType?: string) {
    const where: any = {
      businessId,
      status: { not: 'ARCHIVED' },
      isPermanentlyDeleted: false,
    };

    if (pricingType) {
      where.pricingType = pricingType;
    } else {
      where.pricingType = { not: 'addon' };
    }

    const products = await this.prisma.product.findMany({
      where,
      include: {
        business: { include: { user: true } },
        brandRel: { select: { id: true, name: true } },
        addons: {
          include: {
            addonProduct: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
    });

    return products.map((product) => {
      const {
        whopId,
        whopRawResponse,
        isPermanentlyDeleted,
        business,
        ...publicProduct
      } = product as any;
      if (whopId) {
        publicProduct.id = whopId;
      }
      if (business && business.whopId) {
        publicProduct.businessId = business.whopId;
      }
      const divisor = getCurrencyDivisor(product.currency || 'USD');
      publicProduct.price = Number(product.price) / divisor;
      publicProduct.discount = product.discount !== null ? Number(product.discount) / divisor : null;
      if (product.addons && product.addons.length > 0) {
        publicProduct.addons = product.addons.map((a: any) => {
          const addonDivisor = getCurrencyDivisor(a.addonProduct.currency || product.currency || 'USD');
          return {
            productId: a.addonProduct.whopId || a.addonProduct.id,
            priceOverride: a.priceOverride !== null ? Number(a.priceOverride) / addonDivisor : null,
            minQuantity: a.minQuantity,
            maxQuantity: a.maxQuantity,
            isSeatAddon: a.isSeatAddon,
            product: {
              id: a.addonProduct.whopId || a.addonProduct.id,
              name: a.addonProduct.name,
              price: Number(a.addonProduct.price) / addonDivisor,
              currency: a.addonProduct.currency,
              imageUrl: a.addonProduct.imageUrl,
              pricingType: a.addonProduct.pricingType,
              billingPeriod: a.addonProduct.billingPeriod,
            }
          };
        });
      } else {
        publicProduct.addons = [];
      }
      return publicProduct;
    });
  }

  async findAllPaged(businessId: string, filters: any) {
    const {
      id,
      query,
      isArchived,
      pricingType,
      page = 1,
      limit = 10,
      sorting,
    } = filters;
    const skip = (page - 1) * limit;

    const where: any = {
      businessId,
      isPermanentlyDeleted: false,
    };

    if (id) {
      where.id = id;
    }

    if (query) {
      where.name = {
        contains: query,
        mode: 'insensitive',
      };
    }

    if (isArchived !== undefined) {
      where.status = isArchived ? 'ARCHIVED' : { not: 'ARCHIVED' };
    } else {
      where.status = { not: 'ARCHIVED' };
    }

    if (pricingType) {
      where.pricingType = pricingType;
    } else {
      where.pricingType = { not: 'addon' };
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sorting) {
      const isDesc = sorting.startsWith('-');
      const field = isDesc ? sorting.substring(1) : sorting;
      const prismaFieldMap: any = {
        created_at: 'createdAt',
        name: 'name',
        price_amount: 'price',
      };
      const prismaField = prismaFieldMap[field];
      if (prismaField) {
        orderBy = { [prismaField]: isDesc ? 'desc' : 'asc' };
      }
    }

    const [items, totalCount] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: { business: { select: { whopId: true } } },
      }),
      this.prisma.product.count({ where }),
    ]);

    // Strict Security Sanitization: Omit digitalLink and instructions in public listing
    const sanitizedItems = items.map((product) => {
      const {
        digitalLink,
        instructions,
        whopId,
        whopRawResponse,
        isPermanentlyDeleted,
        business,
        ...publicFields
      } = product as any;
      if (whopId) {
        publicFields.id = whopId;
      }
      if (business && business.whopId) {
        publicFields.businessId = business.whopId;
      }
      const divisor = getCurrencyDivisor(product.currency || 'USD');
      publicFields.price = Number(product.price) / divisor;
      publicFields.discount = product.discount !== null ? Number(product.discount) / divisor : null;
      return publicFields;
    });

    return {
      items: sanitizedItems,
      pagination: {
        total_count: totalCount,
        max_page: Math.ceil(totalCount / limit),
      },
    };
  }

  async findArchived(businessId: string) {
    const products = await this.prisma.product.findMany({
      where: {
        businessId,
        status: 'ARCHIVED',
        isPermanentlyDeleted: false,
      },
      include: {
        business: { include: { user: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return products.map((product) => {
      const {
        whopId,
        whopRawResponse,
        isPermanentlyDeleted,
        business,
        ...publicProduct
      } = product as any;
      if (whopId) {
        publicProduct.id = whopId;
      }
      if (business && business.whopId) {
        publicProduct.businessId = business.whopId;
      }
      const divisor = getCurrencyDivisor(product.currency || 'USD');
      publicProduct.price = Number(product.price) / divisor;
      publicProduct.discount = product.discount !== null ? Number(product.discount) / divisor : null;
      return publicProduct;
    });
  }

  async findOne(id: string, businessId: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ id }, { whopId: id }],
        businessId,
        isPermanentlyDeleted: false,
      },
      include: {
        business: { include: { user: true } },
        productFiles: { include: { file: true } },
        productMeters: { include: { meter: true } },
        addons: {
          include: {
            addonProduct: true
          }
        },
        entitlements: {
          include: {
            entitlement: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    (product as any).activationLimit =
      product.activationLimit?.toString() || '';
    (product as any).activationMessage = product.activationMessage || '';

    if (product.expiryHours) {
      const h = product.expiryHours;
      if (h % 8760 === 0) {
        (product as any).expiryValue = (h / 8760).toString();
        (product as any).expiryUnit = 'years';
      } else if (h % 720 === 0) {
        (product as any).expiryValue = (h / 720).toString();
        (product as any).expiryUnit = 'months';
      } else if (h % 168 === 0) {
        (product as any).expiryValue = (h / 168).toString();
        (product as any).expiryUnit = 'weeks';
      } else if (h % 24 === 0) {
        (product as any).expiryValue = (h / 24).toString();
        (product as any).expiryUnit = 'days';
      } else {
        (product as any).expiryValue = h.toString();
        (product as any).expiryUnit = 'hours';
      }
    }

    const {
      business,
      whopId,
      whopRawResponse,
      isPermanentlyDeleted,
      ...publicProduct
    } = product as any;

    if (whopId) {
      publicProduct.id = whopId;
    }
    if (business && business.whopId) {
      publicProduct.businessId = business.whopId;

      // Sanitize nested meters businessId
      if (publicProduct.productMeters) {
        publicProduct.productMeters.forEach((pm: any) => {
          if (pm.meter && pm.meter.businessId) {
            pm.meter.businessId = business.whopId;
          }
        });
      }
    }

    const divisor = getCurrencyDivisor(product.currency || 'USD');
    publicProduct.price = Number(product.price) / divisor;
    publicProduct.discount = product.discount !== null ? Number(product.discount) / divisor : null;

    if (product.entitlements) {
      publicProduct.entitlements = product.entitlements.map((pe: any) => pe.entitlement);
      publicProduct.entitlementIds = product.entitlements.map((pe: any) => pe.entitlementId);
    } else {
      publicProduct.entitlements = [];
      publicProduct.entitlementIds = [];
    }

    if (product.addons && product.addons.length > 0) {
      publicProduct.addons = product.addons.map((a: any) => {
        const addonDivisor = getCurrencyDivisor(a.addonProduct.currency || product.currency || 'USD');
        return {
          productId: a.addonProduct.whopId || a.addonProduct.id,
          priceOverride: a.priceOverride !== null ? Number(a.priceOverride) / addonDivisor : null,
          minQuantity: a.minQuantity,
          maxQuantity: a.maxQuantity,
          isSeatAddon: a.isSeatAddon,
          product: {
            id: a.addonProduct.whopId || a.addonProduct.id,
            name: a.addonProduct.name,
            price: Number(a.addonProduct.price) / addonDivisor,
            currency: a.addonProduct.currency,
            imageUrl: a.addonProduct.imageUrl,
            pricingType: a.addonProduct.pricingType,
            billingPeriod: a.addonProduct.billingPeriod,
          }
        };
      });
    } else {
      publicProduct.addons = [];
    }

    return publicProduct;
  }

  async findPublicOne(id: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ id }, { whopId: id }],
        isPermanentlyDeleted: false,
      },
      include: {
        business: {
          include: {
            user: {
              include: {
                businesses: { include: { storePages: true } },
              },
            },
            storePages: true,
          },
        },
        brandRel: true,
        productFiles: { include: { file: true } },
        productMeters: { include: { meter: true } },
        addons: {
          include: {
            addonProduct: true
          }
        }
      } as any,
    });
    if (!product || product.isPermanentlyDeleted || product.status === 'ARCHIVED' || (product.business as any)?.status === 'deleted')
      throw new NotFoundException('Product not found');

    const isAllowedPublic = product.isListed || product.pricingType === 'addon';
    if (!isAllowedPublic)
      throw new NotFoundException('Product not found');

    if (product.business) {
      const biz = product.business as any;
      const user = biz.user;
      if (user) {
        user.storePage = biz.storePages?.[0];
        user.whopId = biz.whopId;
        (product as any).user = user;
      }

      const storePage = biz.storePages?.[0];
      const brand = (product as any).brandRel;
      (product as any).merchant = {
        id: biz.id,
        whopId: biz.whopId,
        storeName: brand?.name || storePage?.storeName || biz.title || 'Official Store',
        businessAvatarUrl: brand?.logoUrl || storePage?.avatarUrl || user?.avatarUrl,
        storePage: storePage ? {
          storeName: brand?.name || storePage.storeName,
        } : (brand ? { storeName: brand.name } : undefined),
      };
    }

    const {
      whopId,
      whopRawResponse,
      isPermanentlyDeleted,
      business,
      ...publicProduct
    } = product as any;
    if (whopId) {
      publicProduct.id = whopId;
    }
    if (business && business.whopId) {
      publicProduct.businessId = business.whopId;
    }
    const divisor = getCurrencyDivisor(product.currency || 'USD');
    publicProduct.price = Number(product.price) / divisor;
    publicProduct.discount = product.discount !== null ? Number(product.discount) / divisor : null;

    if (product.addons && product.addons.length > 0) {
      publicProduct.addons = product.addons.map((a: any) => {
        const addonDivisor = getCurrencyDivisor(a.addonProduct.currency || product.currency || 'USD');
        return {
          productId: a.addonProduct.whopId || a.addonProduct.id,
          priceOverride: a.priceOverride !== null ? Number(a.priceOverride) / addonDivisor : null,
          minQuantity: a.minQuantity,
          maxQuantity: a.maxQuantity,
          isSeatAddon: a.isSeatAddon,
          product: {
            id: a.addonProduct.whopId || a.addonProduct.id,
            name: a.addonProduct.name,
            price: Number(a.addonProduct.price) / addonDivisor,
            currency: a.addonProduct.currency,
            imageUrl: a.addonProduct.imageUrl,
            pricingType: a.addonProduct.pricingType,
            billingPeriod: a.addonProduct.billingPeriod,
          }
        };
      });
    } else {
      publicProduct.addons = [];
    }

    return publicProduct;
  }

  async findAnyById(id: string) {
    if (PLATFORM_PRODUCT_IDS.has(id)) {
      const plan = PLATFORM_PLANS.find((p) => p.whopProductId === id);
      if (plan) {
        const isLive = process.env.NODE_ENV === 'production';
        const parentCompanyId = isLive ? 'biz_dxVInU2smwYZUU' : 'biz_6VlnFC4czQJau9';

        // Find the platform business or fallback to the first business in db
        const platformBizId = process.env.PLATFORM_BUSINESS_ID || '019e5b1b-b7e6-776c-b0da-bbf72aa6a8ba';
        let platformBusiness = await this.prisma.business.findUnique({
          where: { id: platformBizId },
        });
        if (!platformBusiness) {
          platformBusiness = await this.prisma.business.findFirst();
        }

        if (!platformBusiness) {
          throw new NotFoundException('No business found in database for platform product');
        }

        const productData = {
          id: plan.whopProductId,
          whopId: plan.whopProductId,
          name: `Solifyn ${plan.name} Plan`,
          price: BigInt(plan.price * 100),
          currency: 'USD',
          pricingType: 'renewal',
          billingPeriod: 30,
          status: 'ACTIVE',
          hasLicenseKey: false,
          hasDigitalDelivery: false,
          isTaxInclusive: false,
          businessId: platformBusiness.id,
          isPermanentlyDeleted: false,
        };

        const upsertedProduct = await this.prisma.product.upsert({
          where: { id: plan.whopProductId },
          update: {
            name: productData.name,
            price: productData.price,
            businessId: productData.businessId,
          },
          create: productData,
        });

        return {
          ...upsertedProduct,
          whopId: plan.whopProductId,
          whopPlanId: upsertedProduct.whopPlanId || undefined,
          business: {
            id: platformBusiness.id,
            whopId: platformBusiness.whopId || parentCompanyId,
            title: platformBusiness.title || 'Solifyn',
          },
          isLive,
        } as any;
      }
    }

    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ id }, { whopId: id }],
      },
      include: {
        business: { select: { userId: true, whopId: true } },
      },
    });

    if (!product || product.isPermanentlyDeleted)
      throw new NotFoundException(`Product not found: productId="${id}"`);
    const isLive = process.env.NODE_ENV === 'production';
    return { ...product, isLive };
  }


  async findBySubdomain(subdomain: string) {
    const cacheKey = `products:subdomain:${subdomain}`;
    const cached = await this.redis.get<any>(cacheKey);
    if (cached) return cached;

    const storePage = await (this.prisma.storePage as any).findUnique({
      where: { subdomain },
      include: { business: true },
    });

    if (!storePage || storePage.business?.status === 'deleted') return [];

    const products = await this.prisma.product.findMany({
      where: {
        businessId: storePage.business.id,
        status: 'ACTIVE',
        isListed: true,
        isPermanentlyDeleted: false,
      },
      include: {
        productFiles: { include: { file: true } },
        productMeters: { include: { meter: true } },
        addons: {
          include: {
            addonProduct: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
    });

    const mappedProducts = products.map((product) => {
      const {
        whopId,
        whopRawResponse,
        isPermanentlyDeleted,
        ...publicProduct
      } = product as any;
      if (whopId) {
        publicProduct.id = whopId;
      }
      const divisor = getCurrencyDivisor(product.currency || 'USD');
      publicProduct.price = Number(product.price) / divisor;
      publicProduct.discount = product.discount !== null ? Number(product.discount) / divisor : null;
      if (product.addons && product.addons.length > 0) {
        publicProduct.addons = product.addons.map((a: any) => {
          const addonDivisor = getCurrencyDivisor(a.addonProduct.currency || product.currency || 'USD');
          return {
            productId: a.addonProduct.whopId || a.addonProduct.id,
            priceOverride: a.priceOverride !== null ? Number(a.priceOverride) / addonDivisor : null,
            minQuantity: a.minQuantity,
            maxQuantity: a.maxQuantity,
            isSeatAddon: a.isSeatAddon,
            product: {
              id: a.addonProduct.whopId || a.addonProduct.id,
              name: a.addonProduct.name,
              price: Number(a.addonProduct.price) / addonDivisor,
              currency: a.addonProduct.currency,
              imageUrl: a.addonProduct.imageUrl,
              pricingType: a.addonProduct.pricingType,
              billingPeriod: a.addonProduct.billingPeriod,
            }
          };
        });
      } else {
        publicProduct.addons = [];
      }
      return publicProduct;
    });

    await this.redis.set(cacheKey, mappedProducts, 300);
    return mappedProducts;
  }
}

