import * as fs from 'fs';
import * as path from 'path';

// Define the metadata structure for an API endpoint code sample
interface EndpointMetadata {
  path: string;
  method: 'get' | 'post' | 'patch' | 'delete' | 'put';
  description: string;
  apiClass: string;
  apiMethod: string;
  dtoClass?: string;
  pathParams?: string[];
  pathParamNames?: string[];
  queryParams?: Record<string, any>;
  payload?: Record<string, any>;
  responseClass?: string;
}

// Bảng mapping từ Class API thông thường sang Go API Class name đặc thù (in hoa API)
const goApiClassMap: Record<string, string> = {
  ProductsApi: 'ProductsAPI',
  LicenseApi: 'LicenseAPI',
  LicenseKeysApi: 'LicenseKeysAPI',
  LicenseKeysClientApi: 'LicenseKeysClientAPI',
  DiscountsApi: 'DiscountsAPI',
  CheckoutLinksApi: 'CheckoutLinksAPI',
  CustomersApi: 'CustomersAPI',
  CollectionsApi: 'CollectionsAPI',
  CheckoutApi: 'CheckoutAPI',
  SubscriptionsApi: 'SubscriptionsAPI',
  ProductAddOnsApi: 'ProductAddOnsAPI',
  MetersApi: 'MetersAPI',
  BalanceApi: 'BalanceAPI',
  DigitalFileApi: 'DigitalFileAPI',
  DeveloperApi: 'DeveloperAPI',
  DisputesApi: 'DisputesAPI',
  RefundsChargebacksApi: 'RefundsChargebacksAPI',
  OrdersApi: 'OrdersAPI',
  RefundRequestsApi: 'RefundRequestsAPI',
  WebhookEndpointApi: 'WebhookEndpointAPI',
  GitHubIntegrationApi: 'GitHubIntegrationAPI',
  EntitlementGrantsApi: 'EntitlementGrantsAPI',
  DiscordIntegrationApi: 'DiscordIntegrationAPI',
  FramerIntegrationApi: 'FramerIntegrationAPI'
};

const getGoApiClass = (cls: string) => goApiClassMap[cls] || cls;

