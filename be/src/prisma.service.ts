import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { encrypt, decrypt } from './utils/crypto';
import { uuidv7 } from 'uuidv7';
import { requestContextStorage } from './utils/request-context';

const UUID_V7_MODELS = [
  'User',
  'Business',
  'CommunityPost',
  'ChatMessage',
  'StorePage',
  'License',
  'LicenseInstance',
  'Payment',
  'Refund',
  'Dispute',
  'Collection',
  'CollectionProduct',
  'CheckoutLink',
  'Discount',
  'Brand',
  'CurrencyRate',
  'DigitalFile',
  'Checkout',
  'BalanceTransaction',
  'Withdrawal',
  'Customer',
  'CustomerInvite',
  'AuditLog',
  'ProductMeter',
];

const AUDIT_WHITELIST = [
  // Stage 1: Auth & Identity
  'User',
  'Business',
  'Team',
  'TeamMember',
  
  // Stage 2: Product & Catalog
  'Product',
  'Plan',
  'ProductAddon',
  'Collection',
  'CollectionProduct',
  'Brand',
  'DigitalFile',
  'ProductFile',
  
  // Stage 3: Customer & License
  'Customer',
  'CustomerInvite',
  'License',
  'LicenseInstance',
  'Membership',
  
  // Stage 4: Payment & Billing
  'Payment',
  'Refund',
  'Dispute',
  'Checkout',
  'CheckoutLink',
  'Discount',
  'Withdrawal',
  'BalanceTransaction',
  'CommissionLedger',
  'AffiliateProgram',
  'AffiliateConnection',
  'AffiliateLedger',
  
  // Stage 5: Support & Operations
  'Ticket',
  'TicketMessage',
  'TicketAttachment',
  'ChatMessage',
  'CommunityPost',
  'CommunityPostReport',
  'Meter',
  'ApiKey',
  'NotificationEmail',
  'NotificationPreference',
  'RecoverySetting',
  'RecoveryEmailTemplate',
];

const getModelProp = (model: string) => {
  return model.charAt(0).toLowerCase() + model.slice(1);
};

