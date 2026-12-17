function buildSamples(csharpSource: string) {
    return [
        {
            lang: 'csharp',
            label: 'C# SDK',
            source: csharpSource,
        }
    ];
}

export default function getCodeSamples(pathKey: string, method: string): any[] | null {
    const norm = (pathKey.endsWith('/') ? pathKey.slice(0, -1) : pathKey).toLowerCase();
    const m = method.toLowerCase();

    if (norm === '/v1/checkout/create' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var checkoutApi = new CheckoutApi(config);
var createCheckoutDto = new CreateCheckoutDto {
    ProductId = "prod_7oQUIde...",
    Quantity = 1m,
    CustomerEmail = "customer@example.com",
    CustomFields = new Dictionary<string, object> { { "userId", "user_9983" } },
};

try {
    var result = checkoutApi.CheckoutCreate(createCheckoutDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling CheckoutApi.CheckoutCreate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/checkout/session/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var checkoutApi = new CheckoutApi(config);
var id = "sess_019e56a1...";

try {
    var result = checkoutApi.CheckoutGetSession(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling CheckoutApi.CheckoutGetSession: " + e.Message);
}`
        );
    }

    if (norm === '/v1/subscriptions' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var subscriptionsApi = new SubscriptionsApi(config);

try {
    var result = subscriptionsApi.SubscriptionsList();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling SubscriptionsApi.SubscriptionsList: " + e.Message);
}`
        );
    }

    if (norm === '/v1/subscriptions/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var subscriptionsApi = new SubscriptionsApi(config);
var id = "sub_019e56a1...";

try {
    var result = subscriptionsApi.SubscriptionsGet(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling SubscriptionsApi.SubscriptionsGet: " + e.Message);
}`
        );
    }

    if (norm === '/v1/subscriptions/{subscriptionid}/{action}' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var subscriptionsApi = new SubscriptionsApi(config);
var subscriptionId = "sub_019e56a1...";
var action = "cancel";
var subscriptionAction = new SubscriptionAction {
    SeatAdjustment = new Dictionary<string, object> { { "seats", "2" }, { "action", "add" } },
};

try {
    var result = subscriptionsApi.SubscriptionsAction(subscriptionId, action, subscriptionAction);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling SubscriptionsApi.SubscriptionsAction: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productsApi = new ProductsApi(config);

try {
    var result = productsApi.ProductsList();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductsApi.ProductsList: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productsApi = new ProductsApi(config);
var productCreate = new ProductCreate {
    Name = "Premium SaaS Plan",
    Price = 49.99m,
    Currency = "usd",
    TaxCategory = "saas",
    PricingType = "renewal",
    BillingPeriod = 30m,
};

try {
    var result = productsApi.ProductsCreate(productCreate);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductsApi.ProductsCreate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productsApi = new ProductsApi(config);
var id = "prod_019e56a1...";

try {
    var result = productsApi.ProductsGet(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductsApi.ProductsGet: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'patch') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productsApi = new ProductsApi(config);
var id = "prod_019e56a1...";
var productUpdate = new ProductUpdate {
    Name = "Updated Product Name",
    Price = 59.99m,
};

try {
    var result = productsApi.ProductsUpdate(id, productUpdate);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductsApi.ProductsUpdate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'delete') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productsApi = new ProductsApi(config);
var id = "prod_019e56a1...";

try {
    var result = productsApi.ProductsArchive(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductsApi.ProductsArchive: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products/{id}/unarchive' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productsApi = new ProductsApi(config);
var id = "prod_019e56a1...";

try {
    var result = productsApi.ProductsUnarchive(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductsApi.ProductsUnarchive: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products/all-addons/list' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productAddOnsApi = new ProductAddOnsApi(config);

try {
    var result = productAddOnsApi.ProductsListAllAddons();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductAddOnsApi.ProductsListAllAddons: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productAddOnsApi = new ProductAddOnsApi(config);
var id = "prod_019e56a1...";

try {
    var result = productAddOnsApi.ProductsListAddons(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductAddOnsApi.ProductsListAddons: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productAddOnsApi = new ProductAddOnsApi(config);
var id = "prod_019e56a1...";
var addonCreate = new AddonCreate {
    ProductId = "prod_019e56a1...",
    MinQuantity = 1m,
    MaxQuantity = 10m,
    PriceOverride = 15m,
    IsSeatAddon = true,
};

try {
    var result = productAddOnsApi.ProductsCreateAddon(id, addonCreate);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductAddOnsApi.ProductsCreateAddon: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productAddOnsApi = new ProductAddOnsApi(config);
var id = "prod_019e56a1...";
var addonId = "addon_019e56a2...";

try {
    var result = productAddOnsApi.ProductsGetAddon(id, addonId);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductAddOnsApi.ProductsGetAddon: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'patch') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productAddOnsApi = new ProductAddOnsApi(config);
var id = "prod_019e56a1...";
var addonId = "addon_019e56a2...";
var addonUpdate = new AddonUpdate {
    PriceOverride = 18m,
};

try {
    var result = productAddOnsApi.ProductsUpdateAddon(id, addonId, addonUpdate);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductAddOnsApi.ProductsUpdateAddon: " + e.Message);
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'delete') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var productAddOnsApi = new ProductAddOnsApi(config);
var id = "prod_019e56a1...";
var addonId = "addon_019e56a2...";

try {
    productAddOnsApi.ProductsDeleteAddon(id, addonId);
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling ProductAddOnsApi.ProductsDeleteAddon: " + e.Message);
}`
        );
    }

    if (norm === '/v1/meters' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var metersApi = new MetersApi(config);

try {
    var result = metersApi.MetersList();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling MetersApi.MetersList: " + e.Message);
}`
        );
    }

    if (norm === '/v1/meters' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var metersApi = new MetersApi(config);
var createMeterDto = new CreateMeterDto {
    Name = "API Requests",
    EventName = "api_request",
    AggregationType = "count",
    Description = "Tracks number of API requests processed",
};

try {
    var result = metersApi.MetersCreate(createMeterDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling MetersApi.MetersCreate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var metersApi = new MetersApi(config);
var id = "meter_019e56a1...";

try {
    var result = metersApi.MetersGet(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling MetersApi.MetersGet: " + e.Message);
}`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'patch') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var metersApi = new MetersApi(config);
var id = "meter_019e56a1...";
var updateMeterDto = new UpdateMeterDto {
    Name = "Production API Requests",
};

try {
    var result = metersApi.MetersUpdate(id, updateMeterDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling MetersApi.MetersUpdate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/meters/ingest' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var metersApi = new MetersApi(config);
var meterIngestRequestDto = new MeterIngestRequestDto {
    CustomerId = "cust_019e56a1...",
    EventName = "api_request",
    Value = 1m,
};

try {
    var result = metersApi.EventsIngest(meterIngestRequestDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling MetersApi.EventsIngest: " + e.Message);
}`
        );
    }

    if (norm === '/v1/balances' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var balanceApi = new BalanceApi(config);

try {
    balanceApi.BalanceControllerFindAll();
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling BalanceApi.BalanceControllerFindAll: " + e.Message);
}`
        );
    }

    if (norm === '/v1/balances/summary' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var balanceApi = new BalanceApi(config);

try {
    var result = balanceApi.BalanceControllerGetSummary();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling BalanceApi.BalanceControllerGetSummary: " + e.Message);
}`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var developerApi = new DeveloperApi(config);

try {
    var result = developerApi.DeveloperListApiKeys();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DeveloperApi.DeveloperListApiKeys: " + e.Message);
}`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var developerApi = new DeveloperApi(config);
var createApiKeyDto = new CreateApiKeyDto {
    Name = "Dev Service key",
    AllowWrite = true,
};

try {
    var result = developerApi.DeveloperCreateApiKey(createApiKeyDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DeveloperApi.DeveloperCreateApiKey: " + e.Message);
}`
        );
    }

    if (norm === '/v1/developer/api-keys/{id}' && m === 'delete') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var developerApi = new DeveloperApi(config);
var id = "key_019e56a1...";

try {
    developerApi.DeveloperRevokeApiKey(id);
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DeveloperApi.DeveloperRevokeApiKey: " + e.Message);
}`
        );
    }

    if (norm === '/v1/developer/webhooks/app-portal' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var developerApi = new DeveloperApi(config);

try {
    var result = developerApi.DeveloperGetAppPortal();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DeveloperApi.DeveloperGetAppPortal: " + e.Message);
}`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var developerApi = new DeveloperApi(config);

try {
    var result = developerApi.DeveloperListWebhooks();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DeveloperApi.DeveloperListWebhooks: " + e.Message);
}`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var developerApi = new DeveloperApi(config);
var createWebhookEndpointDto = new CreateWebhookEndpointDto {
    Url = "https://api.yourdomain.com/webhooks",
    Description = "Production events webhook",
    Events = new List<string> { "order.created", "subscription.updated" },
};

try {
    var result = developerApi.DeveloperCreateWebhook(createWebhookEndpointDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DeveloperApi.DeveloperCreateWebhook: " + e.Message);
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'patch') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var developerApi = new DeveloperApi(config);
var id = "web_019e56a1...";
var updateWebhookEndpointDto = new UpdateWebhookEndpointDto {
    Url = "https://api.yourdomain.com/new-webhooks",
    Events = new List<string> { "order.created", "subscription.updated", "subscription.cancelled" },
};

try {
    var result = developerApi.DeveloperUpdateWebhook(id, updateWebhookEndpointDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DeveloperApi.DeveloperUpdateWebhook: " + e.Message);
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'delete') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var developerApi = new DeveloperApi(config);
var id = "web_019e56a1...";

try {
    developerApi.DeveloperDeleteWebhook(id);
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DeveloperApi.DeveloperDeleteWebhook: " + e.Message);
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var developerApi = new DeveloperApi(config);
var id = "web_019e56a1...";

try {
    var result = developerApi.DeveloperGetWebhook(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DeveloperApi.DeveloperGetWebhook: " + e.Message);
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}/deliveries' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var developerApi = new DeveloperApi(config);
var id = "web_019e56a1...";

try {
    var result = developerApi.DeveloperListWebhookDeliveries(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DeveloperApi.DeveloperListWebhookDeliveries: " + e.Message);
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var webhookEndpointApi = new WebhookEndpointApi(config);

try {
    var result = webhookEndpointApi.OperationalWebhookControllerList();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling WebhookEndpointApi.OperationalWebhookControllerList: " + e.Message);
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var webhookEndpointApi = new WebhookEndpointApi(config);
var operationalWebhookEndpointInDto = new OperationalWebhookEndpointInDto {
    Url = "https://example.com/operational-webhook",
    Description = "Production operational monitoring endpoint",
    FilterTypes = new List<string> { "message.attempt.failing", "message.attempt.exhausted" },
};

try {
    var result = webhookEndpointApi.OperationalWebhookControllerCreate(operationalWebhookEndpointInDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling WebhookEndpointApi.OperationalWebhookControllerCreate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var webhookEndpointApi = new WebhookEndpointApi(config);
var id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";

try {
    var result = webhookEndpointApi.OperationalWebhookControllerGet(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling WebhookEndpointApi.OperationalWebhookControllerGet: " + e.Message);
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'put') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var webhookEndpointApi = new WebhookEndpointApi(config);
var id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";
var operationalWebhookEndpointUpdateDto = new OperationalWebhookEndpointUpdateDto {
    Url = "https://example.com/new-operational-webhook",
    Disabled = false,
};

try {
    var result = webhookEndpointApi.OperationalWebhookControllerUpdate(id, operationalWebhookEndpointUpdateDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling WebhookEndpointApi.OperationalWebhookControllerUpdate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'delete') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var webhookEndpointApi = new WebhookEndpointApi(config);
var id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";

try {
    webhookEndpointApi.OperationalWebhookControllerDelete(id);
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling WebhookEndpointApi.OperationalWebhookControllerDelete: " + e.Message);
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var webhookEndpointApi = new WebhookEndpointApi(config);
var id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";

try {
    var result = webhookEndpointApi.OperationalWebhookControllerGetHeaders(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling WebhookEndpointApi.OperationalWebhookControllerGetHeaders: " + e.Message);
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'put') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var webhookEndpointApi = new WebhookEndpointApi(config);
var id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";
var operationalWebhookEndpointHeadersInDto = new OperationalWebhookEndpointHeadersInDto {
    Headers = new Dictionary<string, object> { { "X-Custom-Header", "CustomValue" } },
};

try {
    var result = webhookEndpointApi.OperationalWebhookControllerUpdateHeaders(id, operationalWebhookEndpointHeadersInDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling WebhookEndpointApi.OperationalWebhookControllerUpdateHeaders: " + e.Message);
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var webhookEndpointApi = new WebhookEndpointApi(config);
var id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";

try {
    var result = webhookEndpointApi.OperationalWebhookControllerGetSecret(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling WebhookEndpointApi.OperationalWebhookControllerGetSecret: " + e.Message);
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret/rotate' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var webhookEndpointApi = new WebhookEndpointApi(config);
var id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";

try {
    var result = webhookEndpointApi.OperationalWebhookControllerRotateSecret(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling WebhookEndpointApi.OperationalWebhookControllerRotateSecret: " + e.Message);
}`
        );
    }

    if (norm === '/v1/transactions/disputes' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var disputesApi = new DisputesApi(config);

try {
    var result = disputesApi.DisputesList();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DisputesApi.DisputesList: " + e.Message);
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var disputesApi = new DisputesApi(config);
var id = "disp_019e56a1...";

try {
    var result = disputesApi.DisputesGet(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DisputesApi.DisputesGet: " + e.Message);
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/evidence' && m === 'patch') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var disputesApi = new DisputesApi(config);
var id = "disp_019e56a1...";
var disputeEvidenceUpdate = new DisputeEvidenceUpdate {
    CustomerName = "John Doe",
    CustomerEmail = "customer@example.com",
    ActivityLog = "User logged in and downloaded the product file.",
};

try {
    var result = disputesApi.DisputesUpdateEvidence(id, disputeEvidenceUpdate);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DisputesApi.DisputesUpdateEvidence: " + e.Message);
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/submit' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var disputesApi = new DisputesApi(config);
var id = "disp_019e56a1...";

try {
    var result = disputesApi.DisputesSubmitEvidence(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DisputesApi.DisputesSubmitEvidence: " + e.Message);
}`
        );
    }

    if (norm === '/v1/refunds' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var refundsChargebacksApi = new RefundsChargebacksApi(config);

try {
    var result = refundsChargebacksApi.RefundsList();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling RefundsChargebacksApi.RefundsList: " + e.Message);
}`
        );
    }

    if (norm === '/v1/refunds/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var refundsChargebacksApi = new RefundsChargebacksApi(config);
var id = "ref_019e56a1...";

try {
    var result = refundsChargebacksApi.RefundsGet(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling RefundsChargebacksApi.RefundsGet: " + e.Message);
}`
        );
    }

    if (norm === '/v1/digital-files' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var digitalFileApi = new DigitalFileApi(config);

try {
    digitalFileApi.DigitalFileControllerFindAll();
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DigitalFileApi.DigitalFileControllerFindAll: " + e.Message);
}`
        );
    }

    if (norm === '/v1/digital-files' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var digitalFileApi = new DigitalFileApi(config);
var disputeFileUpload = new DisputeFileUpload {
    Name = "Ebook-Guide.pdf",
    Url = "https://storage.yourdomain.com/ebooks/guide.pdf",
    Size = 2048576m,
    Type = "application/pdf",
};

try {
    digitalFileApi.DigitalFileControllerCreate(disputeFileUpload);
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DigitalFileApi.DigitalFileControllerCreate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/digital-files/{id}' && m === 'delete') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var digitalFileApi = new DigitalFileApi(config);
var id = "df_019e56a1...";

try {
    digitalFileApi.DigitalFileControllerRemove(id);
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DigitalFileApi.DigitalFileControllerRemove: " + e.Message);
}`
        );
    }

    if (norm === '/v1/customers' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var customersApi = new CustomersApi(config);

try {
    var result = customersApi.CustomersList();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling CustomersApi.CustomersList: " + e.Message);
}`
        );
    }

    if (norm === '/v1/customers' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var customersApi = new CustomersApi(config);
var createCustomerDto = new CreateCustomerDto {
    Email = "customer@example.com",
    Name = "John Doe",
    Description = "VIP customer",
};

try {
    var result = customersApi.CustomersCreate(createCustomerDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling CustomersApi.CustomersCreate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var customersApi = new CustomersApi(config);
var id = "cust_019e56a1...";

try {
    var result = customersApi.CustomersGet(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling CustomersApi.CustomersGet: " + e.Message);
}`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'patch') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var customersApi = new CustomersApi(config);
var id = "cust_019e56a1...";
var updateCustomerDto = new UpdateCustomerDto {
    Name = "Johnathan Doe",
};

try {
    var result = customersApi.CustomersUpdate(id, updateCustomerDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling CustomersApi.CustomersUpdate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/customers/{id}/share' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var customersApi = new CustomersApi(config);
var id = "cust_019e56a1...";

try {
    var result = customersApi.CustomersGenerateInvite(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling CustomersApi.CustomersGenerateInvite: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseApi = new LicenseApi(config);

try {
    var result = licenseApi.LicensesList();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseApi.LicensesList: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseApi = new LicenseApi(config);
var licensesCreateRequest = new LicensesCreateRequest {
    ProductId = "prod_019e56a1...",
    CustomerId = "cust_019e56a1...",
    ActivationLimit = 5m,
    ExpiryHours = 720m,
};

try {
    var result = licenseApi.LicensesCreate(licensesCreateRequest);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseApi.LicensesCreate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseApi = new LicenseApi(config);
var id = "lic_019e56a1...";

try {
    var result = licenseApi.LicensesGet(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseApi.LicensesGet: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'patch') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseApi = new LicenseApi(config);
var id = "lic_019e56a1...";
var licensesUpdateRequest = new LicensesUpdateRequest {
    ActivationLimit = 10m,
};

try {
    var result = licenseApi.LicensesUpdate(id, licensesUpdateRequest);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseApi.LicensesUpdate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses/{id}/toggle' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseApi = new LicenseApi(config);
var id = "lic_019e56a1...";

try {
    var result = licenseApi.LicensesToggle(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseApi.LicensesToggle: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseApi = new LicenseApi(config);
var id = "lic_019e56a1...";

try {
    var result = licenseApi.LicensesGetInstances(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseApi.LicensesGetInstances: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseApi = new LicenseApi(config);
var id = "lic_019e56a1...";
var instanceId = "inst_019e56a2...";

try {
    var result = licenseApi.LicensesGetInstance(id, instanceId);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseApi.LicensesGetInstance: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'patch') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseApi = new LicenseApi(config);
var id = "lic_019e56a1...";
var instanceId = "inst_019e56a2...";
var updateInstanceDto = new UpdateInstanceDto {
    Name = "Office Laptop",
};

try {
    var result = licenseApi.LicensesUpdateInstance(id, instanceId, updateInstanceDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseApi.LicensesUpdateInstance: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseApi = new LicenseApi(config);
var id = "lic_019e56a1...";
var instanceId = "inst_019e56a2...";
var licensesUpdateInstancePostRequest = new LicensesUpdateInstancePostRequest {
    Name = "Office Laptop Post",
};

try {
    var result = licenseApi.LicensesUpdateInstancePost(id, instanceId, licensesUpdateInstancePostRequest);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseApi.LicensesUpdateInstancePost: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses/instances/{instanceid}' && m === 'delete') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseApi = new LicenseApi(config);
var instanceId = "inst_019e56a2...";

try {
    licenseApi.LicensesDeleteInstance(instanceId);
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseApi.LicensesDeleteInstance: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses/verify' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseKeysClientApi = new LicenseKeysClientApi(config);
var licensesVerifyRequest = new LicensesVerifyRequest {
    ProductId = "prod_019e56a1...",
    Key = "lic_019e56a1...",
};

try {
    var result = licenseKeysClientApi.LicensesVerify(licensesVerifyRequest);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseKeysClientApi.LicensesVerify: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses/activate' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseKeysClientApi = new LicenseKeysClientApi(config);
var licensesActivateRequest = new LicensesActivateRequest {
    Key = "lic_019e56a1...",
    DeviceIdentifier = "device_mac_019e...",
    Name = "Office Laptop",
};

try {
    var result = licenseKeysClientApi.LicensesActivate(licensesActivateRequest);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseKeysClientApi.LicensesActivate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/licenses/deactivate/{instanceid}' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var licenseKeysClientApi = new LicenseKeysClientApi(config);
var instanceId = "inst_019e56a2...";
var licensesDeactivateRequest = new LicensesDeactivateRequest {
    Key = "lic_019e56a1...",
};

try {
    var result = licenseKeysClientApi.LicensesDeactivate(instanceId, licensesDeactivateRequest);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling LicenseKeysClientApi.LicensesDeactivate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/github/install' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var gitHubIntegrationApi = new GitHubIntegrationApi(config);

try {
    gitHubIntegrationApi.GithubGetInstallUrl();
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling GitHubIntegrationApi.GithubGetInstallUrl: " + e.Message);
}`
        );
    }

    if (norm === '/v1/github/repos' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var gitHubIntegrationApi = new GitHubIntegrationApi(config);

try {
    var result = gitHubIntegrationApi.GithubListRepos();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling GitHubIntegrationApi.GithubListRepos: " + e.Message);
}`
        );
    }

    if (norm === '/v1/entitlement-grants' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var entitlementGrantsApi = new EntitlementGrantsApi(config);

try {
    var result = entitlementGrantsApi.EntitlementGrantsList();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling EntitlementGrantsApi.EntitlementGrantsList: " + e.Message);
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var entitlementGrantsApi = new EntitlementGrantsApi(config);
var id = "eg_019e56a1...";

try {
    var result = entitlementGrantsApi.EntitlementGrantsGet(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling EntitlementGrantsApi.EntitlementGrantsGet: " + e.Message);
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/revoke' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var entitlementGrantsApi = new EntitlementGrantsApi(config);
var id = "eg_019e56a1...";

try {
    var result = entitlementGrantsApi.EntitlementGrantsRevoke(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling EntitlementGrantsApi.EntitlementGrantsRevoke: " + e.Message);
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/retry' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var entitlementGrantsApi = new EntitlementGrantsApi(config);
var id = "eg_019e56a1...";

try {
    var result = entitlementGrantsApi.EntitlementGrantsRetry(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling EntitlementGrantsApi.EntitlementGrantsRetry: " + e.Message);
}`
        );
    }

    if (norm === '/v1/discord/install' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var discordIntegrationApi = new DiscordIntegrationApi(config);

try {
    discordIntegrationApi.DiscordGetInstallUrl();
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DiscordIntegrationApi.DiscordGetInstallUrl: " + e.Message);
}`
        );
    }

    if (norm === '/v1/discord/roles' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var discordIntegrationApi = new DiscordIntegrationApi(config);

try {
    var result = discordIntegrationApi.DiscordListRoles();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling DiscordIntegrationApi.DiscordListRoles: " + e.Message);
}`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'post') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var framerIntegrationApi = new FramerIntegrationApi(config);
var createFramerTemplateDto = new CreateFramerTemplateDto {
    Name = "Portfolio Template",
    RemixLink = "https://framer.com/projects/portfolio-abc",
    Description = "Premium dark-mode portfolio design.",
};

try {
    var result = framerIntegrationApi.FramerControllerCreate(createFramerTemplateDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling FramerIntegrationApi.FramerControllerCreate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var framerIntegrationApi = new FramerIntegrationApi(config);

try {
    var result = framerIntegrationApi.FramerControllerList();
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling FramerIntegrationApi.FramerControllerList: " + e.Message);
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'get') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var framerIntegrationApi = new FramerIntegrationApi(config);
var id = "tmpl_019e56a1...";

try {
    var result = framerIntegrationApi.FramerControllerGet(id);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling FramerIntegrationApi.FramerControllerGet: " + e.Message);
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'put') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var framerIntegrationApi = new FramerIntegrationApi(config);
var id = "tmpl_019e56a1...";
var updateFramerTemplateDto = new UpdateFramerTemplateDto {
    Name = "Portfolio Template V2",
};

try {
    var result = framerIntegrationApi.FramerControllerUpdate(id, updateFramerTemplateDto);
    Console.WriteLine(result);
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling FramerIntegrationApi.FramerControllerUpdate: " + e.Message);
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'delete') {
        return buildSamples(
`using Solifyn.Api;
using Solifyn.Client;
using Solifyn.Model;
using System;
using System.Collections.Generic;

var config = new Configuration();
config.BasePath = "https://api.solifyn.com";
config.AccessToken = "your_private_api_key_here";

var framerIntegrationApi = new FramerIntegrationApi(config);
var id = "tmpl_019e56a1...";

try {
    framerIntegrationApi.FramerControllerDelete(id);
    Console.WriteLine("Executed successfully");
}
catch (ApiException e) {
    Console.WriteLine("Exception when calling FramerIntegrationApi.FramerControllerDelete: " + e.Message);
}`
        );
    }

    return null;
}