// Helper helpers to format names
const toSnakeCase = (str: string) => str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`).replace(/^_/, '');
const toPascalCase = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
const toCamelCase = (str: string) => str.charAt(0).toLowerCase() + str.slice(1);

// Bảng chứa toàn bộ dữ liệu mẫu code
const samplesMetadata: EndpointMetadata[] = [
  // 1. Checkout
  {
    path: '/v1/checkout/create',
    method: 'post',
    description: 'Create Checkout Session',
    apiClass: 'CheckoutApi',
    apiMethod: 'checkoutCreate',
    dtoClass: 'CreateCheckoutDto',
    payload: {
      productId: 'prod_7oQUIde...',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customFields: { userId: 'user_9983' }
    },
    responseClass: 'CheckoutResponseDto'
  },
  {
    path: '/v1/checkout/session/{id}',
    method: 'get',
    description: 'Retrieve checkout session details',
    apiClass: 'CheckoutApi',
    apiMethod: 'checkoutGetSession',
    pathParams: ['sess_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'CheckoutSessionDetailsDto'
  },
  // 2. Subscriptions
  {
    path: '/v1/subscriptions',
    method: 'get',
    description: 'List active/paused subscriptions',
    apiClass: 'SubscriptionsApi',
    apiMethod: 'subscriptionsList',
    queryParams: { customerId: 'cust_019e56a1...', status: 'active' },
    responseClass: 'SubscriptionList'
  },
  {
    path: '/v1/subscriptions/{id}',
    method: 'get',
    description: 'Retrieve subscription details',
    apiClass: 'SubscriptionsApi',
    apiMethod: 'subscriptionsGet',
    pathParams: ['sub_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'SubscriptionDetail'
  },
  {
    path: '/v1/subscriptions/{subscriptionId}/{action}',
    method: 'post',
    description: 'Execute subscription action',
    apiClass: 'SubscriptionsApi',
    apiMethod: 'subscriptionsAction',
    pathParams: ['sub_019e56a1...', 'cancel'],
    pathParamNames: ['subscriptionId', 'action'],
    dtoClass: 'SubscriptionAction',
    payload: {
      seatAdjustment: {
        seats: 2,
        action: 'add'
      }
    },
    responseClass: 'SubscriptionsAction201Response'
  },
  // 3. Products
  {
    path: '/v1/products',
    method: 'get',
    description: 'List all products',
    apiClass: 'ProductsApi',
    apiMethod: 'productsList',
    responseClass: 'ProductsList200Response'
  },
  {
    path: '/v1/products',
    method: 'post',
    description: 'Create a new product',
    apiClass: 'ProductsApi',
    apiMethod: 'productsCreate',
    dtoClass: 'ProductCreate',
    payload: {
      name: 'Premium SaaS Plan',
      price: 49.99,
      currency: 'usd',
      taxCategory: 'saas',
      pricingType: 'renewal',
      billingPeriod: 30
    },
    responseClass: 'Product'
  },
  {
    path: '/v1/products/{id}',
    method: 'get',
    description: 'Retrieve product details',
    apiClass: 'ProductsApi',
    apiMethod: 'productsGet',
    pathParams: ['prod_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'Product'
  },
  {
    path: '/v1/products/{id}',
    method: 'patch',
    description: 'Update product details',
    apiClass: 'ProductsApi',
    apiMethod: 'productsUpdate',
    pathParams: ['prod_019e56a1...'],
    pathParamNames: ['id'],
    dtoClass: 'ProductUpdate',
    payload: {
      name: 'Updated Product Name',
      price: 59.99
    },
    responseClass: 'Product'
  },
  {
    path: '/v1/products/{id}',
    method: 'delete',
    description: 'Archive product',
    apiClass: 'ProductsApi',
    apiMethod: 'productsArchive',
    pathParams: ['prod_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'ProductsArchive200Response'
  },
  {
    path: '/v1/products/{id}/unarchive',
    method: 'post',
    description: 'Unarchive product',
    apiClass: 'ProductsApi',
    apiMethod: 'productsUnarchive',
    pathParams: ['prod_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'ProductsUnarchive200Response'
  },
  // 4. Addons
  {
    path: '/v1/products/all-addons/list',
    method: 'get',
    description: 'List all addons',
    apiClass: 'ProductAddOnsApi',
    apiMethod: 'productsListAllAddons',
    responseClass: 'Addon[]'
  },
  {
    path: '/v1/products/{id}/addons',
    method: 'get',
    description: 'List addons for a specific product',
    apiClass: 'ProductAddOnsApi',
    apiMethod: 'productsListAddons',
    pathParams: ['prod_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'Addon[]'
  },
  {
    path: '/v1/products/{id}/addons',
    method: 'post',
    description: 'Create an addon for a product',
    apiClass: 'ProductAddOnsApi',
    apiMethod: 'productsCreateAddon',
    pathParams: ['prod_019e56a1...'],
    pathParamNames: ['id'],
    dtoClass: 'AddonCreate',
    payload: {
      productId: 'prod_019e56a1...',
      minQuantity: 1,
      maxQuantity: 10,
      priceOverride: 15.00,
      isSeatAddon: true
    },
    responseClass: 'Addon'
  },
  {
    path: '/v1/products/{id}/addons/{addonId}',
    method: 'get',
    description: 'Retrieve product addon details',
    apiClass: 'ProductAddOnsApi',
    apiMethod: 'productsGetAddon',
    pathParams: ['prod_019e56a1...', 'addon_019e56a2...'],
    pathParamNames: ['id', 'addonId'],
    responseClass: 'Addon'
  },
  {
    path: '/v1/products/{id}/addons/{addonId}',
    method: 'patch',
    description: 'Update a product addon',
    apiClass: 'ProductAddOnsApi',
    apiMethod: 'productsUpdateAddon',
    pathParams: ['prod_019e56a1...', 'addon_019e56a2...'],
    pathParamNames: ['id', 'addonId'],
    dtoClass: 'AddonUpdate',
    payload: {
      priceOverride: 18.00
    },
    responseClass: 'Addon'
  },
  {
    path: '/v1/products/{id}/addons/{addonId}',
    method: 'delete',
    description: 'Delete product addon',
    apiClass: 'ProductAddOnsApi',
    apiMethod: 'productsDeleteAddon',
    pathParams: ['prod_019e56a1...', 'addon_019e56a2...'],
    pathParamNames: ['id', 'addonId'],
    responseClass: 'void'
  },
  // 5. Meters
  {
    path: '/v1/meters',
    method: 'get',
    description: 'List usage meters',
    apiClass: 'MetersApi',
    apiMethod: 'metersList',
    responseClass: 'MeterResponseDto[]'
  },
  {
    path: '/v1/meters',
    method: 'post',
    description: 'Create usage meter',
    apiClass: 'MetersApi',
    apiMethod: 'metersCreate',
    dtoClass: 'CreateMeterDto',
    payload: {
      name: 'API Requests',
      eventName: 'api_request',
      aggregationType: 'count',
      description: 'Tracks number of API requests processed'
    },
    responseClass: 'MeterResponseDto'
  },
  {
    path: '/v1/meters/{id}',
    method: 'get',
    description: 'Retrieve usage meter',
    apiClass: 'MetersApi',
    apiMethod: 'metersGet',
    pathParams: ['meter_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'MeterDetailResponseDto'
  },
  {
    path: '/v1/meters/{id}',
    method: 'patch',
    description: 'Update usage meter',
    apiClass: 'MetersApi',
    apiMethod: 'metersUpdate',
    pathParams: ['meter_019e56a1...'],
    pathParamNames: ['id'],
    dtoClass: 'UpdateMeterDto',
    payload: {
      name: 'Production API Requests'
    },
    responseClass: 'MeterResponseDto'
  },
  {
    path: '/v1/meters/ingest',
    method: 'post',
    description: 'Ingest meter events',
    apiClass: 'MetersApi',
    apiMethod: 'eventsIngest',
    dtoClass: 'MeterIngestRequestDto',
    payload: {
      customerId: 'cust_019e56a1...',
      eventName: 'api_request',
      value: 1
    },
    responseClass: 'MeterIngestResponseDto'
  },
  // 6. Balances
  {
    path: '/v1/balances',
    method: 'get',
    description: 'List balance transactions',
    apiClass: 'BalanceApi',
    apiMethod: 'balanceControllerFindAll',
    responseClass: 'void'
  },
  {
    path: '/v1/balances/summary',
    method: 'get',
    description: 'Get balance summary',
    apiClass: 'BalanceApi',
    apiMethod: 'balanceControllerGetSummary',
    responseClass: 'DashboardStatsDto'
  },
  // 7. Developer API Keys and Webhooks
  {
    path: '/v1/developer/api-keys',
    method: 'get',
    description: 'List API keys',
    apiClass: 'DeveloperApi',
    apiMethod: 'developerListApiKeys',
    responseClass: 'ApiKeyResponseDto[]'
  },
  {
    path: '/v1/developer/api-keys',
    method: 'post',
    description: 'Create API key',
    apiClass: 'DeveloperApi',
    apiMethod: 'developerCreateApiKey',
    dtoClass: 'CreateApiKeyDto',
    payload: {
      name: 'Dev Service key',
      allowWrite: true
    },
    responseClass: 'ApiKeyResponseDto'
  },
  {
    path: '/v1/developer/api-keys/{id}',
    method: 'delete',
    description: 'Revoke API key',
    apiClass: 'DeveloperApi',
    apiMethod: 'developerRevokeApiKey',
    pathParams: ['key_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'void'
  },
  {
    path: '/v1/developer/webhooks/app-portal',
    method: 'get',
    description: 'Get app portal URL',
    apiClass: 'DeveloperApi',
    apiMethod: 'developerGetAppPortal',
    responseClass: 'AppPortalUrlResponseDto'
  },
  {
    path: '/v1/developer/webhooks',
    method: 'get',
    description: 'List developer webhooks',
    apiClass: 'DeveloperApi',
    apiMethod: 'developerListWebhooks',
    responseClass: 'WebhookEndpointResponseDto[]'
  },
  {
    path: '/v1/developer/webhooks',
    method: 'post',
    description: 'Create webhook endpoint',
    apiClass: 'DeveloperApi',
    apiMethod: 'developerCreateWebhook',
    dtoClass: 'CreateWebhookEndpointDto',
    payload: {
      url: 'https://api.yourdomain.com/webhooks',
      description: 'Production events webhook',
      events: ['order.created', 'subscription.updated']
    },
    responseClass: 'WebhookEndpointResponseDto'
  },
  {
    path: '/v1/developer/webhooks/{id}',
    method: 'patch',
    description: 'Update webhook endpoint',
    apiClass: 'DeveloperApi',
    apiMethod: 'developerUpdateWebhook',
    pathParams: ['web_019e56a1...'],
    pathParamNames: ['id'],
    dtoClass: 'UpdateWebhookEndpointDto',
    payload: {
      url: 'https://api.yourdomain.com/new-webhooks',
      events: ['order.created', 'subscription.updated', 'subscription.cancelled']
    },
    responseClass: 'WebhookEndpointResponseDto'
  },
  {
    path: '/v1/developer/webhooks/{id}',
    method: 'delete',
    description: 'Delete webhook endpoint',
    apiClass: 'DeveloperApi',
    apiMethod: 'developerDeleteWebhook',
    pathParams: ['web_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'void'
  },
  {
    path: '/v1/developer/webhooks/{id}',
    method: 'get',
    description: 'Retrieve webhook details',
    apiClass: 'DeveloperApi',
    apiMethod: 'developerGetWebhook',
    pathParams: ['web_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'WebhookEndpointResponseDto'
  },
  {
    path: '/v1/developer/webhooks/{id}/deliveries',
    method: 'get',
    description: 'List webhook deliveries',
    apiClass: 'DeveloperApi',
    apiMethod: 'developerListWebhookDeliveries',
    pathParams: ['web_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'WebhookDeliveryResponseDto[]'
  },
  // 8. Operational Webhooks
  {
    path: '/v1/operational-webhook/endpoint',
    method: 'get',
    description: 'List operational endpoints',
    apiClass: 'WebhookEndpointApi',
    apiMethod: 'operationalWebhookControllerList',
    responseClass: 'OperationalWebhookEndpointListResponseDto'
  },
  {
    path: '/v1/operational-webhook/endpoint',
    method: 'post',
    description: 'Create operational endpoint',
    apiClass: 'WebhookEndpointApi',
    apiMethod: 'operationalWebhookControllerCreate',
    dtoClass: 'OperationalWebhookEndpointInDto',
    payload: {
      url: 'https://example.com/operational-webhook',
      description: 'Production operational monitoring endpoint',
      filterTypes: ['message.attempt.failing', 'message.attempt.exhausted']
    },
    responseClass: 'OperationalWebhookEndpointResponseDto'
  },
  {
    path: '/v1/operational-webhook/endpoint/{id}',
    method: 'get',
    description: 'Retrieve operational endpoint',
    apiClass: 'WebhookEndpointApi',
    apiMethod: 'operationalWebhookControllerGet',
    pathParams: ['ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'],
    pathParamNames: ['id'],
    responseClass: 'OperationalWebhookEndpointResponseDto'
  },
  {
    path: '/v1/operational-webhook/endpoint/{id}',
    method: 'put',
    description: 'Update operational endpoint',
    apiClass: 'WebhookEndpointApi',
    apiMethod: 'operationalWebhookControllerUpdate',
    pathParams: ['ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'],
    pathParamNames: ['id'],
    dtoClass: 'OperationalWebhookEndpointUpdateDto',
    payload: {
      url: 'https://example.com/new-operational-webhook',
      disabled: false
    },
    responseClass: 'OperationalWebhookEndpointResponseDto'
  },
  {
    path: '/v1/operational-webhook/endpoint/{id}',
    method: 'delete',
    description: 'Delete operational endpoint',
    apiClass: 'WebhookEndpointApi',
    apiMethod: 'operationalWebhookControllerDelete',
    pathParams: ['ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'],
    pathParamNames: ['id'],
    responseClass: 'void'
  },
  {
    path: '/v1/operational-webhook/endpoint/{id}/headers',
    method: 'get',
    description: 'Get operational endpoint headers',
    apiClass: 'WebhookEndpointApi',
    apiMethod: 'operationalWebhookControllerGetHeaders',
    pathParams: ['ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'],
    pathParamNames: ['id'],
    responseClass: 'OperationalWebhookEndpointHeadersResponseDto'
  },
  {
    path: '/v1/operational-webhook/endpoint/{id}/headers',
    method: 'put',
    description: 'Update operational endpoint headers',
    apiClass: 'WebhookEndpointApi',
    apiMethod: 'operationalWebhookControllerUpdateHeaders',
    pathParams: ['ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'],
    pathParamNames: ['id'],
    dtoClass: 'OperationalWebhookEndpointHeadersInDto',
    payload: {
      headers: { 'X-Custom-Header': 'CustomValue' }
    },
    responseClass: 'OperationalWebhookEndpointHeadersResponseDto'
  },
  {
    path: '/v1/operational-webhook/endpoint/{id}/secret',
    method: 'get',
    description: 'Get operational endpoint secret',
    apiClass: 'WebhookEndpointApi',
    apiMethod: 'operationalWebhookControllerGetSecret',
    pathParams: ['ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'],
    pathParamNames: ['id'],
    responseClass: 'OperationalWebhookEndpointSecretResponseDto'
  },
  {
    path: '/v1/operational-webhook/endpoint/{id}/secret/rotate',
    method: 'post',
    description: 'Rotate operational endpoint secret',
    apiClass: 'WebhookEndpointApi',
    apiMethod: 'operationalWebhookControllerRotateSecret',
    pathParams: ['ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'],
    pathParamNames: ['id'],
    responseClass: 'OperationalWebhookEndpointSecretResponseDto'
  },
  // 9. Disputes
  {
    path: '/v1/transactions/disputes',
    method: 'get',
    description: 'List disputes',
    apiClass: 'DisputesApi',
    apiMethod: 'disputesList',
    queryParams: { status: 'evidence_needed' },
    responseClass: 'DisputeList'
  },
  {
    path: '/v1/transactions/disputes/{id}',
    method: 'get',
    description: 'Retrieve dispute details',
    apiClass: 'DisputesApi',
    apiMethod: 'disputesGet',
    pathParams: ['disp_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'Dispute'
  },
  {
    path: '/v1/transactions/disputes/{id}/evidence',
    method: 'patch',
    description: 'Update dispute evidence',
    apiClass: 'DisputesApi',
    apiMethod: 'disputesUpdateEvidence',
    pathParams: ['disp_019e56a1...'],
    pathParamNames: ['id'],
    dtoClass: 'DisputeEvidenceUpdate',
    payload: {
      customerName: 'John Doe',
      customerEmail: 'customer@example.com',
      activityLog: 'User logged in and downloaded the product file.'
    },
    responseClass: 'Dispute'
  },
  {
    path: '/v1/transactions/disputes/{id}/submit',
    method: 'post',
    description: 'Submit dispute evidence',
    apiClass: 'DisputesApi',
    apiMethod: 'disputesSubmitEvidence',
    pathParams: ['disp_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'Dispute'
  },
  // 10. Refunds
  {
    path: '/v1/refunds',
    method: 'get',
    description: 'List refunds',
    apiClass: 'RefundsChargebacksApi',
    apiMethod: 'refundsList',
    responseClass: 'Refund[]'
  },
  {
    path: '/v1/refunds/{id}',
    method: 'get',
    description: 'Retrieve refund details',
    apiClass: 'RefundsChargebacksApi',
    apiMethod: 'refundsGet',
    pathParams: ['ref_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'Refund'
  },
  // 11. Digital Files
  {
    path: '/v1/digital-files',
    method: 'get',
    description: 'List digital files',
    apiClass: 'DigitalFileApi',
    apiMethod: 'digitalFileControllerFindAll',
    responseClass: 'void'
  },
  {
    path: '/v1/digital-files',
    method: 'post',
    description: 'Create digital file metadata',
    apiClass: 'DigitalFileApi',
    apiMethod: 'digitalFileControllerCreate',
    dtoClass: 'DisputeFileUpload', // Simple payload fallback
    payload: {
      name: 'Ebook-Guide.pdf',
      url: 'https://storage.yourdomain.com/ebooks/guide.pdf',
      size: 2048576,
      type: 'application/pdf'
    },
    responseClass: 'void'
  },
  {
    path: '/v1/digital-files/{id}',
    method: 'delete',
    description: 'Delete digital file',
    apiClass: 'DigitalFileApi',
    apiMethod: 'digitalFileControllerRemove',
    pathParams: ['df_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'void'
  },
  // 12. Customers
  {
    path: '/v1/customers',
    method: 'get',
    description: 'List customers',
    apiClass: 'CustomersApi',
    apiMethod: 'customersList',
    responseClass: 'CustomerListResponseDto'
  },
  {
    path: '/v1/customers',
    method: 'post',
    description: 'Create customer',
    apiClass: 'CustomersApi',
    apiMethod: 'customersCreate',
    dtoClass: 'CreateCustomerDto',
    payload: {
      email: 'customer@example.com',
      name: 'John Doe',
      description: 'VIP customer'
    },
    responseClass: 'CustomerResponseDto'
  },
  {
    path: '/v1/customers/{id}',
    method: 'get',
    description: 'Retrieve customer details',
    apiClass: 'CustomersApi',
    apiMethod: 'customersGet',
    pathParams: ['cust_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'CustomerResponseDto'
  },
  {
    path: '/v1/customers/{id}',
    method: 'patch',
    description: 'Update customer details',
    apiClass: 'CustomersApi',
    apiMethod: 'customersUpdate',
    pathParams: ['cust_019e56a1...'],
    pathParamNames: ['id'],
    dtoClass: 'UpdateCustomerDto',
    payload: {
      name: 'Johnathan Doe'
    },
    responseClass: 'CustomerResponseDto'
  },
  {
    path: '/v1/customers/{id}/share',
    method: 'post',
    description: 'Generate shared invite',
    apiClass: 'CustomersApi',
    apiMethod: 'customersGenerateInvite',
    pathParams: ['cust_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'CustomerSharedInviteResponseDto'
  },
  // 13. Licenses
  {
    path: '/v1/licenses',
    method: 'get',
    description: 'List license keys',
    apiClass: 'LicenseApi',
    apiMethod: 'licensesList',
    responseClass: 'License[]'
  },
  {
    path: '/v1/licenses',
    method: 'post',
    description: 'Create license key',
    apiClass: 'LicenseApi',
    apiMethod: 'licensesCreate',
    dtoClass: 'LicensesCreateRequest',
    payload: {
      productId: 'prod_019e56a1...',
      customerId: 'cust_019e56a1...',
      activationLimit: 5,
      expiryHours: 720
    },
    responseClass: 'License'
  },
  {
    path: '/v1/licenses/{id}',
    method: 'get',
    description: 'Retrieve license details',
    apiClass: 'LicenseApi',
    apiMethod: 'licensesGet',
    pathParams: ['lic_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'License'
  },
  {
    path: '/v1/licenses/{id}',
    method: 'patch',
    description: 'Update license key',
    apiClass: 'LicenseApi',
    apiMethod: 'licensesUpdate',
    pathParams: ['lic_019e56a1...'],
    pathParamNames: ['id'],
    dtoClass: 'LicensesUpdateRequest',
    payload: {
      activationLimit: 10
    },
    responseClass: 'License'
  },
  {
    path: '/v1/licenses/{id}/toggle',
    method: 'post',
    description: 'Toggle license status',
    apiClass: 'LicenseApi',
    apiMethod: 'licensesToggle',
    pathParams: ['lic_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'License'
  },
  {
    path: '/v1/licenses/{id}/instances',
    method: 'get',
    description: 'Get license key instances',
    apiClass: 'LicenseApi',
    apiMethod: 'licensesGetInstances',
    pathParams: ['lic_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'Instance[]'
  },
  {
    path: '/v1/licenses/{id}/instances/{instanceId}',
    method: 'get',
    description: 'Get license instance details',
    apiClass: 'LicenseApi',
    apiMethod: 'licensesGetInstance',
    pathParams: ['lic_019e56a1...', 'inst_019e56a2...'],
    pathParamNames: ['id', 'instanceId'],
    responseClass: 'Instance'
  },
  {
    path: '/v1/licenses/{id}/instances/{instanceId}',
    method: 'patch',
    description: 'Update license key instance',
    apiClass: 'LicenseApi',
    apiMethod: 'licensesUpdateInstance',
    pathParams: ['lic_019e56a1...', 'inst_019e56a2...'],
    pathParamNames: ['id', 'instanceId'],
    dtoClass: 'UpdateInstanceDto',
    payload: {
      name: 'Office Laptop'
    },
    responseClass: 'Instance'
  },
  {
    path: '/v1/licenses/{id}/instances/{instanceId}',
    method: 'post',
    description: 'Update license key instance (POST)',
    apiClass: 'LicenseApi',
    apiMethod: 'licensesUpdateInstancePost',
    pathParams: ['lic_019e56a1...', 'inst_019e56a2...'],
    pathParamNames: ['id', 'instanceId'],
    dtoClass: 'LicensesUpdateInstancePostRequest',
    payload: {
      name: 'Office Laptop Post'
    },
    responseClass: 'Instance'
  },
  {
    path: '/v1/licenses/instances/{instanceId}',
    method: 'delete',
    description: 'Force delete instance',
    apiClass: 'LicenseApi',
    apiMethod: 'licensesDeleteInstance',
    pathParams: ['inst_019e56a2...'],
    pathParamNames: ['instanceId'],
    responseClass: 'void'
  },
  {
    path: '/v1/licenses/verify',
    method: 'post',
    description: 'Verify license key',
    apiClass: 'LicenseKeysClientApi',
    apiMethod: 'licensesVerify',
    dtoClass: 'LicensesVerifyRequest',
    payload: {
      productId: 'prod_019e56a1...',
      key: 'lic_019e56a1...'
    },
    responseClass: 'LicenseValidationResponse'
  },
  {
    path: '/v1/licenses/activate',
    method: 'post',
    description: 'Activate license key',
    apiClass: 'LicenseKeysClientApi',
    apiMethod: 'licensesActivate',
    dtoClass: 'LicensesActivateRequest',
    payload: {
      key: 'lic_019e56a1...',
      deviceIdentifier: 'device_mac_019e...',
      name: 'Office Laptop'
    },
    responseClass: 'LicenseValidationResponse'
  },
  {
    path: '/v1/licenses/deactivate/{instanceId}',
    method: 'post',
    description: 'Deactivate license instance',
    apiClass: 'LicenseKeysClientApi',
    apiMethod: 'licensesDeactivate',
    pathParams: ['inst_019e56a2...'],
    pathParamNames: ['instanceId'],
    dtoClass: 'LicensesDeactivateRequest',
    payload: {
      key: 'lic_019e56a1...'
    },
    responseClass: 'LicensesDeactivate200Response'
  },
  {
    path: '/v1/github/install',
    method: 'get',
    description: 'Get GitHub App Installation URL',
    apiClass: 'GitHubIntegrationApi',
    apiMethod: 'githubGetInstallUrl',
    queryParams: { productId: 'prod_019e56a1...' },
    responseClass: 'void'
  },
  {
    path: '/v1/github/repos',
    method: 'get',
    description: 'List Available GitHub Repositories',
    apiClass: 'GitHubIntegrationApi',
    apiMethod: 'githubListRepos',
    responseClass: 'GithubReposResponseDto[]'
  },
  // 14. Entitlement Grants
  {
    path: '/v1/entitlement-grants',
    method: 'get',
    description: 'List Entitlement Grants',
    apiClass: 'EntitlementGrantsApi',
    apiMethod: 'entitlementGrantsList',
    responseClass: 'EntitlementGrantResponseDto[]'
  },
  {
    path: '/v1/entitlement-grants/{id}',
    method: 'get',
    description: 'Retrieve Entitlement Grant',
    apiClass: 'EntitlementGrantsApi',
    apiMethod: 'entitlementGrantsGet',
    pathParams: ['eg_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'EntitlementGrantResponseDto'
  },
  {
    path: '/v1/entitlement-grants/{id}/revoke',
    method: 'post',
    description: 'Manually Revoke Entitlement Grant',
    apiClass: 'EntitlementGrantsApi',
    apiMethod: 'entitlementGrantsRevoke',
    pathParams: ['eg_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'EntitlementGrantResponseDto'
  },
  {
    path: '/v1/entitlement-grants/{id}/retry',
    method: 'post',
    description: 'Retry Entitlement Grant Delivery',
    apiClass: 'EntitlementGrantsApi',
    apiMethod: 'entitlementGrantsRetry',
    pathParams: ['eg_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'EntitlementGrantResponseDto'
  },
  // 15. Discord Integration
  {
    path: '/v1/discord/install',
    method: 'get',
    description: 'Get Discord Bot Installation URL',
    apiClass: 'DiscordIntegrationApi',
    apiMethod: 'discordGetInstallUrl',
    queryParams: { productId: 'prod_019e56a1...' },
    responseClass: 'void'
  },
  {
    path: '/v1/discord/roles',
    method: 'get',
    description: 'List Guild Discord Roles',
    apiClass: 'DiscordIntegrationApi',
    apiMethod: 'discordListRoles',
    responseClass: 'DiscordRolesResponseDto[]'
  },
  {
    path: '/v1/framer/templates',
    method: 'post',
    description: 'Create Framer template',
    apiClass: 'FramerIntegrationApi',
    apiMethod: 'framerControllerCreate',
    dtoClass: 'CreateFramerTemplateDto',
    payload: {
      name: 'Portfolio Template',
      remixLink: 'https://framer.com/projects/portfolio-abc',
      description: 'Premium dark-mode portfolio design.'
    },
    responseClass: 'FramerTemplateResponseDto'
  },
  {
    path: '/v1/framer/templates',
    method: 'get',
    description: 'List Framer templates',
    apiClass: 'FramerIntegrationApi',
    apiMethod: 'framerControllerList',
    responseClass: 'FramerTemplateResponseDto[]'
  },
  {
    path: '/v1/framer/templates/{id}',
    method: 'get',
    description: 'Retrieve Framer template details',
    apiClass: 'FramerIntegrationApi',
    apiMethod: 'framerControllerGet',
    pathParams: ['tmpl_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'FramerTemplateResponseDto'
  },
  {
    path: '/v1/framer/templates/{id}',
    method: 'put',
    description: 'Update Framer template',
    apiClass: 'FramerIntegrationApi',
    apiMethod: 'framerControllerUpdate',
    pathParams: ['tmpl_019e56a1...'],
    pathParamNames: ['id'],
    dtoClass: 'UpdateFramerTemplateDto',
    payload: {
      name: 'Portfolio Template V2'
    },
    responseClass: 'FramerTemplateResponseDto'
  },
  {
    path: '/v1/framer/templates/{id}',
    method: 'delete',
    description: 'Delete Framer template',
    apiClass: 'FramerIntegrationApi',
    apiMethod: 'framerControllerDelete',
    pathParams: ['tmpl_019e56a1...'],
    pathParamNames: ['id'],
    responseClass: 'void'
  }
];

// Generator function for Python
function generatePythonSample(m: EndpointMetadata): string {
  const pyApiClass = m.apiClass;
  const pyMethod = toSnakeCase(m.apiMethod);

  let code = `import solifyn\nfrom solifyn.rest import ApiException\n\nconfiguration = solifyn.Configuration(\n    host = "https://api.solifyn.com"\n)\nconfiguration.access_token = "your_private_api_key_here"\n\nwith solifyn.ApiClient(configuration) as api_client:\n    api_instance = solifyn.${pyApiClass}(api_client)\n`;

  let callArgs: string[] = [];

  // Path parameters
  if (m.pathParams && m.pathParamNames) {
    m.pathParams.forEach((val, i) => {
      const pName = toSnakeCase(m.pathParamNames![i]);
      code += `    ${pName} = "${val}"\n`;
      callArgs.push(`${pName}`);
    });
  }

  // DTO Payload
  if (m.dtoClass && m.payload) {
    const pyDto = m.dtoClass;
    const dtoVar = toSnakeCase(m.dtoClass);
    code += `    ${dtoVar} = solifyn.${pyDto}(\n`;
    Object.entries(m.payload).forEach(([k, v]) => {
      const pyK = toSnakeCase(k);
      let valStr: string;
      if (Array.isArray(v)) {
        valStr = '[' + v.map((item: any) => typeof item === 'string' ? `"${item}"` : item).join(', ') + ']';
      } else if (typeof v === 'object' && v !== null) {
        valStr = JSON.stringify(v);
      } else if (typeof v === 'string') {
        valStr = `"${v}"`;
      } else {
        valStr = `${v}`;
      }
      code += `        ${pyK}=${valStr},\n`;
    });
    code += `    )\n`;
    callArgs.push(dtoVar);
  }

  code += `\n    try:\n`;
  if (m.responseClass && m.responseClass !== 'void') {
    code += `        response = api_instance.${pyMethod}(${callArgs.join(', ')})\n`;
    code += `        print("Response received:", response)\n`;
  } else {
    code += `        api_instance.${pyMethod}(${callArgs.join(', ')})\n`;
    code += `        print("Request executed successfully")\n`;
  }
  code += `    except ApiException as e:\n`;
  code += `        print("Exception when calling ${pyApiClass}->${pyMethod}: %s\\n" % e)`;

  return code;
}

// Generator function for C#
function generateCsharpSample(m: EndpointMetadata): string {
  const csApiClass = m.apiClass;
  const csMethod = toPascalCase(m.apiMethod);
  const varName = toCamelCase(m.apiClass);

  let code = `using Solifyn.Api;\nusing Solifyn.Client;\nusing Solifyn.Model;\nusing System;\nusing System.Collections.Generic;\n\nvar config = new Configuration();\nconfig.BasePath = "https://api.solifyn.com";\nconfig.AccessToken = "your_private_api_key_here";\n\nvar ${varName} = new ${csApiClass}(config);\n`;

  let callArgs: string[] = [];

  // Path parameters
  if (m.pathParams && m.pathParamNames) {
    m.pathParams.forEach((val, i) => {
      const pName = toCamelCase(m.pathParamNames![i]);
      code += `var ${pName} = "${val}";\n`;
      callArgs.push(pName);
    });
  }

  // DTO Payload - use C# object initializer syntax (standard OpenAPI Generator C# output)
  if (m.dtoClass && m.payload) {
    const csDto = m.dtoClass;
    const dtoVar = toCamelCase(m.dtoClass);
    code += `var ${dtoVar} = new ${csDto} {\n`;
    Object.entries(m.payload).forEach(([k, v]) => {
      const csK = toPascalCase(k);
      let valStr = '';
      if (Array.isArray(v)) {
        const items = (v as any[]).map((item: any) => typeof item === 'string' ? `"${item}"` : item).join(', ');
        valStr = `new List<string> { ${items} }`;
      } else if (typeof v === 'object' && v !== null) {
        valStr = 'new Dictionary<string, object> { ';
        Object.entries(v).forEach(([subK, subV]) => {
          valStr += `{ "${subK}", "${subV}" }, `;
        });
        valStr = valStr.slice(0, -2) + ' }';
      } else if (typeof v === 'number') {
        valStr = `${v}m`;
      } else {
        valStr = typeof v === 'string' ? `"${v}"` : `${v}`;
      }
      code += `    ${csK} = ${valStr},\n`;
    });
    code += `};\n`;
    callArgs.push(dtoVar);
  }

  code += `\ntry {\n`;
  if (m.responseClass && m.responseClass !== 'void') {
    code += `    var result = ${varName}.${csMethod}(${callArgs.join(', ')});\n`;
    code += `    Console.WriteLine(result);\n`;
  } else {
    code += `    ${varName}.${csMethod}(${callArgs.join(', ')});\n`;
    code += `    Console.WriteLine("Executed successfully");\n`;
  }
  code += `}\ncatch (ApiException e) {\n`;
  code += `    Console.WriteLine("Exception when calling ${csApiClass}.${csMethod}: " + e.Message);\n`;
  code += `}`;

  return code;
}

// Generator function for Go
function generateGoSample(m: EndpointMetadata): string {
  const goClass = getGoApiClass(m.apiClass);
  const goMethod = toPascalCase(m.apiMethod);

  let code = `import (\n    "context"\n    "fmt"\n    "os"\n    solifyn "github.com/solifyn/solifyn-go"\n)\n\nconfiguration := solifyn.NewConfiguration()\napiClient := solifyn.NewAPIClient(configuration)\nauth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")\n`;

  let callBuilder = `apiClient.${goClass}.${goMethod}(auth)`;

  // Path parameters
  if (m.pathParams && m.pathParamNames) {
    m.pathParams.forEach((val, i) => {
      const pName = toCamelCase(m.pathParamNames![i]);
      code += `${pName} := "${val}"\n`;
    });
    callBuilder = `apiClient.${goClass}.${goMethod}(auth, ${m.pathParamNames.map(p => toCamelCase(p)).join(', ')})`;
  }

  // DTO Payload
  if (m.dtoClass && m.payload) {
    const goDto = m.dtoClass;
    const dtoVar = toCamelCase(m.dtoClass);

    // Find required constructor fields or use defaults
    const reqField = m.payload.productId ? `"${m.payload.productId}"` : '';

    code += `${dtoVar} := *solifyn.New${goDto}(${reqField})\n`;
    Object.entries(m.payload).forEach(([k, v]) => {
      if (k === 'productId') return; // already set in constructor
      const setter = `Set${toPascalCase(k)}`;
      let valStr = '';
      if (typeof v === 'object' && v !== null) {
        valStr = 'map[string]interface{}{\n';
        Object.entries(v).forEach(([subK, subV]) => {
          valStr += `            "${subK}": "${subV}",\n`;
        });
        valStr += '        }';
      } else if (typeof v === 'number') {
        valStr = `${v}`;
      } else {
        valStr = typeof v === 'string' ? `"${v}"` : `${v}`;
      }
      code += `${dtoVar}.${setter}(${valStr})\n`;
    });

    callBuilder += `.${goDto}(${dtoVar})`;
  }

  const hasResponse = m.responseClass && m.responseClass !== 'void';
  if (hasResponse) {
    code += `\nresp, r, err := ${callBuilder}.Execute()\n`;
  } else {
    code += `\n_, r, err := ${callBuilder}.Execute()\n`;
  }
  code += `if err != nil {\n`;
  code += `    fmt.Fprintf(os.Stderr, "Error when calling \`${goClass}.${goMethod}\`: %v\\n", err)\n`;
  code += `    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)\n`;
  code += `    return\n`;
  code += `}\n`;
  if (hasResponse) {
    code += `fmt.Printf("Response: %v\\n", resp)`;
  } else {
    code += `_ = r\nfmt.Println("Request executed successfully")`;
  }

  return code;
}

