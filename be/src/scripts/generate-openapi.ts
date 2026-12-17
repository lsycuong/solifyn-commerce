import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import {
  processLicensesAndDownloads,
  replaceUUIDWithID,
} from './openapi/license-download-processor';
import { processProductsAndDiscounts } from './openapi/product-discount-processor';
import { processPaymentsAndOrders } from './openapi/payment-processor';
import { processDisputesPayoutsAndUsers } from './openapi/dispute-payout-user-processor';
import { processMeters } from './openapi/meters-processor';
import { processSubscriptions } from './openapi/subscription-processor';
import {
  buildWebhookDefinitions,
  paymentWebhookSchema,
  refundWebhookSchema,
  disputeWebhookSchema,
  subscriptionSchema,
  entitlementGrantWebhookSchema,
} from './openapi/webhook-definitions';
import getTsSamples from './openapi/code-samples/typescript';
import getPySamples from './openapi/code-samples/python';
import getPhpSamples from './openapi/code-samples/php';
import getGoSamples from './openapi/code-samples/go';
import getJavaSamples from './openapi/code-samples/java';
import getRubySamples from './openapi/code-samples/ruby';
import getCsharpSamples from './openapi/code-samples/csharp';
import getKotlinSamples from './openapi/code-samples/kotlin';

