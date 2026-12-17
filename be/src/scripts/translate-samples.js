const fs = require('fs');
const path = require('path');

const javaFile = path.resolve(__dirname, 'openapi/code-samples/java.ts');
const csharpFile = path.resolve(__dirname, 'openapi/code-samples/csharp.ts');
const kotlinFile = path.resolve(__dirname, 'openapi/code-samples/kotlin.ts');

const javaContent = fs.readFileSync(javaFile, 'utf8');

// Lookup mappings for C# and Kotlin
const mappings = {
  'checkout().createSession': {
    apiClass: 'CheckoutApi',
    apiVar: 'checkoutApi',
    method: 'CheckoutCreate',
    kotlinMethod: 'checkoutCreate',
    params: 'CreateCheckoutDto',
  },
  'checkout().getSession': {
    apiClass: 'CheckoutApi',
    apiVar: 'checkoutApi',
    method: 'CheckoutGetSession',
    kotlinMethod: 'checkoutGetSession',
  },
  'checkout().getSupportedCurrencies': {
    apiClass: 'CheckoutApi',
    apiVar: 'checkoutApi',
    method: 'CheckoutSupportedCurrencies',
    kotlinMethod: 'checkoutSupportedCurrencies',
  },
  'subscriptions().list': {
    apiClass: 'SubscriptionsApi',
    apiVar: 'subscriptionsApi',
    method: 'SubscriptionsList',
    kotlinMethod: 'subscriptionsList',
  },
  'subscriptions().get': {
    apiClass: 'SubscriptionsApi',
    apiVar: 'subscriptionsApi',
    method: 'SubscriptionsGet',
    kotlinMethod: 'subscriptionsGet',
  },
  'subscriptions().executeAction': {
    apiClass: 'SubscriptionsApi',
    apiVar: 'subscriptionsApi',
    method: 'SubscriptionsAction',
    kotlinMethod: 'subscriptionsAction',
    appendCsharp: ', new SubscriptionAction()',
    appendKotlin: ', SubscriptionAction()',
  },
  'products().list': {
    apiClass: 'ProductsApi',
    apiVar: 'productsApi',
    method: 'ProductsList',
    kotlinMethod: 'productsList',
  },
  'products().create': {
    apiClass: 'ProductsApi',
    apiVar: 'productsApi',
    method: 'ProductsCreate',
    kotlinMethod: 'productsCreate',
    params: 'ProductCreate',
  },
  'products().get': {
    apiClass: 'ProductsApi',
    apiVar: 'productsApi',
    method: 'ProductsGet',
    kotlinMethod: 'productsGet',
  },
  'products().update': {
    apiClass: 'ProductsApi',
    apiVar: 'productsApi',
    method: 'ProductsUpdate',
    kotlinMethod: 'productsUpdate',
    params: 'ProductUpdate',
  },
  'products().archive': {
    apiClass: 'ProductsApi',
    apiVar: 'productsApi',
    method: 'ProductsArchive',
    kotlinMethod: 'productsArchive',
  },
  'products().unarchive': {
    apiClass: 'ProductsApi',
    apiVar: 'productsApi',
    method: 'ProductsUnarchive',
    kotlinMethod: 'productsUnarchive',
  },
  'addons().listAll': {
    apiClass: 'ProductAddOnsApi',
    apiVar: 'productAddOnsApi',
    method: 'ProductsListAllAddons',
    kotlinMethod: 'productsListAllAddons',
  },
  'addons().list': {
    apiClass: 'ProductAddOnsApi',
    apiVar: 'productAddOnsApi',
    method: 'ProductsListAddons',
    kotlinMethod: 'productsListAddons',
  },
  'addons().create': {
    apiClass: 'ProductAddOnsApi',
    apiVar: 'productAddOnsApi',
    method: 'ProductsCreateAddon',
    kotlinMethod: 'productsCreateAddon',
    params: 'AddonCreate',
  },
  'addons().get': {
    apiClass: 'ProductAddOnsApi',
    apiVar: 'productAddOnsApi',
    method: 'ProductsGetAddon',
    kotlinMethod: 'productsGetAddon',
  },
  'addons().update': {
    apiClass: 'ProductAddOnsApi',
    apiVar: 'productAddOnsApi',
    method: 'ProductsUpdateAddon',
    kotlinMethod: 'productsUpdateAddon',
    params: 'AddonUpdate',
  },
  'addons().delete': {
    apiClass: 'ProductAddOnsApi',
    apiVar: 'productAddOnsApi',
    method: 'ProductsDeleteAddon',
    kotlinMethod: 'productsDeleteAddon',
  },
  'meters().list': {
    apiClass: 'MetersApi',
    apiVar: 'metersApi',
    method: 'MetersList',
    kotlinMethod: 'metersList',
  },
  'meters().create': {
    apiClass: 'MetersApi',
    apiVar: 'metersApi',
    method: 'MetersCreate',
    kotlinMethod: 'metersCreate',
    params: 'CreateMeterDto',
  },
  'meters().get': {
    apiClass: 'MetersApi',
    apiVar: 'metersApi',
    method: 'MetersGet',
    kotlinMethod: 'metersGet',
  },
  'meters().update': {
    apiClass: 'MetersApi',
    apiVar: 'metersApi',
    method: 'MetersUpdate',
    kotlinMethod: 'metersUpdate',
    params: 'UpdateMeterDto',
  },
  'meters().ingest': {
    apiClass: 'MetersApi',
    apiVar: 'metersApi',
    method: 'EventsIngest',
    kotlinMethod: 'eventsIngest',
    params: 'MeterIngestRequestDto',
  },
  'balances().list': {
    apiClass: 'BalanceApi',
    apiVar: 'balanceApi',
    method: 'BalanceControllerFindAll',
    kotlinMethod: 'balanceControllerFindAll',
  },
  'balances().getSummary': {
    apiClass: 'BalanceApi',
    apiVar: 'balanceApi',
    method: 'BalanceControllerGetSummary',
    kotlinMethod: 'balanceControllerGetSummary',
  },
  'developer().listKeys': {
    apiClass: 'DeveloperApi',
    apiVar: 'developerApi',
    method: 'DeveloperControllerGetApiKeys',
    kotlinMethod: 'developerControllerGetApiKeys',
  },
  'developer().createKey': {
    apiClass: 'DeveloperApi',
    apiVar: 'developerApi',
    method: 'DeveloperControllerCreateApiKey',
    kotlinMethod: 'developerControllerCreateApiKey',
    params: 'CreateApiKeyDto', // we'll use placeholder or just dictionary
  },
  'developer().revokeKey': {
    apiClass: 'DeveloperApi',
    apiVar: 'developerApi',
    method: 'DeveloperControllerDeleteApiKey',
    kotlinMethod: 'developerControllerDeleteApiKey',
  },
  'developer().getAppPortal': {
    apiClass: 'DeveloperApi',
    apiVar: 'developerApi',
    method: 'DeveloperControllerGetAppPortalUrl',
    kotlinMethod: 'developerControllerGetAppPortalUrl',
  },
  'developer().listWebhooks': {
    apiClass: 'DeveloperApi',
    apiVar: 'developerApi',
    method: 'DeveloperControllerGetWebhookEndpoints',
    kotlinMethod: 'developerControllerGetWebhookEndpoints',
  },
  'developer().createWebhook': {
    apiClass: 'DeveloperApi',
    apiVar: 'developerApi',
    method: 'DeveloperControllerCreateWebhookEndpoint',
    kotlinMethod: 'developerControllerCreateWebhookEndpoint',
  },
  'developer().updateWebhook': {
    apiClass: 'DeveloperApi',
    apiVar: 'developerApi',
    method: 'DeveloperControllerUpdateWebhookEndpoint',
    kotlinMethod: 'developerControllerUpdateWebhookEndpoint',
  },
  'developer().deleteWebhook': {
    apiClass: 'DeveloperApi',
    apiVar: 'developerApi',
    method: 'DeveloperControllerDeleteWebhookEndpoint',
    kotlinMethod: 'developerControllerDeleteWebhookEndpoint',
  },
  'developer().getWebhook': {
    apiClass: 'DeveloperApi',
    apiVar: 'developerApi',
    method: 'DeveloperControllerGetWebhookEndpoint',
    kotlinMethod: 'developerControllerGetWebhookEndpoint',
  },
  'developer().listWebhookDeliveries': {
    apiClass: 'DeveloperApi',
    apiVar: 'developerApi',
    method: 'DeveloperControllerGetWebhookDeliveries',
    kotlinMethod: 'developerControllerGetWebhookDeliveries',
  },
  'webhookEndpoint().list': {
    apiClass: 'WebhookEndpointApi',
    apiVar: 'webhookEndpointApi',
    method: 'OperationalWebhookController_list',
    kotlinMethod: 'operationalWebhookControllerList',
  },
  'webhookEndpoint().create': {
    apiClass: 'WebhookEndpointApi',
    apiVar: 'webhookEndpointApi',
    method: 'OperationalWebhookController_create',
    kotlinMethod: 'operationalWebhookControllerCreate',
    params: 'OperationalWebhookEndpointInDto',
  },
  'webhookEndpoint().get': {
    apiClass: 'WebhookEndpointApi',
    apiVar: 'webhookEndpointApi',
    method: 'OperationalWebhookController_get',
    kotlinMethod: 'operationalWebhookControllerGet',
  },
  'webhookEndpoint().update': {
    apiClass: 'WebhookEndpointApi',
    apiVar: 'webhookEndpointApi',
    method: 'OperationalWebhookController_update',
    kotlinMethod: 'operationalWebhookControllerUpdate',
    params: 'OperationalWebhookEndpointUpdateDto',
  },
  'webhookEndpoint().delete': {
    apiClass: 'WebhookEndpointApi',
    apiVar: 'webhookEndpointApi',
    method: 'OperationalWebhookController_delete',
    kotlinMethod: 'operationalWebhookControllerDelete',
  },
  'webhookEndpoint().getHeaders': {
    apiClass: 'WebhookEndpointApi',
    apiVar: 'webhookEndpointApi',
    method: 'OperationalWebhookController_getHeaders',
    kotlinMethod: 'operationalWebhookControllerGetHeaders',
  },
  'webhookEndpoint().updateHeaders': {
    apiClass: 'WebhookEndpointApi',
    apiVar: 'webhookEndpointApi',
    method: 'OperationalWebhookController_updateHeaders',
    kotlinMethod: 'operationalWebhookControllerUpdateHeaders',
    params: 'OperationalWebhookEndpointHeadersInDto',
  },
  'webhookEndpoint().getSecret': {
    apiClass: 'WebhookEndpointApi',
    apiVar: 'webhookEndpointApi',
    method: 'OperationalWebhookController_getSecret',
    kotlinMethod: 'operationalWebhookControllerGetSecret',
  },
  'webhookEndpoint().rotateSecret': {
    apiClass: 'WebhookEndpointApi',
    apiVar: 'webhookEndpointApi',
    method: 'OperationalWebhookController_rotateSecret',
    kotlinMethod: 'operationalWebhookControllerRotateSecret',
    params: 'OperationalWebhookEndpointSecretInDto',
  },
  'disputes().list': {
    apiClass: 'DisputesApi',
    apiVar: 'disputesApi',
    method: 'DisputesList',
    kotlinMethod: 'disputesList',
  },
  'disputes().get': {
    apiClass: 'DisputesApi',
    apiVar: 'disputesApi',
    method: 'DisputesGet',
    kotlinMethod: 'disputesGet',
  },
  'disputes().updateEvidence': {
    apiClass: 'DisputesApi',
    apiVar: 'disputesApi',
    method: 'DisputesUpdateEvidence',
    kotlinMethod: 'disputesUpdateEvidence',
    params: 'DisputeEvidenceUpdate',
  },
  'disputes().submitEvidence': {
    apiClass: 'DisputesApi',
    apiVar: 'disputesApi',
    method: 'DisputesSubmitEvidence',
    kotlinMethod: 'disputesSubmitEvidence',
  },
  'refunds().list': {
    apiClass: 'RefundsChargebacksApi',
    apiVar: 'refundsChargebacksApi',
    method: 'RefundsList',
    kotlinMethod: 'refundsList',
  },
  'refunds().get': {
    apiClass: 'RefundsChargebacksApi',
    apiVar: 'refundsChargebacksApi',
    method: 'RefundsGet',
    kotlinMethod: 'refundsGet',
  },
  'digitalFiles().list': {
    apiClass: 'DigitalFileApi',
    apiVar: 'digitalFileApi',
    method: 'DigitalFileControllerFindAll',
    kotlinMethod: 'digitalFileControllerFindAll',
  },
  'digitalFiles().create': {
    apiClass: 'DigitalFileApi',
    apiVar: 'digitalFileApi',
    method: 'DigitalFileControllerCreate',
    kotlinMethod: 'digitalFileControllerCreate',
    noParams: true,
  },
  'digitalFiles().delete': {
    apiClass: 'DigitalFileApi',
    apiVar: 'digitalFileApi',
    method: 'DigitalFileControllerRemove',
    kotlinMethod: 'digitalFileControllerRemove',
  },
  'licenses().create': {
    apiClass: 'LicenseApi',
    apiVar: 'licenseApi',
    method: 'LicensesCreate',
    kotlinMethod: 'licensesCreate',
    params: 'LicensesCreateRequest',
  },
  'licenses().list': {
    apiClass: 'LicenseApi',
    apiVar: 'licenseApi',
    method: 'LicensesList',
    kotlinMethod: 'licensesList',
  },
  'licenses().get': {
    apiClass: 'LicenseApi',
    apiVar: 'licenseApi',
    method: 'LicensesGet',
    kotlinMethod: 'licensesGet',
  },
  'licenses().update': {
    apiClass: 'LicenseApi',
    apiVar: 'licenseApi',
    method: 'LicensesUpdate',
    kotlinMethod: 'licensesUpdate',
    params: 'LicensesUpdateRequest',
  },
  'licenses().toggleStatus': {
    apiClass: 'LicenseApi',
    apiVar: 'licenseApi',
    method: 'LicensesToggle',
    kotlinMethod: 'licensesToggle',
  },
  'licenses().forceDeleteInstanceAdmin': {
    apiClass: 'LicenseApi',
    apiVar: 'licenseApi',
    method: 'LicensesDeleteInstance',
    kotlinMethod: 'licensesDeleteInstance',
  },
  'licenses().getInstanceAdmin': {
    apiClass: 'LicenseApi',
    apiVar: 'licenseApi',
    method: 'LicensesGetInstance',
    kotlinMethod: 'licensesGetInstance',
  },
  'licenses().getInstancesAdmin': {
    apiClass: 'LicenseApi',
    apiVar: 'licenseApi',
    method: 'LicensesGetInstances',
    kotlinMethod: 'licensesGetInstances',
  },
  'licenses().updateInstanceAdmin': {
    apiClass: 'LicenseApi',
    apiVar: 'licenseApi',
    method: 'LicensesUpdateInstance',
    kotlinMethod: 'licensesUpdateInstance',
    params: 'UpdateInstanceDto',
  },
  'licenses().verify': {
    apiClass: 'LicenseKeysClientApi',
    apiVar: 'licenseKeysClientApi',
    method: 'LicensesVerify',
    kotlinMethod: 'licensesVerify',
    params: 'LicensesVerifyRequest',
  },
  'licenses().activate': {
    apiClass: 'LicenseKeysClientApi',
    apiVar: 'licenseKeysClientApi',
    method: 'LicensesActivate',
    kotlinMethod: 'licensesActivate',
    params: 'LicensesActivateRequest',
  },
  'licenses().deactivateInstanceClient': {
    apiClass: 'LicenseKeysClientApi',
    apiVar: 'licenseKeysClientApi',
    method: 'LicensesDeactivate',
    kotlinMethod: 'licensesDeactivate',
    params: 'LicensesDeactivateRequest',
  },
  'licenses().getInstancesClient': {
    apiClass: 'LicenseKeysClientApi',
    apiVar: 'licenseKeysClientApi',
    method: 'LicensesInstances',
    kotlinMethod: 'licensesInstances',
  },
  'brands().create': {
    apiClass: 'BrandsApi', // wait, actually not present in openapi anymore, but we translate it anyway
    apiVar: 'brandsApi',
    method: 'BrandsCreate',
    kotlinMethod: 'brandsCreate',
    params: 'BrandCreate',
  },
  'brands().list': {
    apiClass: 'BrandsApi',
    apiVar: 'brandsApi',
    method: 'BrandsList',
    kotlinMethod: 'brandsList',
  },
  'brands().get': {
    apiClass: 'BrandsApi',
    apiVar: 'brandsApi',
    method: 'BrandsGet',
    kotlinMethod: 'brandsGet',
  },
  'brands().update': {
    apiClass: 'BrandsApi',
    apiVar: 'brandsApi',
    method: 'BrandsUpdate',
    kotlinMethod: 'brandsUpdate',
    params: 'BrandUpdate',
  },
  'orders().list': {
    apiClass: 'OrdersApi',
    apiVar: 'ordersApi',
    method: 'OrdersList',
    kotlinMethod: 'ordersList',
  },
  'orders().get': {
    apiClass: 'OrdersApi',
    apiVar: 'ordersApi',
    method: 'OrdersGet',
    kotlinMethod: 'ordersGet',
  },
  'orders().updateBilling': {
    apiClass: 'OrdersApi',
    apiVar: 'ordersApi',
    method: 'OrdersUpdate',
    kotlinMethod: 'ordersUpdate',
    params: 'OrderUpdate',
  },
  'orders().refund': {
    apiClass: 'OrdersApi',
    apiVar: 'ordersApi',
    method: 'RefundsCreate',
    kotlinMethod: 'refundsCreate',
    params: 'OrderRefundCreate',
  },
  'orders().getInvoice': {
    apiClass: 'OrdersApi',
    apiVar: 'ordersApi',
    method: 'OrdersGetInvoice',
    kotlinMethod: 'ordersGetInvoice',
  },
  'customers().list': {
    apiClass: 'CustomersApi',
    apiVar: 'customersApi',
    method: 'CustomersList',
    kotlinMethod: 'customersList',
  },
  'customers().get': {
    apiClass: 'CustomersApi',
    apiVar: 'customersApi',
    method: 'CustomersGet',
    kotlinMethod: 'customersGet',
  },
  'customers().create': {
    apiClass: 'CustomersApi',
    apiVar: 'customersApi',
    method: 'CustomersCreate',
    kotlinMethod: 'customersCreate',
    params: 'CreateCustomerDto',
  },
  'customers().update': {
    apiClass: 'CustomersApi',
    apiVar: 'customersApi',
    method: 'CustomersUpdate',
    kotlinMethod: 'customersUpdate',
    params: 'UpdateCustomerDto',
  },
  'customers().generateInviteLink': {
    apiClass: 'CustomersApi',
    apiVar: 'customersApi',
    method: 'CustomersGenerateInvite',
    kotlinMethod: 'customersGenerateInvite',
  },
  'checkoutLinks().list': {
    apiClass: 'CheckoutLinksApi',
    apiVar: 'checkoutLinksApi',
    method: 'CheckoutLinksList',
    kotlinMethod: 'checkoutLinksList',
  },
  'checkoutLinks().get': {
    apiClass: 'CheckoutLinksApi',
    apiVar: 'checkoutLinksApi',
    method: 'CheckoutLinksGet',
    kotlinMethod: 'checkoutLinksGet',
  },
  'checkoutLinks().create': {
    apiClass: 'CheckoutLinksApi',
    apiVar: 'checkoutLinksApi',
    method: 'CheckoutLinksCreate',
    kotlinMethod: 'checkoutLinksCreate',
    params: 'CreateCheckoutLinkDto',
  },
  'checkoutLinks().update': {
    apiClass: 'CheckoutLinksApi',
    apiVar: 'checkoutLinksApi',
    method: 'CheckoutLinksUpdate',
    kotlinMethod: 'checkoutLinksUpdate',
    params: 'UpdateCheckoutLinkDto',
  },
  'checkoutLinks().delete': {
    apiClass: 'CheckoutLinksApi',
    apiVar: 'checkoutLinksApi',
    method: 'CheckoutLinksDelete',
    kotlinMethod: 'checkoutLinksDelete',
  },
  'collections().list': {
    apiClass: 'CollectionsApi',
    apiVar: 'collectionsApi',
    method: 'CollectionsList',
    kotlinMethod: 'collectionsList',
  },
  'collections().listArchived': {
    apiClass: 'CollectionsApi',
    apiVar: 'collectionsApi',
    method: 'CollectionsListArchived',
    kotlinMethod: 'collectionsListArchived',
  },
  'collections().get': {
    apiClass: 'CollectionsApi',
    apiVar: 'collectionsApi',
    method: 'CollectionsGet',
    kotlinMethod: 'collectionsGet',
  },
  'collections().create': {
    apiClass: 'CollectionsApi',
    apiVar: 'collectionsApi',
    method: 'CollectionsCreate',
    kotlinMethod: 'collectionsCreate',
    params: 'CreateCollectionDto',
  },
  'collections().update': {
    apiClass: 'CollectionsApi',
    apiVar: 'collectionsApi',
    method: 'CollectionsUpdate',
    kotlinMethod: 'collectionsUpdate',
    params: 'UpdateCollectionDto',
  },
  'collections().archive': {
    apiClass: 'CollectionsApi',
    apiVar: 'collectionsApi',
    method: 'CollectionsArchive',
    kotlinMethod: 'collectionsArchive',
  },
  'collections().unarchive': {
    apiClass: 'CollectionsApi',
    apiVar: 'collectionsApi',
    method: 'CollectionsUnarchive',
    kotlinMethod: 'collectionsUnarchive',
  },
  'collections().addProducts': {
    apiClass: 'CollectionsApi',
    apiVar: 'collectionsApi',
    method: 'CollectionsAddProducts',
    kotlinMethod: 'collectionsAddProducts',
    params: 'AddCollectionProductsDto',
  },
  'collections().updateProductPosition': {
    apiClass: 'CollectionsApi',
    apiVar: 'collectionsApi',
    method: 'CollectionsUpdateProduct',
    kotlinMethod: 'collectionsUpdateProduct',
    params: 'UpdateCollectionProductDto',
  },
  'collections().removeProduct': {
    apiClass: 'CollectionsApi',
    apiVar: 'collectionsApi',
    method: 'CollectionsDeleteProduct',
    kotlinMethod: 'collectionsDeleteProduct',
  },
  'discounts().list': {
    apiClass: 'DiscountsApi',
    apiVar: 'discountsApi',
    method: 'DiscountsList',
    kotlinMethod: 'discountsList',
  },
  'discounts().get': {
    apiClass: 'DiscountsApi',
    apiVar: 'discountsApi',
    method: 'DiscountsGet',
    kotlinMethod: 'discountsGet',
  },
  'discounts().create': {
    apiClass: 'DiscountsApi',
    apiVar: 'discountsApi',
    method: 'DiscountsCreate',
    kotlinMethod: 'discountsCreate',
    params: 'DiscountCreate',
  },
  'discounts().update': {
    apiClass: 'DiscountsApi',
    apiVar: 'discountsApi',
    method: 'DiscountsUpdate',
    kotlinMethod: 'discountsUpdate',
    params: 'DiscountUpdate',
  },
  'discounts().delete': {
    apiClass: 'DiscountsApi',
    apiVar: 'discountsApi',
    method: 'DiscountsDelete',
    kotlinMethod: 'discountsDelete',
  },
  'discounts().validate': {
    apiClass: 'DiscountsApi',
    apiVar: 'discountsApi',
    method: 'DiscountsValidate',
    kotlinMethod: 'discountsValidate',
  },
  'meters().getQuantities': {
    apiClass: 'MetersApi',
    apiVar: 'metersApi',
    method: 'MetersGetQuantities',
    kotlinMethod: 'metersGetQuantities',
  },
  'meters().listEvents': {
    apiClass: 'MetersApi',
    apiVar: 'metersApi',
    method: 'MetersGetEvents',
    kotlinMethod: 'metersGetEvents',
  },
};