// Generator function for PHP
function generatePhpSample(m: EndpointMetadata): string {
  const phpApiClass = m.apiClass;
  const phpMethod = toCamelCase(m.apiMethod);
  const varName = `$apiInstance`;

  // Build use statements
  let useStatements = `use Solifyn\\Configuration;\nuse Solifyn\\Api\\${phpApiClass};\nuse GuzzleHttp\\Client;\n`;
  if (m.dtoClass && m.payload) {
    useStatements += `use Solifyn\\Model\\${m.dtoClass};\n`;
  }

  let code = `require_once(__DIR__ . '/vendor/autoload.php');\n\n${useStatements}\n$config = Configuration::getDefaultConfiguration()\n    ->setAccessToken('your_private_api_key_here');\n${varName} = new ${phpApiClass}(\n    new Client(),\n    $config\n);\n`;

  let callArgs: string[] = [];

  // Path parameters
  if (m.pathParams && m.pathParamNames) {
    m.pathParams.forEach((val, i) => {
      const pName = '$' + toSnakeCase(m.pathParamNames![i]);
      code += `${pName} = '${val}';\n`;
      callArgs.push(pName);
    });
  }

  // DTO Payload
  if (m.dtoClass && m.payload) {
    const phpDto = m.dtoClass;
    const dtoVar = '$' + toSnakeCase(m.dtoClass);
    code += `${dtoVar} = new ${phpDto}();\n`;
    Object.entries(m.payload).forEach(([k, v]) => {
      const setter = `set${toPascalCase(k)}`;
      let valStr = '';
      if (Array.isArray(v)) {
        valStr = '[' + (v as any[]).map((item: any) => typeof item === 'string' ? `'${item}'` : item).join(', ') + ']';
      } else if (typeof v === 'object' && v !== null) {
        valStr = '[\n';
        Object.entries(v).forEach(([subK, subV]) => {
          valStr += `        '${subK}' => '${subV}',\n`;
        });
        valStr += '    ]';
      } else {
        valStr = typeof v === 'string' ? `'${v}'` : `${v}`;
      }
      code += `${dtoVar}->${setter}(${valStr});\n`;
    });
    callArgs.push(dtoVar);
  }

  code += `\ntry {\n`;
  if (m.responseClass && m.responseClass !== 'void') {
    code += `    $result = ${varName}->${phpMethod}(${callArgs.join(', ')});\n`;
    code += `    print_r($result);\n`;
  } else {
    code += `    ${varName}->${phpMethod}(${callArgs.join(', ')});\n`;
    code += `    echo "Executed successfully\\n";\n`;
  }
  code += `} catch (Exception $e) {\n`;
  code += `    echo 'Exception when calling ${phpApiClass}->${phpMethod}: ', $e->getMessage(), PHP_EOL;\n`;
  code += `}`;

  return code;
}