async function generate() {
  console.log('[Start] Booting NestJS context...');

  // 1. Bootstrap NestJS App context without starting HTTP server
  const app = await NestFactory.create(AppModule, { logger: false });

  console.log('[Build] Creating Swagger blueprint...');

  // 2. Build Swagger config
  const config = new DocumentBuilder()
    .setTitle('Solifyn API')
    .setDescription(
      'Welcome to the Solifyn API Reference. Leverage our secure endpoints to manage products and issue, validate, and manage software license keys programmatically.',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'API Key',
        description:
          'Authenticate requests using your standard bearer API key (e.g. `YOUR_API_KEY`).',
      },
      'ApiKeyAuth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  console.log('Generated Swagger Paths:', Object.keys(document.paths));
  console.log('[Transform] Transforming metadata and operations...');

  // 3. Transform the generated OpenAPI document
  const transformed: any = {
    openapi: '3.1.0',
    info: {
      ...document.info,
      summary: 'Secure & Global Business Infrastructure for Payments & Billing',
    },
    servers: [
      {
        url: 'https://api.solifyn.com',
        description: 'Live environment',
      },
      {
        url: 'https://sandbox-api.solifyn.com',
        description: 'Test environment',
      },
    ],
    paths: {},
    components: document.components || {},
  };

  // Enforce components has ApiKeyAuth security scheme mapped properly
  transformed.components.securitySchemes = {
    ApiKeyAuth: {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'API Key',
      description:
        'Authenticate requests using your standard bearer API key (e.g. `YOUR_API_KEY`).',
    },
  };

  // Convert paths and operationIds
  for (const [pathKey, pathItem] of Object.entries(document.paths)) {
    // Skip dev/internal/upload and JWT business/team/recovery settings routes
    // Also skip internal JWT routes: affiliate, billing, chat, business, community, partner, ticket, user, payout
    if (
      pathKey === '/' ||
      pathKey === '/upload' ||
      pathKey.includes('auth') ||
      pathKey.includes('customer-portal') ||
      pathKey.includes('/duplicate') ||
      pathKey.includes('business') ||
      pathKey.includes('team') ||
      pathKey.includes('recovery') ||
      pathKey.includes('notification-emails') ||
      pathKey.includes('affiliate') ||
      pathKey.includes('billing') ||
      pathKey.includes('chat') ||
      pathKey.includes('community') ||
      pathKey.includes('partner') ||
      pathKey.includes('ticket') ||
      pathKey.includes('user') ||
      pathKey.includes('payout') ||
      (pathKey.includes('/github') && (pathKey.includes('/callback') || pathKey.includes('/oauth'))) ||
      (pathKey.includes('/discord') && (pathKey.includes('/callback') || pathKey.includes('/oauth'))) ||
      pathKey.includes('framer/remix') ||
      (pathKey.endsWith('/') && pathKey !== '/') ||
      (pathKey.includes('/collections') &&
        (pathKey.includes('/public') || pathKey.includes('/details')))
    ) {
      continue;
    }

    // Prefix all paths with /v1/ for frontend api-reference mapping
    let newPathKey = pathKey;
    if (!pathKey.startsWith('/v1/')) {
      newPathKey = `/v1${pathKey}`;
    }

    const newPathItem: any = JSON.parse(JSON.stringify(pathItem));

    // Refactor operations inside the path
    for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
      if (newPathItem[method]) {
        const op = newPathItem[method];

        // Map controller operation to Speakeasy/Polar-compliant naming
        const originalOpId = op.operationId;
        if (originalOpId) {
          // If the developer already provided a custom Polar-style operationId directly in the
          // @ApiOperation decorator (e.g. 'products:create'), it will not match the map and is kept natively.
          op.operationId = originalOpId;
        }

        // Apply strict global ApiKeyAuth security tag for products, discounts, licenses, collections, customers, memberships, checkout-links, orders, payments, and refunds
        if (
          (newPathKey.includes('products') ||
            newPathKey.includes('discounts') ||
            newPathKey.includes('licenses') ||
            newPathKey.includes('collections') ||
            newPathKey.includes('customers') ||
            newPathKey.includes('subscriptions') ||
            newPathKey.includes('checkout-links') ||
            newPathKey.includes('orders') ||
            newPathKey.includes('payments') ||
            newPathKey.includes('refunds') ||
            newPathKey.includes('disputes') ||
            newPathKey.includes('payouts') ||
            newPathKey.includes('user') ||
            newPathKey.includes('operational-webhook') ||
            newPathKey.includes('entitlement-grants') ||
            newPathKey.includes('framer') ||
            (newPathKey.includes('github') && !newPathKey.includes('callback')) ||
            newPathKey.includes('meters')) &&
          !newPathKey.includes('invoice')
        ) {
          op.security = [
            {
              ApiKeyAuth: [],
            },
          ];
        } else {
          op.security = [];
        }

        // Clean up parameters list if any JWT security headers leaked into doc parameters
        if (op.parameters) {
          op.parameters = op.parameters.filter((p: any) => {
            const nameLower = p.name.toLowerCase();
            return (
              nameLower !== 'x-business-id' ||
              newPathKey.includes('licenses') ||
              newPathKey.includes('meters')
            );
          });
        }

        // Custom SDK code samples will be injected in bulk post-processing
      }
    }

    transformed.paths[newPathKey] = newPathItem;
  }

  // 3.4.5. Post-Process License and Download Paths and Schemas
  processLicensesAndDownloads(transformed);

  // 3.5. Post-Process Product and Discount Schemas and Paths
  processProductsAndDiscounts(transformed);

  // 3.5.5. Post-Process Payment and Order Schemas and Paths
  processPaymentsAndOrders(transformed);

  // 3.5.6. Post-Process Dispute, Payout, and User Schemas and Paths
  processDisputesPayoutsAndUsers(transformed);

  // 3.5.7. Post-Process Meter Schemas and Paths
  processMeters(transformed);

  // 3.5.8. Post-Process Subscription Schemas and Paths
  processSubscriptions(transformed);

  // 3.5.9. Inject custom SDK code samples for Mintlify interactive playground
  injectAllCodeSamples(transformed);

  // 3.6. Clean all references to the word "UUID", replacing it with "ID" as requested by the user
  replaceUUIDWithID(transformed);

  // 3.7. Strip duplicate snake_case properties if camelCase version exists to prevent Speakeasy collisions
  if (transformed.components && transformed.components.schemas) {
    for (const [schemaName, schema] of Object.entries(transformed.components.schemas)) {
      if (schema && typeof schema === 'object' && (schema as any).properties) {
        const properties = (schema as any).properties;
        for (const propName of Object.keys(properties)) {
          if (propName.includes('_')) {
            const camel = propName.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
            if (properties[camel]) {
              delete properties[propName];
            }
          }
        }
      }
    }
  }

  // Delete undesired schemas to completely exclude them from the generated SDKs
  if (transformed.components && transformed.components.schemas) {
    const schemasToDelete = [
      'Business',
      'BusinessCreate',
      'BusinessFullCreate',
      'BusinessFullCreateResponse',
      'PayoutAccessToken',
      'PayoutAccount',
      'PayoutAccountLink',
      'PayoutMethod',
      'PayoutMethodList',
      'PayoutVerification',
      'PayoutVerificationList',
      'UserPage',
      'UserSettings',
      'UserSettingsUpdate',
      'UserStats',
      'UserTheme',
      'UserThemeUpdate',
      'WhopApiKeysRotation',
      'Withdrawal',
      'WithdrawalCreate',
      'WithdrawalList',
      'BusinessResponseDto',
      'CreateBusinessDto',
      'CreateFullBusinessDto',
      'CreateFullBusinessResponseDto',
      'PayoutAccessTokenResponseDto',
      'PayoutAccountResponseDto',
      'PayoutAccountLinkResponseDto',
      'PayoutMethodResponseDto',
      'PayoutMethodListResponseDto',
      'VerificationResponseDto',
      'VerificationListResponseDto',
      'UserThemeResponseDto',
      'UserPageResponseDto',
      'UserStatsResponseDto',
      'UserSettingsResponseDto',
      'WhopApiKeysResponseDto',
      'UpdateThemeDto',
      'UpdateUserSettingsDto',
      'WithdrawalResponseDto',
      'WithdrawalListResponseDto',
      'CreateWithdrawalDto'
    ];
    for (const schemaName of schemasToDelete) {
      delete transformed.components.schemas[schemaName];
    }
  }

  // Set global security parameter to match example spec
  transformed.security = [
    {
      ApiKeyAuth: [],
    },
  ];

  // 3.8 Add Webhooks definition for Svix event catalog
  const webhooksDefinition = buildWebhookDefinitions();

  transformed.webhooks = webhooksDefinition;
  transformed['x-webhooks'] = webhooksDefinition;

  // Register webhook schemas in components.schemas so they render properly in Mintlify MDX using openapi-schema
  transformed.components.schemas = transformed.components.schemas || {};
  transformed.components.schemas.WebhookPaymentPayload = paymentWebhookSchema;
  transformed.components.schemas.WebhookRefundPayload = refundWebhookSchema;
  transformed.components.schemas.WebhookDisputePayload = disputeWebhookSchema;
  transformed.components.schemas.WebhookSubscriptionPayload = subscriptionSchema;
  transformed.components.schemas.WebhookEntitlementGrantPayload = entitlementGrantWebhookSchema;
  if (transformed.components.schemas.License) {
    transformed.components.schemas.WebhookLicensePayload = transformed.components.schemas.License;
  }

  // 4. Output beautiful YAML structure matching openapi copy.yaml perfectly
  const yamlOptions = {
    noRefs: true,
    lineWidth: 120,
    noCompatMode: true,
  };
  const yamlContent = yaml.dump(transformed, yamlOptions);

  // Target path in front-end docs directory
  const targetPath = path.resolve(
    'f:/xampp/htdocs_payment/fe/web/docs/openapi.yaml',
  );

  // Ensure the target directory exists
  const targetDir = path.dirname(targetPath);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Write content
  fs.writeFileSync(targetPath, yamlContent, 'utf8');
  console.log(
    `[Success] OpenAPI spec successfully generated and saved to: ${targetPath}`,
  );

  await app.close();
  process.exit(0);
}