const modelMappings = {
  'CheckoutSessionCreateParams': 'CreateCheckoutDto',
  'CheckoutSession': 'CheckoutResponseDto',
  'SubscriptionListParams': '',
  'SubscriptionActionResult': 'SubscriptionsAction201Response',
  'ProductCreateParams': 'ProductCreate',
  'ProductUpdateParams': 'ProductUpdate',
  'AddonCreateParams': 'AddonCreate',
  'AddonUpdateParams': 'AddonUpdate',
  'MeterCreateParams': 'CreateMeterDto',
  'MeterUpdateParams': 'UpdateMeterDto',
  'MeterIngestParams': 'MeterIngestRequestDto',
  'CustomerCreateParams': 'CreateCustomerDto',
  'CustomerUpdateParams': 'UpdateCustomerDto',
  'CheckoutLinkCreateParams': 'CreateCheckoutLinkDto',
  'CheckoutLinkUpdateParams': 'UpdateCheckoutLinkDto',
  'CollectionCreateParams': 'CreateCollectionDto',
  'CollectionUpdateParams': 'UpdateCollectionDto',
  'CollectionAddProductsParams': 'AddCollectionProductsDto',
  'CollectionUpdateProductPositionParams': 'UpdateCollectionProductDto',
  'DiscountCreateParams': 'DiscountCreate',
  'DiscountUpdateParams': 'DiscountUpdate',
  'DisputeEvidenceParams': 'DisputeEvidenceUpdate',
  'DigitalFileCreateParams': 'Object',
  'LicenseCreateParams': 'LicensesCreateRequest',
  'LicenseUpdateParams': 'LicensesUpdateRequest',
  'LicenseVerifyParams': 'LicensesVerifyRequest',
  'LicenseActivateParams': 'LicensesActivateRequest',
  'LicenseDeactivateParams': 'LicensesDeactivateRequest',
  'InstanceUpdateParams': 'UpdateInstanceDto',
  'OrderUpdateParams': 'OrderUpdate',
  'OrderRefundParams': 'OrderRefundCreate',
  'BillingAddress': 'OrderBilling',
  'ApiKeyCreateParams': 'CreateApiKeyDto',
  'WebhookCreateParams': 'CreateWebhookDto',
  'WebhookUpdateParams': 'UpdateWebhookDto',
  'OperationalWebhookEndpointInDto': 'OperationalWebhookEndpointInDto',
  'OperationalWebhookEndpointUpdateDto': 'OperationalWebhookEndpointUpdateDto',
  'OperationalWebhookEndpointHeadersInDto': 'OperationalWebhookEndpointHeadersInDto',
  'OperationalWebhookEndpointSecretInDto': 'OperationalWebhookEndpointSecretInDto',
};