// Generator function for Java
function generateJavaSample(m: EndpointMetadata): string {
  const javaApiClass = m.apiClass;
  const javaMethod = toCamelCase(m.apiMethod);

  let code = `import com.solifyn.ApiClient;\nimport com.solifyn.ApiException;\nimport com.solifyn.Configuration;\nimport com.solifyn.auth.HttpBearerAuth;\nimport com.solifyn.api.${javaApiClass};\nimport com.solifyn.model.*;\nimport java.math.BigDecimal;\nimport java.util.Arrays;\nimport java.util.HashMap;\nimport java.util.List;\nimport java.util.Map;\n\nApiClient defaultClient = Configuration.getDefaultApiClient();\ndefaultClient.setBasePath("https://api.solifyn.com");\n\nHttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");\nApiKeyAuth.setBearerToken("your_private_api_key_here");\n\n${javaApiClass} apiInstance = new ${javaApiClass}(defaultClient);\n`;

  let callArgs: string[] = [];

  // Path parameters
  if (m.pathParams && m.pathParamNames) {
    m.pathParams.forEach((val, i) => {
      const pName = toCamelCase(m.pathParamNames![i]);
      code += `String ${pName} = "${val}";\n`;
      callArgs.push(pName);
    });
  }

  // DTO Payload
  if (m.dtoClass && m.payload) {
    const javaDto = m.dtoClass;
    const dtoVar = toCamelCase(m.dtoClass);
    code += `${javaDto} ${dtoVar} = new ${javaDto}()\n`;
    Object.entries(m.payload).forEach(([k, v]) => {
      const setter = toCamelCase(k);
      let valStr = '';
      if (Array.isArray(v)) {
        const items = v.map((item: any) => typeof item === 'string' ? `"${item}"` : item).join(', ');
        valStr = `Arrays.asList(${items})`;
      } else if (typeof v === 'object' && v !== null) {
        valStr = 'new HashMap<String, Object>() {{\n';
        Object.entries(v).forEach(([subK, subV]) => {
          valStr += `        put("${subK}", "${subV}");\n`;
        });
        valStr += '    }}';
      } else if (typeof v === 'number') {
        // Use new BigDecimal(String) which is the idiomatic way for OpenAPI Generator DTOs
        valStr = `new BigDecimal("${v}")`;
      } else {
        valStr = typeof v === 'string' ? `"${v}"` : `${v}`;
      }
      code += `    .${setter}(${valStr})\n`;
    });
    code = code.trim() + ';\n';
    callArgs.push(dtoVar);
  }

  code += `\ntry {\n`;
  if (m.responseClass && m.responseClass !== 'void') {
    const javaResp = m.responseClass.includes('[]') ? `List<${m.responseClass.replace('[]', '')}>` : m.responseClass;
    code += `    ${javaResp} result = apiInstance.${javaMethod}(${callArgs.join(', ')});\n`;
    code += `    System.out.println(result);\n`;
  } else {
    code += `    apiInstance.${javaMethod}(${callArgs.join(', ')});\n`;
    code += `    System.out.println("Request executed successfully");\n`;
  }
  code += `} catch (ApiException e) {\n`;
  code += `    System.err.println("Exception when calling ${javaApiClass}#${javaMethod}");\n`;
  code += `    e.printStackTrace();\n`;
  code += `}`;

  return code;
}