const getEntityId = (model: string, record: any): string | undefined => {
  if (!record) return undefined;
  if (record.id) return String(record.id);
  if (model === 'ProductFile') {
    return `${record.productId}_${record.fileId}`;
  }
  if (model === 'CollectionProduct') {
    return `${record.collectionId}_${record.productId}`;
  }
  return undefined;
};

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super();
    const baseClient = this;

    const logEvent = async (
      model: string,
      action: 'CREATE' | 'UPDATE' | 'DELETE',
      entityId: string | undefined,
      oldData: any,
      newData: any,
    ) => {
      if (!AUDIT_WHITELIST.includes(model)) return;
      if (!entityId) return;

      const context = requestContextStorage.getStore();

      const safeJsonSerialize = (obj: any): any => {
        if (obj === null || obj === undefined) return null;
        const replacer = (key: string, value: any) => {
          if (typeof value === 'bigint') {
            const num = Number(value);
            return Number.isSafeInteger(num) ? num : value.toString();
          }
          return value;
        };
        return JSON.parse(JSON.stringify(obj, replacer));
      };

      // Redact sensitive credentials to preserve compliance and security
      const redact = (data: any) => {
        if (!data) return null;
        const copy = safeJsonSerialize(data);
        const sensitiveKeys = ['encryptedKey', 'whopApiKey', 'whopWebhookSecret', 'secretHash', 'encryptedSecret'];
        for (const key of sensitiveKeys) {
          if (key in copy) {
            copy[key] = '[REDACTED]';
          }
        }
        return copy;
      };

      const cleanOld = redact(oldData);
      const cleanNew = redact(newData);

      try {
        // Write the event log using the baseClient directly.
        // This completely bypasses the extended client hooks to avoid recursion.
        // All dates are stored as UTC natively.
        await baseClient.eventLog.create({
          data: {
            entityType: model,
            entityId: String(entityId),
            action,
            oldData: cleanOld,
            newData: cleanNew,
            userId: context?.userId || null,
            businessId: context?.businessId || null,
            ipAddress: context?.ipAddress || null,
            userAgent: context?.userAgent || null,
          },
        });
      } catch (err) {
        console.error(`[EventLog Error] Failed to write event log for ${model}:${action}`, err);
      }
    };

    const extended = this.$extends({
      query: {
        $allModels: {
          async create({ model, args, query }) {
            if (UUID_V7_MODELS.includes(model)) {
              const data = args.data as any;
              if (data && !data.id) {
                data.id = uuidv7();
              }
            }
            const result = await query(args);
            if (AUDIT_WHITELIST.includes(model) && result) {
              const entityId = getEntityId(model, result);
              await logEvent(model, 'CREATE', entityId, null, result);
            }
            return result;
          },
          async createMany({ model, args, query }) {
            if (UUID_V7_MODELS.includes(model)) {
              const data = args.data as any;
              if (data) {
                if (Array.isArray(data)) {
                  args.data = data.map((item: any) => {
                    if (!item.id) {
                      return { ...item, id: uuidv7() };
                    }
                    return item;
                  }) as any;
                } else if (
                  typeof data === 'object' &&
                  data !== null &&
                  !data.id
                ) {
                  data.id = uuidv7();
                }
              }
            }
            const result = await query(args);
            if (AUDIT_WHITELIST.includes(model) && args.data && Array.isArray(args.data)) {
              for (const record of args.data) {
                const entityId = getEntityId(model, record);
                await logEvent(model, 'CREATE', entityId, null, record);
              }
            }
            return result;
          },
          async update({ model, args, query }) {
            let oldRecord: any = null;
            if (AUDIT_WHITELIST.includes(model)) {
              try {
                const prop = getModelProp(model);
                oldRecord = await (baseClient as any)[prop].findUnique({
                  where: args.where,
                });
              } catch (e) {
                console.error(`Failed to fetch old record for update on ${model}`, e);
              }
            }
            const result = await query(args);
            if (AUDIT_WHITELIST.includes(model) && result) {
              const entityId = getEntityId(model, result);
              await logEvent(model, 'UPDATE', entityId, oldRecord, result);
            }
            return result;
          },
          async updateMany({ model, args, query }) {
            let oldRecords: any[] = [];
            if (AUDIT_WHITELIST.includes(model)) {
              try {
                const prop = getModelProp(model);
                oldRecords = await (baseClient as any)[prop].findMany({
                  where: args.where || {},
                });
              } catch (e) {
                console.error(`Failed to fetch old records for updateMany on ${model}`, e);
              }
            }
            const result = await query(args);
            if (AUDIT_WHITELIST.includes(model) && oldRecords.length > 0) {
              try {
                const prop = getModelProp(model);
                const ids = oldRecords.map((r) => r.id).filter(Boolean);
                if (ids.length > 0) {
                  const newRecords = await (baseClient as any)[prop].findMany({
                    where: { id: { in: ids } },
                  });
                  for (const oldRec of oldRecords) {
                    const newRec = newRecords.find((r: any) => r.id === oldRec.id);
                    const entityId = getEntityId(model, oldRec);
                    await logEvent(model, 'UPDATE', entityId, oldRec, newRec || null);
                  }
                }
              } catch (e) {
                console.error(`Failed to log updateMany events for ${model}`, e);
              }
            }
            return result;
          },
          async delete({ model, args, query }) {
            let oldRecord: any = null;
            if (AUDIT_WHITELIST.includes(model)) {
              try {
                const prop = getModelProp(model);
                oldRecord = await (baseClient as any)[prop].findUnique({
                  where: args.where,
                });
              } catch (e) {
                console.error(`Failed to fetch old record for delete on ${model}`, e);
              }
            }
            const result = await query(args);
            if (AUDIT_WHITELIST.includes(model)) {
              const entityId = getEntityId(model, oldRecord || result);
              await logEvent(model, 'DELETE', entityId, oldRecord || result, null);
            }
            return result;
          },
          async deleteMany({ model, args, query }) {
            let oldRecords: any[] = [];
            if (AUDIT_WHITELIST.includes(model)) {
              try {
                const prop = getModelProp(model);
                oldRecords = await (baseClient as any)[prop].findMany({
                  where: args.where || {},
                });
              } catch (e) {
                console.error(`Failed to fetch old records for deleteMany on ${model}`, e);
              }
            }
            const result = await query(args);
            if (AUDIT_WHITELIST.includes(model) && oldRecords.length > 0) {
              for (const oldRec of oldRecords) {
                const entityId = getEntityId(model, oldRec);
                await logEvent(model, 'DELETE', entityId, oldRec, null);
              }
            }
            return result;
          },
          async upsert({ model, args, query }) {
            if (UUID_V7_MODELS.includes(model)) {
              const create = args.create as any;
              if (create && !create.id) {
                create.id = uuidv7();
              }
            }
            let oldRecord: any = null;
            let isUpdate = false;
            if (AUDIT_WHITELIST.includes(model)) {
              try {
                const prop = getModelProp(model);
                oldRecord = await (baseClient as any)[prop].findUnique({
                  where: args.where,
                });
                if (oldRecord) {
                  isUpdate = true;
                }
              } catch (e) {
                // assume create
              }
            }
            const result = await query(args);
            if (AUDIT_WHITELIST.includes(model) && result) {
              const entityId = getEntityId(model, result);
              await logEvent(
                model,
                isUpdate ? 'UPDATE' : 'CREATE',
                entityId,
                oldRecord,
                result,
              );
            }
            return result;
          },
        },
        business: {
          async create({ args, query }) {
            if (args.data) {
              if (typeof args.data.whopApiKey === 'string') {
                args.data.whopApiKey = encrypt(args.data.whopApiKey);
              }
              if (typeof args.data.whopWebhookSecret === 'string') {
                args.data.whopWebhookSecret = encrypt(
                  args.data.whopWebhookSecret,
                );
              }
            }
            return query(args);
          },
          async update({ args, query }) {
            if (args.data) {
              if (typeof args.data.whopApiKey === 'string') {
                args.data.whopApiKey = encrypt(args.data.whopApiKey);
              }
              if (typeof args.data.whopWebhookSecret === 'string') {
                args.data.whopWebhookSecret = encrypt(
                  args.data.whopWebhookSecret,
                );
              }
            }
            return query(args);
          },
          async upsert({ args, query }) {
            if (args.create) {
              if (typeof args.create.whopApiKey === 'string') {
                args.create.whopApiKey = encrypt(args.create.whopApiKey);
              }
              if (typeof args.create.whopWebhookSecret === 'string') {
                args.create.whopWebhookSecret = encrypt(
                  args.create.whopWebhookSecret,
                );
              }
            }
            if (args.update) {
              if (typeof args.update.whopApiKey === 'string') {
                args.update.whopApiKey = encrypt(args.update.whopApiKey);
              }
              if (typeof args.update.whopWebhookSecret === 'string') {
                args.update.whopWebhookSecret = encrypt(
                  args.update.whopWebhookSecret,
                );
              }
            }
            return query(args);
          },
          async updateMany({ args, query }) {
            if (args.data) {
              if (typeof args.data.whopApiKey === 'string') {
                args.data.whopApiKey = encrypt(args.data.whopApiKey);
              }
              if (typeof args.data.whopWebhookSecret === 'string') {
                args.data.whopWebhookSecret = encrypt(
                  args.data.whopWebhookSecret,
                );
              }
            }
            return query(args);
          },
        },
      },
      result: {
        business: {
          whopApiKey: {
            needs: { whopApiKey: true },
            compute(business) {
              return decrypt(business.whopApiKey);
            },
          },
          whopWebhookSecret: {
            needs: { whopWebhookSecret: true },
            compute(business) {
              return decrypt(business.whopWebhookSecret);
            },
          },
        },
      },
    });

    return new Proxy(this, {
      get: (target, prop, receiver) => {
        const val = Reflect.get(extended, prop);
        if (typeof val === 'function') {
          return val.bind(extended);
        }
        return val;
      },
    }) as any;
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