// Translate Java snippet to C#
function translateJavaToCsharp(javaSource) {
  if (javaSource.includes('com.svix.Webhook')) {
    return `using Svix;
using System;
using System.Net;

// Your webhook signing secret (from dashboard)
string secret = "whsec_...";

// The headers and raw request body string
WebHeaderCollection headers = GetRequestHeaders();
string payload = GetRawRequestBody();

try {
    Webhook wh = new Webhook(secret);
    wh.Verify(payload, headers);
    Console.WriteLine("Webhook verified successfully!");
} catch (WebhookVerificationException e) {
    Console.Error.WriteLine("Verification failed: " + e.Message);
}`;
  }
  let source = javaSource;

  // Replace imports
  source = source.replace(/import com\.solifyn\.SolifynClient;[\s\S]*?import com\.solifyn\.models\..*?;/g, () => {
    return `using Solifyn.Api;\nusing Solifyn.Client;\nusing Solifyn.Model;\nusing System;\nusing System.Collections.Generic;`;
  });
  source = source.replace(/import com\.solifyn\.SolifynClient;[\s\S]*?import java\.math\.BigDecimal;/g, () => {
    return `using Solifyn.Api;\nusing Solifyn.Client;\nusing Solifyn.Model;\nusing System;\nusing System.Collections.Generic;`;
  });
  source = source.replace(/import com\.solifyn\.SolifynClient;/g, 
    `using Solifyn.Api;\nusing Solifyn.Client;\nusing Solifyn.Model;\nusing System;\nusing System.Collections.Generic;`);

  // Client init
  source = source.replace(/SolifynClient client = new SolifynClient\("your_private_api_key_here"\);/g, 
    `Configuration config = new Configuration();\nconfig.AccessToken = "your_private_api_key_here";`);

  // System.out.println -> Console.WriteLine
  source = source.replace(/System\.out\.println\((.*?)\);/g, "Console.WriteLine($1);");
  // BigDecimal -> M (decimal)
  source = source.replace(/new BigDecimal\("(.*?)"\)/g, "$1M");
  // Map.of -> new Dictionary
  source = source.replace(/Map\.of\("(.*?)", "(.*?)"\)/g, 'new Dictionary<string, string> { { "$1", "$2" } }');
  // List.of -> new List
  source = source.replace(/List\.of\((.*?)\)/g, 'new List<string> { $1 }');

  // Find API calls like client.checkout().createSession(...)
  // E.g., client.checkout().createSession( ... )
  // We can do search and replace for each mapping key:
  for (const [key, map] of Object.entries(mappings)) {
    const javaRegexStr = `client\\.${key.replace(/([()])/g, '\\$1')}\\(([^]*?)\\)`;
    const javaRegex = new RegExp(javaRegexStr, 'g');

    source = source.replace(javaRegex, (m, args) => {
      // Find if we need to declare the api variable
      const initLine = `var ${map.apiVar} = new ${map.apiClass}(config);\n`;
      let finalArgs = translateJavaArgsToCsharp(args, map.params);
      if (map.appendCsharp) {
        finalArgs += map.appendCsharp;
      }
      return `${initLine}${map.apiVar}.${map.method}(${finalArgs})`;
    });
  }

  // General builder replacements
  source = source.replace(/(\w+)\.builder\(\)/g, 'new $1()');
  // Replace setter builder calls e.g. .productId("...")
  // We can do regex for setting properties
  source = source.replace(/\.([a-zA-Z0-9_]+)\((.*?)\)/g, (match, prop, val) => {
    // If it's a builder chain item, convert to C# property initializer format
    // But wait! We need to distinguish between builder chain items and normal method calls.
    // If it's followed by another builder chain or .build(), it's a builder chain.
    // E.g., if prop is build or builder or get* or list or get, it's not a builder setter.
    if (prop === 'build' || prop === 'builder' || prop.startsWith('get') || prop === 'list' || prop === 'create' || prop === 'update' || prop === 'delete' || prop === 'archive' || prop === 'unarchive') {
      return match;
    }
    // Convert property name: first char uppercase
    const propUpper = prop.charAt(0).toUpperCase() + prop.slice(1);
    return `\n    ${propUpper} = ${val},`;
  });

  // Replace final build()
  source = source.replace(/\.build\(\)/g, '');

  // Map model names
  for (const [javaModel, csModel] of Object.entries(modelMappings)) {
    if (csModel) {
      const regex = new RegExp(`\\b${javaModel}\\b`, 'g');
      source = source.replace(regex, csModel);
    }
  }

  // Fix return type declarations in snippets (e.g. CheckoutSession session = ...)
  // CheckoutSession in Java is now CheckoutResponseDto in C#
  // We already ran model mappings, so we got CheckoutResponseDto session = ...
  // Let's replace return assignments to var or typed:
  // e.g. "CheckoutResponseDto session = " -> "CheckoutResponseDto session = " (already handled by model mappings)

  // Fix get* method calls on variables
  source = source.replace(/\.(\w+)\.get([A-Z])(\w+)\(\)/g, '.$1.$2$3'); // e.g. session.getCheckoutUrl() -> session.CheckoutUrl
  source = source.replace(/\.get([A-Z])(\w+)\(\)/g, '.$1$2'); // e.g. session.getCheckoutUrl() -> session.CheckoutUrl

  // Fix new Dictionary properties
  // E.g., CustomFields = new Dictionary...
  source = source.replace(/CustomFields = new Dictionary<string, string> { { "(.*?)", "(.*?)" } }/g, 
    'CustomFields = new Dictionary<string, string> { { "$1", "$2" } }');

  return source;
}