// Generator function for Ruby
function generateRubySample(m: EndpointMetadata): string {
  const rubyClass = m.apiClass;
  const rubyMethod = toSnakeCase(m.apiMethod);

  let code = `require 'solifyn'\n\nSolifyn.configure do |config|\n  config.access_token = 'your_private_api_key_here'\n  config.host = 'localhost:8000'\nend\n\napi_instance = Solifyn::${rubyClass}.new\n`;

  let callArgs: string[] = [];

  // Path parameters
  if (m.pathParams && m.pathParamNames) {
    m.pathParams.forEach((val, i) => {
      const pName = toSnakeCase(m.pathParamNames![i]);
      code += `${pName} = '${val}'\n`;
      callArgs.push(pName);
    });
  }

  // DTO Payload
  if (m.dtoClass && m.payload) {
    const rubyDto = m.dtoClass;
    const dtoVar = toSnakeCase(m.dtoClass);
    code += `${dtoVar} = Solifyn::${rubyDto}.new({\n`;
    Object.entries(m.payload).forEach(([k, v]) => {
      const rubyK = toSnakeCase(k);
      let valStr = '';
      if (typeof v === 'object' && v !== null) {
        valStr = '{\n';
        Object.entries(v).forEach(([subK, subV]) => {
          valStr += `    ${subK}: '${subV}',\n`;
        });
        valStr += '  }';
      } else {
        valStr = typeof v === 'string' ? `'${v}'` : v;
      }
      code += `  ${rubyK}: ${valStr},\n`;
    });
    code += `})\n`;
    callArgs.push(dtoVar);
  }

  code += `\nbegin\n`;
  if (m.responseClass && m.responseClass !== 'void') {
    code += `  result = api_instance.${rubyMethod}(${callArgs.join(', ')})\n`;
    code += `  p result\n`;
  } else {
    code += `  api_instance.${rubyMethod}(${callArgs.join(', ')})\n`;
    code += `  puts "Request executed successfully"\n`;
  }
  code += `rescue Solifyn::ApiError => e\n`;
  code += `  puts "Exception when calling ${rubyClass}->${rubyMethod}: #{e}"\n`;
  code += `end`;

  return code;
}

