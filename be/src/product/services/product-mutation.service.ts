import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { RedisService } from '../../redis/redis.service';
import { WhopService } from '../../whop/whop.service';
import { generateId } from '../../utils/crypto';
import { ProductQueryService } from './product-query.service';
import axios from 'axios';
import { getCurrencyDivisor } from '../../utils/currencies';

function cleanWhopErrorMessage(message: string): string {
  if (!message) return 'Unknown sync error';
  const jsonMatch = message.match(/\{.*\}/);
  let cleaned = message;
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed?.error?.message) {
        cleaned = parsed.error.message;
      } else if (parsed?.message) {
        cleaned = parsed.message;
      }
    } catch (e) { }
  }
  return cleaned
    .replace(/^Failed to (?:create|update) Whop plan:?\s*/i, '')
    .replace(/^directly:?\s*/i, '')
    .replace(/^\d{3}\s+/, '')
    .replace(/whop/gi, 'payment platform')
    .trim();
}

@Injectable()
export class ProductMutationService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private whopService: WhopService,
    private productQuery: ProductQueryService,
  ) { }

  async create(userId: string, businessId: string, data: any) {
    const isLive = process.env.NODE_ENV === 'production';

    if (data.isFree && data.pricingType !== 'one_time') {
      throw new BadRequestException('Free products must be one-time billing type.');
    }

    if (!data.pricingType) {
      throw new BadRequestException('pricingType is required');
    }
    const validPricingTypes = ['usage_based', 'one_time', 'renewal', 'addon'];
    if (!validPricingTypes.includes(data.pricingType)) {
      throw new BadRequestException(
        `pricingType must be one of: ${validPricingTypes.join(', ')}`,
      );
    }

    if (!data.taxCategory) {
      throw new BadRequestException('taxCategory is required');
    }
    const validTaxCategories = [
      'digital_products',
      'saas',
      'physical_products',
      'service',
    ];
    if (!validTaxCategories.includes(data.taxCategory)) {
      throw new BadRequestException(
        `taxCategory must be one of: ${validTaxCategories.join(', ')}`,
      );
    }

    if (!data.currency) {
      throw new BadRequestException('currency is required');
    }

    const business = await this.prisma.business.findFirst({
      where: { id: businessId, userId },
      include: { storePages: true },
    });

    if (!business)
      throw new NotFoundException('Business not found or access denied');

    // Calculate expiry hours
    let expiryHours: number | null = null;
    if (data.expiryValue && data.expiryValue !== '0') {
      const val = parseInt(data.expiryValue);
      const unit = data.expiryUnit || 'months';
      const unitToHours: any = {
        days: 24,
        weeks: 168,
        months: 720,
        years: 8760,
      };
      expiryHours = val * (unitToHours[unit] || 720);
    }

    // Resolve brandId: if missing, default to the primary brand belonging to the business
    let resolvedBrandId = data.brandId || null;
    if (!resolvedBrandId) {
      const primaryBrand = await this.prisma.brand.findFirst({
        where: {
          businessId: businessId,
          isPrimary: true,
        },
      });
      if (primaryBrand) {
        resolvedBrandId = primaryBrand.id;
      }
    }

    const divisor = getCurrencyDivisor(data.currency);
    const priceSubunits = data.isFree ? 0n : BigInt(Math.round(Number(data.price || 0) * divisor));
    const discountSubunits = data.isFree ? 0n : (data.discount ? BigInt(Math.round(Number(data.discount) * divisor)) : 0n);
    const metadataObj = { ...(data.metadata || {}) };

    const product = await this.prisma.product.create({
      data: {
        id: generateId(),
        name: data.name,
        description: data.description,
        price: priceSubunits,
        currency: data.currency,
        imageUrl: data.imageUrl,
        taxCategory: data.taxCategory,
        pricingType: data.pricingType || 'SINGLE_PAYMENT',
        discount: discountSubunits,
        hasLicenseKey: !!data.hasLicenseKey,
        hasDigitalDelivery: !!data.hasDigitalDelivery,
        isTaxInclusive: !!data.isTaxInclusive,
        hasGithubAccess: !!data.hasGithubAccess,
        githubRepo: data.githubRepo || null,
        githubPermission: data.githubPermission || null,
        hasDiscordAccess: !!data.hasDiscordAccess,
        discordGuildId: data.discordGuildId || null,
        discordRoleId: data.discordRoleId || null,
        hasFramerAccess: !!data.hasFramerAccess,
        framerTemplateId: data.framerTemplateId || null,
        isFree: !!data.isFree,
        digitalLink: data.digitalLink,
        instructions: data.instructions,
        activationLimit:
          data.activationLimit !== undefined && data.activationLimit !== null
            ? parseInt(data.activationLimit.toString(), 10)
            : null,
        activationMessage: data.activationMessage,
        expiryHours: expiryHours,
        businessId: businessId,
        billingPeriod: data.billingPeriod ? Number(data.billingPeriod) : null,
        trialPeriodDays: data.trialPeriodDays
          ? Number(data.trialPeriodDays)
          : null,
        expirationDays: null,
        brandId: resolvedBrandId,
        statementDescriptor: data.statementDescriptor || null,
        payWhatYouWant: !!data.payWhatYouWant,
        metadata: metadataObj,
        customFields:
          data.customFields && Array.isArray(data.customFields)
            ? data.customFields.filter((f: any) => f.name?.trim())
            : [],
        stock: data.stock !== undefined ? parseInt(data.stock) : null,
        isListed: data.isListed !== undefined ? !!data.isListed : true,
      },
    });

    if (data.addons && Array.isArray(data.addons)) {
      const addonIds = data.addons.map((a: any) => a.productId).filter(Boolean);
      const existingProducts = await this.prisma.product.findMany({
        where: {
          OR: [
            { id: { in: addonIds } },
            { whopId: { in: addonIds } },
          ],
        },
        select: { id: true, whopId: true },
      });

      const idMap = new Map<string, string>();
      for (const p of existingProducts) {
        idMap.set(p.id, p.id);
        if (p.whopId) {
          idMap.set(p.whopId, p.id);
        }
      }

      const validAddons = data.addons.filter((addon: any) => idMap.has(addon.productId));
      await Promise.all(
        validAddons.map((addon: any) => {
          const resolvedId = idMap.get(addon.productId)!;
          return this.prisma.productAddon.create({
            data: {
              parentProductId: product.id,
              addonProductId: resolvedId,
              priceOverride: addon.priceOverride !== undefined && addon.priceOverride !== null ? BigInt(Math.round(Number(addon.priceOverride) * divisor)) : null,
              minQuantity: addon.minQuantity || 0,
              maxQuantity: addon.maxQuantity || null,
              isSeatAddon: addon.isSeatAddon !== undefined ? !!addon.isSeatAddon : false,
            },
          });
        }),
      );
    }

    if (data.fileIds && Array.isArray(data.fileIds)) {
      await Promise.all(
        data.fileIds.map((fileId: string) =>
          (this.prisma as any).productFile.create({
            data: { productId: product.id, fileId: fileId },
          }),
        ),
      );
    }

    if (data.entitlementIds && Array.isArray(data.entitlementIds)) {
      await Promise.all(
        data.entitlementIds.map((entitlementId: string) =>
          this.prisma.productEntitlement.create({
            data: { productId: product.id, entitlementId },
          }),
        ),
      );
    }

    if (data.productMeters && Array.isArray(data.productMeters)) {
      await Promise.all(
        data.productMeters.map((pm: any) =>
          this.prisma.productMeter.create({
            data: {
              productId: product.id,
              meterId: pm.meterId,
              pricePerUnit: Number(pm.pricePerUnit),
              freeThreshold: parseInt(pm.freeThreshold) || 0,
            },
          }),
        ),
      );
    }

    if (data.hasLicenseKey && data.licenseKey) {
      await this.prisma.license.upsert({
        where: { key: data.licenseKey },
        update: {
          productId: product.id,
          expiryHours: expiryHours,
        },
        create: {
          id: generateId('lic'),
          key: data.licenseKey,
          productId: product.id,
          status: 'ACTIVE',
          expiryHours: expiryHours,
        },
      });
    }

    await this.clearUserCache(userId);

    try {
      if (business.whopId && business.whopApiKey) {
        const whopOptions: any = { visibility: 'hidden' };
        if (product.statementDescriptor) {
          whopOptions.custom_statement_descriptor = product.statementDescriptor;
        }

        const whopProduct = await this.whopService.createProduct(
          business.whopId,
          data.name,
          business.whopApiKey,
          isLive,
          whopOptions,
        );

        if (whopProduct?.id) {
          if (data.isFree) {
            await this.prisma.product.update({
              where: { id: product.id },
              data: {
                whopId: whopProduct.id,
                whopRawResponse: whopProduct as any,
              },
            });
            (product as any).whopId = whopProduct.id;
            (product as any).whopRawResponse = whopProduct as any;
          } else {
            const planDetails = {
              title: product.name,
              planType: (product.pricingType === 'usage_based' ? 'renewal' : (product.pricingType === 'addon' ? 'one_time' : product.pricingType)) as 'renewal' | 'one_time',
              // data.price is float dollar from client request body (I-4: Whop API expects float dollar).
              // Do NOT divide by divisor here — data.price is already float dollar, not subunit cents.
              price: Number(data.price),
              currency: product.currency,
              billingPeriod: product.billingPeriod,
              trialPeriodDays: product.trialPeriodDays,
              expirationDays: product.expirationDays,
              description: product.description,
            };

            const whopPlan = await this.whopService.createPlan(
              business.whopId,
              whopProduct.id,
              business.whopApiKey,
              isLive,
              planDetails,
            );

            if (whopPlan?.id) {
              await this.prisma.plan.create({
                data: {
                  id: whopPlan.id,
                  productId: product.id,
                  title: product.name,
                  description: product.description,
                  price: product.price,
                  currency: product.currency,
                  planType: product.pricingType,
                  billingPeriod: product.billingPeriod,
                  trialPeriodDays: product.trialPeriodDays,
                  expirationDays: product.expirationDays,
                  status: 'ACTIVE',
                },
              });

              // Snapshot current ProductMeter to PlanMeter
              const currentMeters = await this.prisma.productMeter.findMany({
                where: { productId: product.id }
              });
              if (currentMeters.length > 0) {
                await Promise.all(
                  currentMeters.map(cm =>
                    this.prisma.planMeter.create({
                      data: {
                        planId: whopPlan.id,
                        meterId: cm.meterId,
                        pricePerUnit: cm.pricePerUnit,
                        freeThreshold: cm.freeThreshold
                      }
                    })
                  )
                );
              }

              await this.prisma.product.update({
                where: { id: product.id },
                data: {
                  whopId: whopProduct.id,
                  whopPlanId: whopPlan.id,
                  whopRawResponse: whopProduct as any,
                },
              });
              (product as any).whopId = whopProduct.id;
              (product as any).whopPlanId = whopPlan.id;
              (product as any).whopRawResponse = whopProduct as any;
            } else {
              await this.prisma.product.update({
                where: { id: product.id },
                data: {
                  whopId: whopProduct.id,
                  whopRawResponse: whopProduct as any,
                },
              });
              (product as any).whopId = whopProduct.id;
              (product as any).whopRawResponse = whopProduct as any;
            }
          }
        }
      }
    } catch (error: any) {
      console.error(`Failed to sync product to Whop: ${error.message}`);
      if (product?.id) {
        await this.prisma.product.delete({ where: { id: product.id } }).catch(() => { });
      }
      const cleanMsg = cleanWhopErrorMessage(error.message);
      throw new BadRequestException(cleanMsg);
    }

    await this.syncProductEntitlements(product.id);

    const { whopId, whopRawResponse, isPermanentlyDeleted, ...publicProduct } =
      product as any;
    if (whopId) {
      publicProduct.id = whopId;
    }
    if (business && business.whopId) {
      publicProduct.businessId = business.whopId;
    }
    return publicProduct;
  }

  async update(id: string, userId: string, businessId: string, data: any) {
    const isLive = process.env.NODE_ENV === 'production';
    data = data || {};
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ id }, { whopId: id }],
        businessId,
      },
    });
    if (!product) throw new NotFoundException('Product not found');

    const incomingIsFree = data.isFree !== undefined ? data.isFree : product.isFree;
    const incomingPricingType = data.pricingType !== undefined ? data.pricingType : product.pricingType;
    if (incomingIsFree && incomingPricingType !== 'one_time') {
      throw new BadRequestException('Free products must be one-time billing type.');
    }

    if (data.pricingType !== undefined) {
      if (!data.pricingType) {
        throw new BadRequestException('pricingType cannot be empty');
      }
      const validPricingTypes = ['usage_based', 'one_time', 'renewal', 'addon'];
      if (!validPricingTypes.includes(data.pricingType)) {
        throw new BadRequestException(
          `pricingType must be one of: ${validPricingTypes.join(', ')}`,
        );
      }
    }

    if (data.taxCategory !== undefined) {
      if (!data.taxCategory) {
        throw new BadRequestException('taxCategory cannot be empty');
      }
      const validTaxCategories = [
        'digital_products',
        'saas',
        'physical_products',
        'service',
      ];
      if (!validTaxCategories.includes(data.taxCategory)) {
        throw new BadRequestException(
          `taxCategory must be one of: ${validTaxCategories.join(', ')}`,
        );
      }
    }

    if (data.currency !== undefined) {
      if (!data.currency) {
        throw new BadRequestException('currency is required');
      }
    }

    const business = await this.prisma.business.findFirst({
      where: { id: businessId, userId },
      include: { storePages: true },
    });

    const activeStorePage = business?.storePages?.[0];

    let expiryHours: number | null = null;
    if (data.expiryValue && data.expiryValue !== '0') {
      const val = parseInt(data.expiryValue);
      const unit = data.expiryUnit || 'months';
      const unitToHours: any = {
        days: 24,
        weeks: 168,
        months: 720,
        years: 8760,
      };
      expiryHours = val * (unitToHours[unit] || 720);
    }

    const newPricingType = data.pricingType !== undefined ? data.pricingType : product.pricingType;

    const oldMetadata = { ...(product.metadata as any || {}) };

    const incomingMetadata = data.metadata !== undefined ? { ...(data.metadata || {}) } : null;

    const finalMetadata = incomingMetadata !== null ? incomingMetadata : oldMetadata;

    const currentCurrency = data.currency || product.currency;
    const finalIsFree = data.isFree !== undefined ? !!data.isFree : product.isFree;
    const divisor = getCurrencyDivisor(currentCurrency);
    const priceSubunits = finalIsFree ? 0n : (data.price !== undefined ? BigInt(Math.round(Number(data.price) * divisor)) : undefined);
    const discountSubunits = finalIsFree ? 0n : (data.discount !== undefined ? (data.discount !== null ? BigInt(Math.round(Number(data.discount) * divisor)) : null) : undefined);

    const updatedProduct = await this.prisma.product.update({
      where: { id: product.id },
      data: {
        name: data.name,
        description: data.description,
        price: priceSubunits,
        currency: data.currency,
        imageUrl: data.imageUrl,
        taxCategory: data.taxCategory,
        pricingType: data.pricingType,
        discount: discountSubunits,
        isFree: data.isFree !== undefined ? !!data.isFree : undefined,
        hasLicenseKey:
          data.hasLicenseKey !== undefined ? !!data.hasLicenseKey : undefined,
        hasDigitalDelivery:
          data.hasDigitalDelivery !== undefined
            ? !!data.hasDigitalDelivery
            : undefined,
        isTaxInclusive:
          data.isTaxInclusive !== undefined ? !!data.isTaxInclusive : undefined,
        hasGithubAccess:
          data.hasGithubAccess !== undefined ? !!data.hasGithubAccess : undefined,
        githubRepo:
          data.githubRepo !== undefined ? data.githubRepo : undefined,
        githubPermission:
          data.githubPermission !== undefined ? data.githubPermission : undefined,
        hasDiscordAccess:
          data.hasDiscordAccess !== undefined ? !!data.hasDiscordAccess : undefined,
        discordGuildId:
          data.discordGuildId !== undefined ? data.discordGuildId : undefined,
        discordRoleId:
          data.discordRoleId !== undefined ? data.discordRoleId : undefined,
        hasFramerAccess:
          data.hasFramerAccess !== undefined ? !!data.hasFramerAccess : undefined,
        framerTemplateId:
          data.framerTemplateId !== undefined ? data.framerTemplateId : undefined,
        digitalLink: data.digitalLink,
        instructions: data.instructions,
        activationLimit:
          data.hasLicenseKey === false
            ? null
            : data.activationLimit !== undefined
              ? data.activationLimit !== null && data.activationLimit !== ''
                ? parseInt(data.activationLimit.toString(), 10)
                : null
              : undefined,
        activationMessage:
          data.hasLicenseKey === false ? null : data.activationMessage,
        expiryHours: data.hasLicenseKey === false ? null : expiryHours,
        billingPeriod:
          newPricingType === 'one_time'
            ? null
            : data.billingPeriod !== undefined
              ? data.billingPeriod
                ? Number(data.billingPeriod)
                : null
              : undefined,
        trialPeriodDays:
          (newPricingType === 'one_time' || newPricingType === 'usage_based')
            ? null
            : data.trialPeriodDays !== undefined
              ? data.trialPeriodDays
                ? Number(data.trialPeriodDays)
                : null
              : undefined,
        expirationDays: null,
        brandId: data.brandId !== undefined ? data.brandId : undefined,
        statementDescriptor:
          data.statementDescriptor !== undefined
            ? data.statementDescriptor
            : undefined,
        payWhatYouWant:
          data.payWhatYouWant !== undefined ? !!data.payWhatYouWant : undefined,
        metadata: finalMetadata,
        customFields:
          data.customFields !== undefined
            ? Array.isArray(data.customFields)
              ? data.customFields.filter((f: any) => f.name?.trim())
              : []
            : undefined,
        stock:
          data.stock !== undefined
            ? data.stock === null
              ? null
              : parseInt(data.stock)
            : undefined,
        isListed: data.isListed !== undefined ? !!data.isListed : undefined,
      },
    });

    if (newPricingType !== 'renewal') {
      await this.prisma.productAddon.deleteMany({
        where: { parentProductId: product.id },
      });
    } else if (data.addons !== undefined) {
      await this.prisma.productAddon.deleteMany({
        where: { parentProductId: product.id },
      });
      if (Array.isArray(data.addons)) {
        const addonIds = data.addons.map((a: any) => a.productId).filter(Boolean);
        const existingProducts = await this.prisma.product.findMany({
          where: {
            OR: [
              { id: { in: addonIds } },
              { whopId: { in: addonIds } },
            ],
          },
          select: { id: true, whopId: true },
        });

        const idMap = new Map<string, string>();
        for (const p of existingProducts) {
          idMap.set(p.id, p.id);
          if (p.whopId) {
            idMap.set(p.whopId, p.id);
          }
        }

        const validAddons = data.addons.filter((addon: any) => idMap.has(addon.productId));
        await Promise.all(
          validAddons.map((addon: any) => {
            const resolvedId = idMap.get(addon.productId)!;
            return this.prisma.productAddon.create({
              data: {
                parentProductId: product.id,
                addonProductId: resolvedId,
                priceOverride: addon.priceOverride !== undefined && addon.priceOverride !== null ? BigInt(Math.round(Number(addon.priceOverride) * divisor)) : null,
                minQuantity: addon.minQuantity || 0,
                maxQuantity: addon.maxQuantity || null,
                isSeatAddon: addon.isSeatAddon !== undefined ? !!addon.isSeatAddon : false,
              },
            });
          }),
        );
      }
    }

    if (data.fileIds && Array.isArray(data.fileIds)) {
      await (this.prisma as any).productFile.deleteMany({
        where: { productId: product.id },
      });
      await Promise.all(
        data.fileIds.map((fileId: string) =>
          (this.prisma as any).productFile.create({
            data: { productId: product.id, fileId: fileId },
          }),
        ),
      );
    }

    if (data.entitlementIds && Array.isArray(data.entitlementIds)) {
      await this.prisma.productEntitlement.deleteMany({
        where: { productId: product.id },
      });
      await Promise.all(
        data.entitlementIds.map((entitlementId: string) =>
          this.prisma.productEntitlement.create({
            data: { productId: product.id, entitlementId },
          }),
        ),
      );
    }

    let metersChanged = false;
    if (newPricingType === 'usage_based' && data.productMeters && Array.isArray(data.productMeters)) {
      const existingProductMeters = await this.prisma.productMeter.findMany({
        where: { productId: product.id }
      });
      if (existingProductMeters.length !== data.productMeters.length) {
        metersChanged = true;
      } else {
        for (const newMeter of data.productMeters) {
          const matched = existingProductMeters.find(em => em.meterId === newMeter.meterId);
          if (!matched) {
            metersChanged = true;
            break;
          }
          if (Number(matched.pricePerUnit) !== Number(newMeter.pricePerUnit) ||
            Number(matched.freeThreshold) !== Number(newMeter.freeThreshold)) {
            metersChanged = true;
            break;
          }
        }
      }
    } else if (product.pricingType === 'usage_based' && newPricingType !== 'usage_based') {
      metersChanged = true;
    }

    if (newPricingType === 'usage_based' && data.productMeters && Array.isArray(data.productMeters)) {
      await this.prisma.productMeter.deleteMany({
        where: { productId: product.id },
      });
      await Promise.all(
        data.productMeters.map((pm: any) =>
          this.prisma.productMeter.create({
            data: {
              productId: product.id,
              meterId: pm.meterId,
              pricePerUnit: Number(pm.pricePerUnit),
              freeThreshold: Number(pm.freeThreshold),
            },
          }),
        ),
      );
    } else if (newPricingType !== 'usage_based') {
      await this.prisma.productMeter.deleteMany({
        where: { productId: product.id },
      });
    }

    if (data.hasLicenseKey && data.licenseKey) {
      await this.prisma.license.upsert({
        where: { key: data.licenseKey },
        update: { productId: product.id, expiryHours: expiryHours },
        create: {
          id: generateId('lic'),
          key: data.licenseKey,
          productId: product.id,
          status: 'ACTIVE',
          expiryHours: expiryHours,
        },
      });
    }

    await this.clearUserCache(userId);

    try {
      if (updatedProduct.whopId && business?.whopApiKey) {
        const nameChanged = product.name !== updatedProduct.name;
        const sdChanged =
          product.statementDescriptor !== updatedProduct.statementDescriptor;

        if (nameChanged || sdChanged) {
          const updateOptions: any = {};
          if (updatedProduct.statementDescriptor) {
            updateOptions.custom_statement_descriptor =
              updatedProduct.statementDescriptor;
          } else {
            updateOptions.custom_statement_descriptor = null;
          }
          await this.whopService.updateProduct(
            updatedProduct.whopId,
            updatedProduct.name,
            business.whopApiKey,
            isLive,
            updateOptions,
          );
        }

        if (!updatedProduct.isFree) {
          // Plan Grandfathering Logic:
          const priceChanged = product.price.toString() !== updatedProduct.price.toString();
          const billingPeriodChanged = product.billingPeriod !== updatedProduct.billingPeriod;
          const pricingTypeChanged = product.pricingType !== updatedProduct.pricingType;
          const trialPeriodDaysChanged = product.trialPeriodDays !== updatedProduct.trialPeriodDays;
          const expirationDaysChanged = product.expirationDays !== updatedProduct.expirationDays;
          const currencyChanged = product.currency !== updatedProduct.currency;
          const descriptionChanged = product.description !== updatedProduct.description;

          const anyBillingChanged =
            priceChanged ||
            billingPeriodChanged ||
            pricingTypeChanged ||
            trialPeriodDaysChanged ||
            expirationDaysChanged ||
            currencyChanged ||
            metersChanged;

          const activePlan = product.whopPlanId
            ? await this.prisma.plan.findUnique({
              where: { id: product.whopPlanId },
            })
            : null;
          const hasPurchases = !!(activePlan as any)?.lastMembershipId;

          if (!product.whopPlanId) {
            // 1. Create a new Whop Plan if none exists
            const planDetails = {
              title: updatedProduct.name,
              planType: (updatedProduct.pricingType === 'usage_based' ? 'renewal' : (updatedProduct.pricingType === 'addon' ? 'one_time' : updatedProduct.pricingType)) as 'renewal' | 'one_time',
              price: data.price !== undefined ? Number(data.price) : Number(updatedProduct.price) / divisor,
              currency: updatedProduct.currency,
              billingPeriod: updatedProduct.billingPeriod,
              trialPeriodDays: updatedProduct.trialPeriodDays,
              expirationDays: updatedProduct.expirationDays,
              description: updatedProduct.description,
            };

            const newWhopPlan = await this.whopService.createPlan(
              business.whopId,
              updatedProduct.whopId,
              business.whopApiKey,
              isLive,
              planDetails,
            );

            if (newWhopPlan?.id) {
              await this.prisma.plan.create({
                data: {
                  id: newWhopPlan.id,
                  productId: updatedProduct.id,
                  title: updatedProduct.name,
                  description: updatedProduct.description,
                  price: updatedProduct.price,
                  currency: updatedProduct.currency,
                  planType: updatedProduct.pricingType,
                  billingPeriod: updatedProduct.billingPeriod,
                  trialPeriodDays: updatedProduct.trialPeriodDays,
                  expirationDays: updatedProduct.expirationDays,
                  status: 'ACTIVE',
                },
              });

              // Snapshot current ProductMeter to PlanMeter
              const currentMeters = await this.prisma.productMeter.findMany({
                where: { productId: updatedProduct.id }
              });
              if (currentMeters.length > 0) {
                await Promise.all(
                  currentMeters.map(cm =>
                    this.prisma.planMeter.create({
                      data: {
                        planId: newWhopPlan.id,
                        meterId: cm.meterId,
                        pricePerUnit: cm.pricePerUnit,
                        freeThreshold: cm.freeThreshold
                      }
                    })
                  )
                );
              }

              await this.prisma.product.update({
                where: { id: updatedProduct.id },
                data: { whopPlanId: newWhopPlan.id },
              });
              (updatedProduct as any).whopPlanId = newWhopPlan.id;
            }
          } else if (anyBillingChanged) {
            if (hasPurchases) {
              // Grandfathering: Archive old plan and create a new one
              try {
                await this.whopService.updatePlan(
                  product.whopPlanId,
                  business.whopApiKey,
                  isLive,
                  { visibility: 'archived' },
                );
                await this.prisma.plan.update({
                  where: { id: product.whopPlanId },
                  data: { status: 'ARCHIVED' },
                });
              } catch (err: any) {
                console.error(`Failed to archive old Whop plan ${product.whopPlanId}: ${err.message}`);
              }

              const planDetails = {
                title: updatedProduct.name,
                planType: (updatedProduct.pricingType === 'usage_based' ? 'renewal' : (updatedProduct.pricingType === 'addon' ? 'one_time' : updatedProduct.pricingType)) as 'renewal' | 'one_time',
                price: data.price !== undefined ? Number(data.price) : Number(updatedProduct.price) / divisor,
                currency: updatedProduct.currency,
                billingPeriod: updatedProduct.billingPeriod,
                trialPeriodDays: updatedProduct.trialPeriodDays,
                expirationDays: updatedProduct.expirationDays,
                description: updatedProduct.description,
              };

              const newWhopPlan = await this.whopService.createPlan(
                business.whopId,
                updatedProduct.whopId,
                business.whopApiKey,
                isLive,
                planDetails,
              );

              if (newWhopPlan?.id) {
                await this.prisma.plan.create({
                  data: {
                    id: newWhopPlan.id,
                    productId: updatedProduct.id,
                    title: updatedProduct.name,
                    description: updatedProduct.description,
                    price: updatedProduct.price,
                    currency: updatedProduct.currency,
                    planType: updatedProduct.pricingType,
                    billingPeriod: updatedProduct.billingPeriod,
                    trialPeriodDays: updatedProduct.trialPeriodDays,
                    expirationDays: updatedProduct.expirationDays,
                    status: 'ACTIVE',
                  },
                });

                // Snapshot current ProductMeter to PlanMeter
                const currentMeters = await this.prisma.productMeter.findMany({
                  where: { productId: updatedProduct.id }
                });
                if (currentMeters.length > 0) {
                  await Promise.all(
                    currentMeters.map(cm =>
                      this.prisma.planMeter.create({
                        data: {
                          planId: newWhopPlan.id,
                          meterId: cm.meterId,
                          pricePerUnit: cm.pricePerUnit,
                          freeThreshold: cm.freeThreshold
                        }
                      })
                    )
                  );
                }

                await this.prisma.product.update({
                  where: { id: updatedProduct.id },
                  data: { whopPlanId: newWhopPlan.id },
                });
                (updatedProduct as any).whopPlanId = newWhopPlan.id;
              }
            } else {
              // No purchases yet: update the existing Whop plan directly
              const planDetails = {
                title: updatedProduct.name,
                planType: (updatedProduct.pricingType === 'usage_based' ? 'renewal' : (updatedProduct.pricingType === 'addon' ? 'one_time' : updatedProduct.pricingType)) as 'renewal' | 'one_time',
                price: data.price !== undefined ? Number(data.price) : Number(updatedProduct.price) / divisor,
                currency: updatedProduct.currency,
                billingPeriod: updatedProduct.billingPeriod,
                trialPeriodDays: updatedProduct.trialPeriodDays,
                expirationDays: updatedProduct.expirationDays,
                description: updatedProduct.description,
              };

              try {
                await this.whopService.updatePlan(
                  product.whopPlanId!,
                  business.whopApiKey,
                  isLive,
                  planDetails,
                );

                await this.prisma.plan.update({
                  where: { id: product.whopPlanId! },
                  data: {
                    title: updatedProduct.name,
                    description: updatedProduct.description,
                    price: updatedProduct.price,
                    currency: updatedProduct.currency,
                    planType: updatedProduct.pricingType,
                    billingPeriod: updatedProduct.billingPeriod,
                    trialPeriodDays: updatedProduct.trialPeriodDays,
                    expirationDays: updatedProduct.expirationDays,
                  },
                });

                // Update PlanMeter snapshots
                await this.prisma.planMeter.deleteMany({
                  where: { planId: product.whopPlanId! },
                });

                const currentMeters = await this.prisma.productMeter.findMany({
                  where: { productId: updatedProduct.id }
                });
                if (currentMeters.length > 0) {
                  await Promise.all(
                    currentMeters.map(cm =>
                      this.prisma.planMeter.create({
                        data: {
                          planId: product.whopPlanId!,
                          meterId: cm.meterId,
                          pricePerUnit: cm.pricePerUnit,
                          freeThreshold: cm.freeThreshold
                        }
                      })
                    )
                  );
                }
              } catch (err: any) {
                console.error(`Failed to update Whop plan ${product.whopPlanId} directly: ${err.message}`);
              }
            }
          } else {
            // If no billing changes but name or description changed, update the active plan
            if (nameChanged || descriptionChanged) {
              const planUpdate: any = {};
              if (nameChanged) planUpdate.title = updatedProduct.name;
              if (descriptionChanged) planUpdate.description = updatedProduct.description;

              try {
                await this.whopService.updatePlan(
                  product.whopPlanId,
                  business.whopApiKey,
                  isLive,
                  planUpdate,
                );
                await this.prisma.plan.update({
                  where: { id: product.whopPlanId },
                  data: {
                    title: updatedProduct.name,
                    description: updatedProduct.description,
                  },
                });
              } catch (err: any) {
                console.error(`Failed to update Whop plan ${product.whopPlanId}: ${err.message}`);
              }
            }
          }
        }
      }
    } catch (error: any) {
      console.error(`Failed to sync product update to Whop: ${error.message}`);
      const cleanMsg = cleanWhopErrorMessage(error.message);
      throw new BadRequestException(cleanMsg);
    }

    await this.syncProductEntitlements(updatedProduct.id);

    const { whopId, whopRawResponse, isPermanentlyDeleted, ...publicProduct } =
      updatedProduct as any;
    if (whopId) {
      publicProduct.id = whopId;
    }
    if (business && business.whopId) {
      publicProduct.businessId = business.whopId;
    }
    return publicProduct;
  }

  async remove(id: string, userId: string, businessId: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ id }, { whopId: id }],
        businessId,
      },
    });
    if (!product) throw new NotFoundException('Product not found');

    await this.prisma.product.update({
      where: { id: product.id },
      data: { status: 'ARCHIVED' },
    });
    await this.clearUserCache(userId);
    return { message: 'Product archived successfully' };
  }

  async duplicate(id: string, userId: string, businessId: string) {
    const original = await this.productQuery.findOne(
      id,
      businessId,
    );
    const {
      id: _,
      createdAt: __,
      updatedAt: ___,
      productFiles,
      licenses,
      entitlements,
      entitlementIds,
      ...rest
    } = original;
    const newName = `${rest.name} (Copy)`;
    const fileIds = productFiles
      ? productFiles.map((pf: any) => pf.fileId)
      : [];
    const licenseKey = licenses && licenses.length > 0 ? licenses[0].key : null;

    const divisor = getCurrencyDivisor(rest.currency);
    const standardPrice = rest.price !== undefined ? Number(rest.price) / divisor : undefined;
    const standardDiscount = rest.discount !== undefined ? (rest.discount !== null ? Number(rest.discount) / divisor : null) : undefined;

    return this.create(userId, businessId, {
      ...rest,
      name: newName,
      price: standardPrice,
      discount: standardDiscount,
      fileIds,
      licenseKey,
      entitlementIds,
    });
  }

  async unarchive(id: string, userId: string, businessId: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ id }, { whopId: id }],
        businessId,
      },
    });
    if (!product) throw new NotFoundException('Product not found');

    await this.prisma.product.update({
      where: { id: product.id },
      data: { status: 'ACTIVE' },
    });
    await this.clearUserCache(userId);
    return { message: 'Product unarchived successfully' };
  }

  private async syncProductEntitlements(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: {
        framerTemplate: true,
      },
    });
    if (!product) return;

    const syncType = async (
      type: string,
      isEnabled: boolean,
      name: string,
      fields: any,
    ) => {
      // Find existing product entitlement link for this product and type
      const existingLink = await this.prisma.productEntitlement.findFirst({
        where: {
          productId: product.id,
          entitlement: {
            type,
          },
        },
        include: {
          entitlement: true,
        },
      });

      if (isEnabled) {
        if (existingLink) {
          // Update the entitlement
          await this.prisma.entitlement.update({
            where: { id: existingLink.entitlementId },
            data: {
              name,
              status: 'ACTIVE',
              ...fields,
            },
          });
        } else {
          // Create new entitlement
          const entitlementId = generateId('ent');
          await this.prisma.entitlement.create({
            data: {
              id: entitlementId,
              businessId: product.businessId,
              name,
              type,
              status: 'ACTIVE',
              ...fields,
            },
          });
          // Link it
          await this.prisma.productEntitlement.create({
            data: {
              productId: product.id,
              entitlementId,
            },
          });
        }
      } else {
        if (existingLink) {
          // Delete link
          await this.prisma.productEntitlement.delete({
            where: {
              productId_entitlementId: {
                productId: product.id,
                entitlementId: existingLink.entitlementId,
              },
            },
          });
          // Check if entitlement is linked to other products, if not, delete it
          const otherLinks = await this.prisma.productEntitlement.count({
            where: { entitlementId: existingLink.entitlementId },
          });
          if (otherLinks === 0) {
            await this.prisma.entitlement.delete({
              where: { id: existingLink.entitlementId },
            });
          }
        }
      }
    };

    // 1. GITHUB
    await syncType(
      'GITHUB',
      product.hasGithubAccess,
      `GitHub - ${product.githubRepo || 'Access'}`,
      {
        githubRepo: product.githubRepo,
        githubPermission: product.githubPermission,
      },
    );

    // 2. DISCORD
    await syncType(
      'DISCORD',
      product.hasDiscordAccess,
      `Discord - Role ${product.discordRoleId || 'Access'}`,
      {
        discordGuildId: product.discordGuildId,
        discordRoleId: product.discordRoleId,
      },
    );

    // 3. FRAMER
    await syncType(
      'FRAMER',
      product.hasFramerAccess,
      product.framerTemplate ? `Framer - ${product.framerTemplate.name}` : 'Framer Template',
      {
        framerTemplateId: product.framerTemplateId,
      },
    );

    // 4. LICENSE
    const productLicense = await this.prisma.license.findFirst({
      where: { productId: product.id },
    });
    await syncType(
      'LICENSE',
      product.hasLicenseKey,
      'License Key',
      {
        licenseKey: productLicense?.key || null,
        activationLimit: product.activationLimit,
        activationMessage: product.activationMessage,
        expiryHours: product.expiryHours,
      },
    );

    // 5. DIGITAL
    await syncType(
      'DIGITAL',
      product.hasDigitalDelivery,
      'Digital Download',
      {
        digitalLink: product.digitalLink,
        instructions: product.instructions,
      },
    );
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
            .catch(() => { });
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
        .catch(() => { });
    } catch (e) { }
  }
}