// Convert Java argument block to C# arguments
function translateJavaArgsToCsharp(args, paramClass) {
  let cleanArgs = args.trim();
  if (cleanArgs === '') return '';

  if (paramClass) {
    // If the java args contains a builder, convert it to a new model initializer
    if (cleanArgs.includes('.builder()')) {
      // Find the inner builder chain
      // e.g. CheckoutSessionCreateParams.builder().productId(...).build()
      // Let's replace the builder invocation
      let inner = cleanArgs
        .replace(/CheckoutSessionCreateParams\.builder\(\)/g, `new CreateCheckoutDto`)
        .replace(/CheckoutSessionCreateParams/g, `CreateCheckoutDto`)
        .replace(/ProductCreateParams/g, `ProductCreate`)
        .replace(/ProductUpdateParams/g, `ProductUpdate`)
        .replace(/AddonCreateParams/g, `AddonCreate`)
        .replace(/AddonUpdateParams/g, `AddonUpdate`)
        .replace(/MeterCreateParams/g, `CreateMeterDto`)
        .replace(/MeterUpdateParams/g, `UpdateMeterDto`)
        .replace(/MeterIngestParams/g, `MeterIngestRequestDto`)
        .replace(/CustomerCreateParams/g, `CreateCustomerDto`)
        .replace(/CustomerUpdateParams/g, `UpdateCustomerDto`)
        .replace(/CheckoutLinkCreateParams/g, `CreateCheckoutLinkDto`)
        .replace(/CheckoutLinkUpdateParams/g, `UpdateCheckoutLinkDto`)
        .replace(/CollectionCreateParams/g, `CreateCollectionDto`)
        .replace(/CollectionUpdateParams/g, `UpdateCollectionDto`)
        .replace(/CollectionAddProductsParams/g, `AddCollectionProductsDto`)
        .replace(/CollectionUpdateProductPositionParams/g, `UpdateCollectionProductDto`)
        .replace(/DiscountCreateParams/g, `DiscountCreate`)
        .replace(/DiscountUpdateParams/g, `DiscountUpdate`)
        .replace(/DisputeEvidenceParams/g, `DisputeEvidenceUpdate`)
        .replace(/DigitalFileCreateParams/g, `Object`)
        .replace(/LicenseCreateParams/g, `LicensesCreateRequest`)
        .replace(/LicenseUpdateParams/g, `LicensesUpdateRequest`)
        .replace(/LicenseVerifyParams/g, `LicensesVerifyRequest`)
        .replace(/LicenseActivateParams/g, `LicensesActivateRequest`)
        .replace(/LicenseDeactivateParams/g, `LicensesDeactivateRequest`)
        .replace(/InstanceUpdateParams/g, `UpdateInstanceDto`)
        .replace(/OrderUpdateParams/g, `OrderUpdate`)
        .replace(/OrderRefundParams/g, `OrderRefundCreate`)
        .replace(/BillingAddress/g, `OrderBilling`)
        .replace(/\.builder\(\)/g, '')
        .replace(/\.build\(\)/g, '');

      // Replace builder setters e.g. .productId("...") -> ProductId = "..."
      inner = inner.replace(/\.([a-zA-Z0-9_]+)\((.*?)\)/g, (match, prop, val) => {
        const propUpper = prop.charAt(0).toUpperCase() + prop.slice(1);
        if (propUpper === 'PutCustomField') {
          // Special case: .putCustomField("userId", "user_9983")
          // In Java: .putCustomField("key", "val")
          // In C#: CustomFields = new Dictionary<string, string> { { "key", "val" } }
          const argsMatch = val.match(/"(.*?)"\s*,\s*"(.*?)"/);
          if (argsMatch) {
            return `\n    CustomFields = new Dictionary<string, string> { { "${argsMatch[1]}", "${argsMatch[2]}" } },`;
          }
        }
        return `\n    ${propUpper} = ${val},`;
      });

      // Wrap in constructor + object initializer
      return inner;
    }
  }

  // Otherwise, return args directly
  return cleanArgs;
}