// Generator function for Kotlin
function generateKotlinSample(m: EndpointMetadata): string {
  const kotlinApiClass = m.apiClass;
  const kotlinMethod = toCamelCase(m.apiMethod);

  let code = `import com.solifyn.infrastructure.ApiClient\nimport com.solifyn.api.${kotlinApiClass}\nimport com.solifyn.model.*\nimport com.solifyn.infrastructure.ClientException\nimport com.solifyn.infrastructure.ServerException\n\nApiClient.accessToken = "your_private_api_key_here"\nval apiInstance = ${kotlinApiClass}()\n`;

  let callArgs: string[] = [];

  // Path parameters
  if (m.pathParams && m.pathParamNames) {
    m.pathParams.forEach((val, i) => {
      const pName = toCamelCase(m.pathParamNames![i]);
      code += `val ${pName} = "${val}"\n`;
      callArgs.push(pName);
    });
  }

  // DTO Payload
  if (m.dtoClass && m.payload) {
    const kotlinDto = m.dtoClass;
    const dtoVar = toCamelCase(m.dtoClass);
    code += `val ${dtoVar} = ${kotlinDto}(\n`;
    Object.entries(m.payload).forEach(([k, v]) => {
      const kotlinK = toCamelCase(k);
      let valStr = '';
      if (typeof v === 'object' && v !== null) {
        valStr = 'mapOf(\n';
        Object.entries(v).forEach(([subK, subV]) => {
          valStr += `        "${subK}" to "${subV}",\n`;
        });
        valStr += '    )';
      } else if (typeof v === 'number') {
        // Use BigDecimal for numeric fields (as OpenAPI Generator generates BigDecimal for number types)
        if (Number.isInteger(v)) {
          valStr = `java.math.BigDecimal("${v}")`;
        } else {
          valStr = `java.math.BigDecimal("${v}")`;
        }
      } else {
        valStr = typeof v === 'string' ? `"${v}"` : `${v}`;
      }
      code += `    ${kotlinK} = ${valStr},\n`;
    });
    code += `)\n`;
    callArgs.push(dtoVar);
  }

  code += `\ntry {\n`;
  if (m.responseClass && m.responseClass !== 'void') {
    code += `    val result = apiInstance.${kotlinMethod}(${callArgs.join(', ')})\n`;
    code += `    println(result)\n`;
  } else {
    code += `    apiInstance.${kotlinMethod}(${callArgs.join(', ')})\n`;
    code += `    println("Executed successfully")\n`;
  }
  code += `} catch (e: ClientException) {\n`;
  code += `    println("Client error: \${e.message}")\n`;
  code += `} catch (e: ServerException) {\n`;
  code += `    println("Server error: \${e.message}")\n`;
  code += `}`;

  return code;
}