function injectAllCodeSamples(transformed: any) {
  // 1. Inject to paths
  if (transformed.paths) {
    for (const [pathKey, pathItem] of Object.entries(transformed.paths)) {
      if (!pathItem || typeof pathItem !== 'object') continue;

      for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
        if ((pathItem as any)[method]) {
          const op = (pathItem as any)[method];
          const allSamples: any[] = [];

          const ts = getTsSamples(pathKey, method);
          if (ts) allSamples.push(...ts);

          const py = getPySamples(pathKey, method);
          if (py) allSamples.push(...py);

          const php = getPhpSamples(pathKey, method);
          if (php) allSamples.push(...php);

          const go = getGoSamples(pathKey, method);
          if (go) allSamples.push(...go);

          const java = getJavaSamples(pathKey, method);
          if (java) allSamples.push(...java);

          const ruby = getRubySamples(pathKey, method);
          if (ruby) allSamples.push(...ruby);

          const csharp = getCsharpSamples(pathKey, method);
          if (csharp) allSamples.push(...csharp);

          const kotlin = getKotlinSamples(pathKey, method);
          if (kotlin) allSamples.push(...kotlin);

          if (allSamples.length > 0) {
            op['x-codeSamples'] = allSamples;
          }
        }
      }
    }
  }

  // 2. Inject to webhooks
  if (transformed.webhooks) {
    for (const [webhookKey, webhookItem] of Object.entries(transformed.webhooks)) {
      if (!webhookItem || typeof webhookItem !== 'object') continue;

      for (const method of ['post']) {
        if ((webhookItem as any)[method]) {
          const op = (webhookItem as any)[method];
          const allSamples: any[] = [];

          const ts = getTsSamples(webhookKey, method);
          if (ts) allSamples.push(...ts);

          const py = getPySamples(webhookKey, method);
          if (py) allSamples.push(...py);

          const php = getPhpSamples(webhookKey, method);
          if (php) allSamples.push(...php);

          const go = getGoSamples(webhookKey, method);
          if (go) allSamples.push(...go);

          const java = getJavaSamples(webhookKey, method);
          if (java) allSamples.push(...java);

          const ruby = getRubySamples(webhookKey, method);
          if (ruby) allSamples.push(...ruby);

          const csharp = getCsharpSamples(webhookKey, method);
          if (csharp) allSamples.push(...csharp);

          const kotlin = getKotlinSamples(webhookKey, method);
          if (kotlin) allSamples.push(...kotlin);

          if (allSamples.length > 0) {
            op['x-codeSamples'] = allSamples;
          }
        }
      }
    }
  }
}

generate().catch((err) => {
  console.error('[Error] Failed to generate OpenAPI specification:', err);
  process.exit(1);
});