// Translate Java snippet to Kotlin
function translateJavaToKotlin(javaSource) {
  if (javaSource.includes('com.svix.Webhook')) {
    return `import com.svix.Webhook
import com.svix.exceptions.WebhookVerificationError

// Your webhook signing secret (from dashboard)
val secret = "whsec_..."

// The headers and raw request body string
val headers: Map<String, List<String>> = getRequestHeaders()
val payload = getRawRequestBody()

try {
    val wh = Webhook(secret)
    val verified = wh.verify(payload, headers)
    println("Webhook verified payload: \${verified}")
} catch (e: WebhookVerificationError) {
    System.err.println("Verification failed: \${e.message}")
}`;
  }
  let source = javaSource;

  // Replace imports
  source = source.replace(/import com\.solifyn\.SolifynClient;[\s\S]*?import com\.solifyn\.models\..*?;/g, () => {
    return `import com.solifyn.infrastructure.ApiClient\nimport com.solifyn.api.*\nimport com.solifyn.model.*`;
  });
  source = source.replace(/import com\.solifyn\.SolifynClient;[\s\S]*?import java\.math\.BigDecimal;/g, () => {
    return `import com.solifyn.infrastructure.ApiClient\nimport com.solifyn.api.*\nimport com.solifyn.model.*\nimport java.math.BigDecimal`;
  });
  source = source.replace(/import com\.solifyn\.SolifynClient;/g, 
    `import com.solifyn.infrastructure.ApiClient\nimport com.solifyn.api.*\nimport com.solifyn.model.*`);

  // Client init
  source = source.replace(/SolifynClient client = new SolifynClient\("your_private_api_key_here"\);/g, 
    `ApiClient.accessToken = "your_private_api_key_here"`);

  // System.out.println -> println
  source = source.replace(/System\.out\.println\((.*?)\);/g, "println($1)");
  // BigDecimal -> BigDecimal("...")
  source = source.replace(/new BigDecimal\("(.*?)"\)/g, 'BigDecimal("$1")');
  // Map.of -> mapOf
  source = source.replace(/Map\.of\("(.*?)", "(.*?)"\)/g, 'mapOf("$1" to "$2")');
  // List.of -> listOf
  source = source.replace(/List\.of\((.*?)\)/g, 'listOf($1)');

  // API calls
  for (const [key, map] of Object.entries(mappings)) {
    const javaRegexStr = `client\\.${key.replace(/([()])/g, '\\$1')}\\(([^]*?)\\)`;
    const javaRegex = new RegExp(javaRegexStr, 'g');

    source = source.replace(javaRegex, (m, args) => {
      const initLine = `val ${map.apiVar} = ${map.apiClass}()\n`;
      let finalArgs = translateJavaArgsToKotlin(args, map.params);
      if (map.appendKotlin) {
        finalArgs += map.appendKotlin;
      }
      return `${initLine}${map.apiVar}.${map.kotlinMethod}(${finalArgs})`;
    });
  }

  // Replace builders
  source = source.replace(/(\w+)\.builder\(\)/g, '$1(');
  source = source.replace(/\.build\(\)/g, ')');

  // Replace setter builder calls e.g. .productId("...") -> productId = "..."
  source = source.replace(/\.([a-zA-Z0-9_]+)\((.*?)\)/g, (match, prop, val) => {
    if (prop === 'build' || prop === 'builder' || prop.startsWith('get') || prop === 'list' || prop === 'create' || prop === 'update' || prop === 'delete' || prop === 'archive' || prop === 'unarchive') {
      return match;
    }
    return `\n    ${prop} = ${val},`;
  });

  // Map model names
  for (const [javaModel, kotlinModel] of Object.entries(modelMappings)) {
    if (kotlinModel) {
      const regex = new RegExp(`\\b${javaModel}\\b`, 'g');
      source = source.replace(regex, kotlinModel);
    }
  }

  // Type definitions: CheckoutSession session = ... -> val session = ...
  source = source.replace(/^[ \t]*[A-Z]\w+ (\w+) = /gm, 'val $1 = ');
  source = source.replace(/^[ \t]*[A-Z]\w+List (\w+) = /gm, 'val $1 = ');

  // Fix getter calls: session.getCheckoutUrl() -> session.checkoutUrl
  source = source.replace(/\.get([A-Z])(\w+)\(\)/g, (match, firstLetter, rest) => {
    return '.' + firstLetter.toLowerCase() + rest;
  });

  // String interpolation fix
  source = source.replace(/"(.*?): " \+ (\w+)\.(\w+)/g, '"$1: \${$2.$3}"');
  source = source.replace(/"(.*?): " \+ (\w+)/g, '"$1: \${$2}"');

  return source;
}