// Generate the TypeScript files for all code samples
const targetLangs = [
  { name: 'python', label: 'Python SDK', ext: 'ts', generator: generatePythonSample },
  { name: 'csharp', label: 'C# SDK', ext: 'ts', generator: generateCsharpSample },
  { name: 'go', label: 'Go SDK', ext: 'ts', generator: generateGoSample },
  { name: 'php', label: 'PHP SDK', ext: 'ts', generator: generatePhpSample },
  { name: 'java', label: 'Java SDK', ext: 'ts', generator: generateJavaSample },
  { name: 'ruby', label: 'Ruby SDK', ext: 'ts', generator: generateRubySample },
  { name: 'kotlin', label: 'Kotlin SDK', ext: 'ts', generator: generateKotlinSample }
];

function main() {
  console.log('[CodeGen] Starting unified code samples generation...');

  targetLangs.forEach(lang => {
    const paramName = `${lang.name}Source`;
    let fileContent = `function buildSamples(${paramName}: string) {\n    return [\n        {\n            lang: '${lang.name}',\n            label: '${lang.label}',\n            source: ${paramName},\n        }\n    ];\n}\n\nexport default function getCodeSamples(pathKey: string, method: string): any[] | null {\n    const norm = (pathKey.endsWith('/') ? pathKey.slice(0, -1) : pathKey).toLowerCase();\n    const m = method.toLowerCase();\n\n`;

    samplesMetadata.forEach(sample => {
      // Chuẩn hóa path tương tự trong NestJS
      const normPath = sample.path.toLowerCase();
      const codeBlock = lang.generator(sample);

      fileContent += `    if (norm === '${normPath}' && m === '${sample.method}') {\n        return buildSamples(\n\`${codeBlock.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\${/g, '\\${')}\`\n        );\n    }\n\n`;
    });

    fileContent += `    return null;\n}\n`;

    const outPath = path.resolve(__dirname, `code-samples/${lang.name}.ts`);
    fs.writeFileSync(outPath, fileContent, 'utf8');
    console.log(`[CodeGen] Generated code samples for ${lang.name} at ${outPath}`);
  });

  console.log('[CodeGen] Finished generating all code samples successfully.');
}

main();