function translateJavaArgsToKotlin(args, paramClass) {
  let cleanArgs = args.trim();
  if (cleanArgs === '') return '';

  if (paramClass) {
    if (cleanArgs.includes('.builder()')) {
      let inner = cleanArgs
        .replace(/CheckoutSessionCreateParams\.builder\(\)/g, `CreateCheckoutDto`)
        .replace(/CheckoutSessionCreateParams/g, `CreateCheckoutDto`)
        .replace(/ProductCreateParams/g, `ProductCreate`)
        .replace(/ProductUpdateParams/g, `ProductUpdate`)
        .replace(/AddonCreateParams/g, `AddonCreate`)
        .replace(/AddonUpdateParams/g, `AddonUpdate`)
        .replace(/MeterCreateParams/g, `CreateMeterDto`)
        .replace(/MeterUpdateParams/g, `UpdateMeterDto`)
        .replace(/MeterIngestParams/g, `MeterIngestRequestDto`)
        .replace(/CustomerCreateParams/g, `CreateCustomerDto`)
        .replace(/CustomerUpdateParams/g, `UpdateCustomerDto`)
        .replace(/CheckoutLinkCreateParams/g, `CreateCheckoutLinkDto`)
        .replace(/CheckoutLinkUpdateParams/g, `UpdateCheckoutLinkDto`)
        .replace(/CollectionCreateParams/g, `CreateCollectionDto`)
        .replace(/CollectionUpdateParams/g, `UpdateCollectionDto`)
        .replace(/CollectionAddProductsParams/g, `AddCollectionProductsDto`)
        .replace(/CollectionUpdateProductPositionParams/g, `UpdateCollectionProductDto`)
        .replace(/DiscountCreateParams/g, `DiscountCreate`)
        .replace(/DiscountUpdateParams/g, `DiscountUpdate`)
        .replace(/DisputeEvidenceParams/g, `DisputeEvidenceUpdate`)
        .replace(/DigitalFileCreateParams/g, `Any`)
        .replace(/LicenseCreateParams/g, `LicensesCreateRequest`)
        .replace(/LicenseUpdateParams/g, `LicensesUpdateRequest`)
        .replace(/LicenseVerifyParams/g, `LicensesVerifyRequest`)
        .replace(/LicenseActivateParams/g, `LicensesActivateRequest`)
        .replace(/LicenseDeactivateParams/g, `LicensesDeactivateRequest`)
        .replace(/InstanceUpdateParams/g, `UpdateInstanceDto`)
        .replace(/OrderUpdateParams/g, `OrderUpdate`)
        .replace(/OrderRefundParams/g, `OrderRefundCreate`)
        .replace(/BillingAddress/g, `OrderBilling`)
        .replace(/\.builder\(\)/g, '')
        .replace(/\.build\(\)/g, '');

      inner = inner.replace(/\.([a-zA-Z0-9_]+)\((.*?)\)/g, (match, prop, val) => {
        if (prop === 'putCustomField') {
          const argsMatch = val.match(/"(.*?)"\s*,\s*"(.*?)"/);
          if (argsMatch) {
            return `\n    customFields = mapOf("${argsMatch[1]}" to "${argsMatch[2]}"),`;
          }
        }
        return `\n    ${prop} = ${val},`;
      });

      return inner;
    }
  }

  return cleanArgs;
}

// Perform translation and write files
let csharpContent = javaContent;
// Parse java.ts and find each buildSamples invocation to replace its inner Java string
const buildSamplesRegex = /buildSamples\(\s*`([\s\S]*?)`\s*\)/g;

csharpContent = csharpContent.replace(buildSamplesRegex, (match, javaSource) => {
  const translated = translateJavaToCsharp(javaSource);
  return `buildSamples(\n\`${translated}\`\n        )`;
});
// Replace overall structure
csharpContent = csharpContent
  .replace("function buildSamples(javaSource: string)", "function buildSamples(csharpSource: string)")
  .replace("'java'", "'csharp'")
  .replace("'Java SDK'", "'C# SDK'")
  .replace("javaSource", "csharpSource");

fs.writeFileSync(csharpFile, csharpContent, 'utf8');
console.log('Successfully wrote C# samples to:', csharpFile);

let kotlinContent = javaContent;
kotlinContent = kotlinContent.replace(buildSamplesRegex, (match, javaSource) => {
  const translated = translateJavaToKotlin(javaSource);
  const escapedTranslated = translated.replace(/\$\{/g, '\\${');
  return `buildSamples(\n\`${escapedTranslated}\`\n        )`;
});
kotlinContent = kotlinContent
  .replace("function buildSamples(javaSource: string)", "function buildSamples(kotlinSource: string)")
  .replace("'java'", "'kotlin'")
  .replace("'Java SDK'", "'Kotlin SDK'")
  .replace("javaSource", "kotlinSource");

fs.writeFileSync(kotlinFile, kotlinContent, 'utf8');
console.log('Successfully wrote Kotlin samples to:', kotlinFile);
