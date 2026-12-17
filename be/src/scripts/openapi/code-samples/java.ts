function buildSamples(javaSource: string) {
    return [
        {
            lang: 'java',
            label: 'Java SDK',
            source: javaSource,
        }
    ];
}

export default function getCodeSamples(pathKey: string, method: string): any[] | null {
    const norm = (pathKey.endsWith('/') ? pathKey.slice(0, -1) : pathKey).toLowerCase();
    const m = method.toLowerCase();

    if (norm === '/v1/checkout/create' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.CheckoutApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

CheckoutApi apiInstance = new CheckoutApi(defaultClient);
CreateCheckoutDto createCheckoutDto = new CreateCheckoutDto()
    .productId("prod_7oQUIde...")
    .quantity(new BigDecimal("1"))
    .customerEmail("customer@example.com")
    .customFields(new HashMap<String, Object>() {{
        put("userId", "user_9983");
    }});

try {
    CheckoutResponseDto result = apiInstance.checkoutCreate(createCheckoutDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling CheckoutApi#checkoutCreate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/checkout/session/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.CheckoutApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

CheckoutApi apiInstance = new CheckoutApi(defaultClient);
String id = "sess_019e56a1...";

try {
    CheckoutSessionDetailsDto result = apiInstance.checkoutGetSession(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling CheckoutApi#checkoutGetSession");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/subscriptions' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.SubscriptionsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

SubscriptionsApi apiInstance = new SubscriptionsApi(defaultClient);

try {
    SubscriptionList result = apiInstance.subscriptionsList();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling SubscriptionsApi#subscriptionsList");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/subscriptions/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.SubscriptionsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

SubscriptionsApi apiInstance = new SubscriptionsApi(defaultClient);
String id = "sub_019e56a1...";

try {
    SubscriptionDetail result = apiInstance.subscriptionsGet(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling SubscriptionsApi#subscriptionsGet");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/subscriptions/{subscriptionid}/{action}' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.SubscriptionsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

SubscriptionsApi apiInstance = new SubscriptionsApi(defaultClient);
String subscriptionId = "sub_019e56a1...";
String action = "cancel";
SubscriptionAction subscriptionAction = new SubscriptionAction()
    .seatAdjustment(new HashMap<String, Object>() {{
        put("seats", "2");
        put("action", "add");
    }});

try {
    SubscriptionsAction201Response result = apiInstance.subscriptionsAction(subscriptionId, action, subscriptionAction);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling SubscriptionsApi#subscriptionsAction");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductsApi apiInstance = new ProductsApi(defaultClient);

try {
    ProductsList200Response result = apiInstance.productsList();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling ProductsApi#productsList");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductsApi apiInstance = new ProductsApi(defaultClient);
ProductCreate productCreate = new ProductCreate()
    .name("Premium SaaS Plan")
    .price(new BigDecimal("49.99"))
    .currency("usd")
    .taxCategory("saas")
    .pricingType("renewal")
    .billingPeriod(new BigDecimal("30"));

try {
    Product result = apiInstance.productsCreate(productCreate);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling ProductsApi#productsCreate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductsApi apiInstance = new ProductsApi(defaultClient);
String id = "prod_019e56a1...";

try {
    Product result = apiInstance.productsGet(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling ProductsApi#productsGet");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductsApi apiInstance = new ProductsApi(defaultClient);
String id = "prod_019e56a1...";
ProductUpdate productUpdate = new ProductUpdate()
    .name("Updated Product Name")
    .price(new BigDecimal("59.99"));

try {
    Product result = apiInstance.productsUpdate(id, productUpdate);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling ProductsApi#productsUpdate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductsApi apiInstance = new ProductsApi(defaultClient);
String id = "prod_019e56a1...";

try {
    ProductsArchive200Response result = apiInstance.productsArchive(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling ProductsApi#productsArchive");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products/{id}/unarchive' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductsApi apiInstance = new ProductsApi(defaultClient);
String id = "prod_019e56a1...";

try {
    ProductsUnarchive200Response result = apiInstance.productsUnarchive(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling ProductsApi#productsUnarchive");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products/all-addons/list' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductAddOnsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductAddOnsApi apiInstance = new ProductAddOnsApi(defaultClient);

try {
    List<Addon> result = apiInstance.productsListAllAddons();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling ProductAddOnsApi#productsListAllAddons");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductAddOnsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductAddOnsApi apiInstance = new ProductAddOnsApi(defaultClient);
String id = "prod_019e56a1...";

try {
    List<Addon> result = apiInstance.productsListAddons(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling ProductAddOnsApi#productsListAddons");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductAddOnsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductAddOnsApi apiInstance = new ProductAddOnsApi(defaultClient);
String id = "prod_019e56a1...";
AddonCreate addonCreate = new AddonCreate()
    .productId("prod_019e56a1...")
    .minQuantity(new BigDecimal("1"))
    .maxQuantity(new BigDecimal("10"))
    .priceOverride(new BigDecimal("15"))
    .isSeatAddon(true);

try {
    Addon result = apiInstance.productsCreateAddon(id, addonCreate);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling ProductAddOnsApi#productsCreateAddon");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductAddOnsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductAddOnsApi apiInstance = new ProductAddOnsApi(defaultClient);
String id = "prod_019e56a1...";
String addonId = "addon_019e56a2...";

try {
    Addon result = apiInstance.productsGetAddon(id, addonId);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling ProductAddOnsApi#productsGetAddon");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductAddOnsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductAddOnsApi apiInstance = new ProductAddOnsApi(defaultClient);
String id = "prod_019e56a1...";
String addonId = "addon_019e56a2...";
AddonUpdate addonUpdate = new AddonUpdate()
    .priceOverride(new BigDecimal("18"));

try {
    Addon result = apiInstance.productsUpdateAddon(id, addonId, addonUpdate);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling ProductAddOnsApi#productsUpdateAddon");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.ProductAddOnsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

ProductAddOnsApi apiInstance = new ProductAddOnsApi(defaultClient);
String id = "prod_019e56a1...";
String addonId = "addon_019e56a2...";

try {
    apiInstance.productsDeleteAddon(id, addonId);
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling ProductAddOnsApi#productsDeleteAddon");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/meters' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.MetersApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

MetersApi apiInstance = new MetersApi(defaultClient);

try {
    List<MeterResponseDto> result = apiInstance.metersList();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling MetersApi#metersList");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/meters' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.MetersApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

MetersApi apiInstance = new MetersApi(defaultClient);
CreateMeterDto createMeterDto = new CreateMeterDto()
    .name("API Requests")
    .eventName("api_request")
    .aggregationType("count")
    .description("Tracks number of API requests processed");

try {
    MeterResponseDto result = apiInstance.metersCreate(createMeterDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling MetersApi#metersCreate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.MetersApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

MetersApi apiInstance = new MetersApi(defaultClient);
String id = "meter_019e56a1...";

try {
    MeterDetailResponseDto result = apiInstance.metersGet(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling MetersApi#metersGet");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.MetersApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

MetersApi apiInstance = new MetersApi(defaultClient);
String id = "meter_019e56a1...";
UpdateMeterDto updateMeterDto = new UpdateMeterDto()
    .name("Production API Requests");

try {
    MeterResponseDto result = apiInstance.metersUpdate(id, updateMeterDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling MetersApi#metersUpdate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/meters/ingest' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.MetersApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

MetersApi apiInstance = new MetersApi(defaultClient);
MeterIngestRequestDto meterIngestRequestDto = new MeterIngestRequestDto()
    .customerId("cust_019e56a1...")
    .eventName("api_request")
    .value(new BigDecimal("1"));

try {
    MeterIngestResponseDto result = apiInstance.eventsIngest(meterIngestRequestDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling MetersApi#eventsIngest");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/balances' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.BalanceApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

BalanceApi apiInstance = new BalanceApi(defaultClient);

try {
    apiInstance.balanceControllerFindAll();
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling BalanceApi#balanceControllerFindAll");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/balances/summary' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.BalanceApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

BalanceApi apiInstance = new BalanceApi(defaultClient);

try {
    DashboardStatsDto result = apiInstance.balanceControllerGetSummary();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling BalanceApi#balanceControllerGetSummary");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DeveloperApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DeveloperApi apiInstance = new DeveloperApi(defaultClient);

try {
    List<ApiKeyResponseDto> result = apiInstance.developerListApiKeys();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DeveloperApi#developerListApiKeys");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DeveloperApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DeveloperApi apiInstance = new DeveloperApi(defaultClient);
CreateApiKeyDto createApiKeyDto = new CreateApiKeyDto()
    .name("Dev Service key")
    .allowWrite(true);

try {
    ApiKeyResponseDto result = apiInstance.developerCreateApiKey(createApiKeyDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DeveloperApi#developerCreateApiKey");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/developer/api-keys/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DeveloperApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DeveloperApi apiInstance = new DeveloperApi(defaultClient);
String id = "key_019e56a1...";

try {
    apiInstance.developerRevokeApiKey(id);
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling DeveloperApi#developerRevokeApiKey");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/developer/webhooks/app-portal' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DeveloperApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DeveloperApi apiInstance = new DeveloperApi(defaultClient);

try {
    AppPortalUrlResponseDto result = apiInstance.developerGetAppPortal();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DeveloperApi#developerGetAppPortal");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DeveloperApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DeveloperApi apiInstance = new DeveloperApi(defaultClient);

try {
    List<WebhookEndpointResponseDto> result = apiInstance.developerListWebhooks();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DeveloperApi#developerListWebhooks");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DeveloperApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DeveloperApi apiInstance = new DeveloperApi(defaultClient);
CreateWebhookEndpointDto createWebhookEndpointDto = new CreateWebhookEndpointDto()
    .url("https://api.yourdomain.com/webhooks")
    .description("Production events webhook")
    .events(Arrays.asList("order.created", "subscription.updated"));

try {
    WebhookEndpointResponseDto result = apiInstance.developerCreateWebhook(createWebhookEndpointDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DeveloperApi#developerCreateWebhook");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DeveloperApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DeveloperApi apiInstance = new DeveloperApi(defaultClient);
String id = "web_019e56a1...";
UpdateWebhookEndpointDto updateWebhookEndpointDto = new UpdateWebhookEndpointDto()
    .url("https://api.yourdomain.com/new-webhooks")
    .events(Arrays.asList("order.created", "subscription.updated", "subscription.cancelled"));

try {
    WebhookEndpointResponseDto result = apiInstance.developerUpdateWebhook(id, updateWebhookEndpointDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DeveloperApi#developerUpdateWebhook");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DeveloperApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DeveloperApi apiInstance = new DeveloperApi(defaultClient);
String id = "web_019e56a1...";

try {
    apiInstance.developerDeleteWebhook(id);
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling DeveloperApi#developerDeleteWebhook");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DeveloperApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DeveloperApi apiInstance = new DeveloperApi(defaultClient);
String id = "web_019e56a1...";

try {
    WebhookEndpointResponseDto result = apiInstance.developerGetWebhook(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DeveloperApi#developerGetWebhook");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}/deliveries' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DeveloperApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DeveloperApi apiInstance = new DeveloperApi(defaultClient);
String id = "web_019e56a1...";

try {
    List<WebhookDeliveryResponseDto> result = apiInstance.developerListWebhookDeliveries(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DeveloperApi#developerListWebhookDeliveries");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.WebhookEndpointApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

WebhookEndpointApi apiInstance = new WebhookEndpointApi(defaultClient);

try {
    OperationalWebhookEndpointListResponseDto result = apiInstance.operationalWebhookControllerList();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling WebhookEndpointApi#operationalWebhookControllerList");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.WebhookEndpointApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

WebhookEndpointApi apiInstance = new WebhookEndpointApi(defaultClient);
OperationalWebhookEndpointInDto operationalWebhookEndpointInDto = new OperationalWebhookEndpointInDto()
    .url("https://example.com/operational-webhook")
    .description("Production operational monitoring endpoint")
    .filterTypes(Arrays.asList("message.attempt.failing", "message.attempt.exhausted"));

try {
    OperationalWebhookEndpointResponseDto result = apiInstance.operationalWebhookControllerCreate(operationalWebhookEndpointInDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling WebhookEndpointApi#operationalWebhookControllerCreate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.WebhookEndpointApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

WebhookEndpointApi apiInstance = new WebhookEndpointApi(defaultClient);
String id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";

try {
    OperationalWebhookEndpointResponseDto result = apiInstance.operationalWebhookControllerGet(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling WebhookEndpointApi#operationalWebhookControllerGet");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'put') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.WebhookEndpointApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

WebhookEndpointApi apiInstance = new WebhookEndpointApi(defaultClient);
String id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";
OperationalWebhookEndpointUpdateDto operationalWebhookEndpointUpdateDto = new OperationalWebhookEndpointUpdateDto()
    .url("https://example.com/new-operational-webhook")
    .disabled(false);

try {
    OperationalWebhookEndpointResponseDto result = apiInstance.operationalWebhookControllerUpdate(id, operationalWebhookEndpointUpdateDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling WebhookEndpointApi#operationalWebhookControllerUpdate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.WebhookEndpointApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

WebhookEndpointApi apiInstance = new WebhookEndpointApi(defaultClient);
String id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";

try {
    apiInstance.operationalWebhookControllerDelete(id);
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling WebhookEndpointApi#operationalWebhookControllerDelete");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.WebhookEndpointApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

WebhookEndpointApi apiInstance = new WebhookEndpointApi(defaultClient);
String id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";

try {
    OperationalWebhookEndpointHeadersResponseDto result = apiInstance.operationalWebhookControllerGetHeaders(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling WebhookEndpointApi#operationalWebhookControllerGetHeaders");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'put') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.WebhookEndpointApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

WebhookEndpointApi apiInstance = new WebhookEndpointApi(defaultClient);
String id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";
OperationalWebhookEndpointHeadersInDto operationalWebhookEndpointHeadersInDto = new OperationalWebhookEndpointHeadersInDto()
    .headers(new HashMap<String, Object>() {{
        put("X-Custom-Header", "CustomValue");
    }});

try {
    OperationalWebhookEndpointHeadersResponseDto result = apiInstance.operationalWebhookControllerUpdateHeaders(id, operationalWebhookEndpointHeadersInDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling WebhookEndpointApi#operationalWebhookControllerUpdateHeaders");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.WebhookEndpointApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

WebhookEndpointApi apiInstance = new WebhookEndpointApi(defaultClient);
String id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";

try {
    OperationalWebhookEndpointSecretResponseDto result = apiInstance.operationalWebhookControllerGetSecret(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling WebhookEndpointApi#operationalWebhookControllerGetSecret");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret/rotate' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.WebhookEndpointApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

WebhookEndpointApi apiInstance = new WebhookEndpointApi(defaultClient);
String id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2";

try {
    OperationalWebhookEndpointSecretResponseDto result = apiInstance.operationalWebhookControllerRotateSecret(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling WebhookEndpointApi#operationalWebhookControllerRotateSecret");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/transactions/disputes' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DisputesApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DisputesApi apiInstance = new DisputesApi(defaultClient);

try {
    DisputeList result = apiInstance.disputesList();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DisputesApi#disputesList");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DisputesApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DisputesApi apiInstance = new DisputesApi(defaultClient);
String id = "disp_019e56a1...";

try {
    Dispute result = apiInstance.disputesGet(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DisputesApi#disputesGet");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/evidence' && m === 'patch') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DisputesApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DisputesApi apiInstance = new DisputesApi(defaultClient);
String id = "disp_019e56a1...";
DisputeEvidenceUpdate disputeEvidenceUpdate = new DisputeEvidenceUpdate()
    .customerName("John Doe")
    .customerEmail("customer@example.com")
    .activityLog("User logged in and downloaded the product file.");

try {
    Dispute result = apiInstance.disputesUpdateEvidence(id, disputeEvidenceUpdate);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DisputesApi#disputesUpdateEvidence");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/submit' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DisputesApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DisputesApi apiInstance = new DisputesApi(defaultClient);
String id = "disp_019e56a1...";

try {
    Dispute result = apiInstance.disputesSubmitEvidence(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DisputesApi#disputesSubmitEvidence");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/refunds' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.RefundsChargebacksApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

RefundsChargebacksApi apiInstance = new RefundsChargebacksApi(defaultClient);

try {
    List<Refund> result = apiInstance.refundsList();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling RefundsChargebacksApi#refundsList");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/refunds/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.RefundsChargebacksApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

RefundsChargebacksApi apiInstance = new RefundsChargebacksApi(defaultClient);
String id = "ref_019e56a1...";

try {
    Refund result = apiInstance.refundsGet(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling RefundsChargebacksApi#refundsGet");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/digital-files' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DigitalFileApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DigitalFileApi apiInstance = new DigitalFileApi(defaultClient);

try {
    apiInstance.digitalFileControllerFindAll();
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling DigitalFileApi#digitalFileControllerFindAll");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/digital-files' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DigitalFileApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DigitalFileApi apiInstance = new DigitalFileApi(defaultClient);
DisputeFileUpload disputeFileUpload = new DisputeFileUpload()
    .name("Ebook-Guide.pdf")
    .url("https://storage.yourdomain.com/ebooks/guide.pdf")
    .size(new BigDecimal("2048576"))
    .type("application/pdf");

try {
    apiInstance.digitalFileControllerCreate(disputeFileUpload);
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling DigitalFileApi#digitalFileControllerCreate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/digital-files/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DigitalFileApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DigitalFileApi apiInstance = new DigitalFileApi(defaultClient);
String id = "df_019e56a1...";

try {
    apiInstance.digitalFileControllerRemove(id);
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling DigitalFileApi#digitalFileControllerRemove");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/customers' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.CustomersApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

CustomersApi apiInstance = new CustomersApi(defaultClient);

try {
    CustomerListResponseDto result = apiInstance.customersList();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling CustomersApi#customersList");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/customers' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.CustomersApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

CustomersApi apiInstance = new CustomersApi(defaultClient);
CreateCustomerDto createCustomerDto = new CreateCustomerDto()
    .email("customer@example.com")
    .name("John Doe")
    .description("VIP customer");

try {
    CustomerResponseDto result = apiInstance.customersCreate(createCustomerDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling CustomersApi#customersCreate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.CustomersApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

CustomersApi apiInstance = new CustomersApi(defaultClient);
String id = "cust_019e56a1...";

try {
    CustomerResponseDto result = apiInstance.customersGet(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling CustomersApi#customersGet");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.CustomersApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

CustomersApi apiInstance = new CustomersApi(defaultClient);
String id = "cust_019e56a1...";
UpdateCustomerDto updateCustomerDto = new UpdateCustomerDto()
    .name("Johnathan Doe");

try {
    CustomerResponseDto result = apiInstance.customersUpdate(id, updateCustomerDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling CustomersApi#customersUpdate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/customers/{id}/share' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.CustomersApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

CustomersApi apiInstance = new CustomersApi(defaultClient);
String id = "cust_019e56a1...";

try {
    CustomerSharedInviteResponseDto result = apiInstance.customersGenerateInvite(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling CustomersApi#customersGenerateInvite");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseApi apiInstance = new LicenseApi(defaultClient);

try {
    List<License> result = apiInstance.licensesList();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseApi#licensesList");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseApi apiInstance = new LicenseApi(defaultClient);
LicensesCreateRequest licensesCreateRequest = new LicensesCreateRequest()
    .productId("prod_019e56a1...")
    .customerId("cust_019e56a1...")
    .activationLimit(new BigDecimal("5"))
    .expiryHours(new BigDecimal("720"));

try {
    License result = apiInstance.licensesCreate(licensesCreateRequest);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseApi#licensesCreate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseApi apiInstance = new LicenseApi(defaultClient);
String id = "lic_019e56a1...";

try {
    License result = apiInstance.licensesGet(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseApi#licensesGet");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseApi apiInstance = new LicenseApi(defaultClient);
String id = "lic_019e56a1...";
LicensesUpdateRequest licensesUpdateRequest = new LicensesUpdateRequest()
    .activationLimit(new BigDecimal("10"));

try {
    License result = apiInstance.licensesUpdate(id, licensesUpdateRequest);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseApi#licensesUpdate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses/{id}/toggle' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseApi apiInstance = new LicenseApi(defaultClient);
String id = "lic_019e56a1...";

try {
    License result = apiInstance.licensesToggle(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseApi#licensesToggle");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseApi apiInstance = new LicenseApi(defaultClient);
String id = "lic_019e56a1...";

try {
    List<Instance> result = apiInstance.licensesGetInstances(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseApi#licensesGetInstances");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseApi apiInstance = new LicenseApi(defaultClient);
String id = "lic_019e56a1...";
String instanceId = "inst_019e56a2...";

try {
    Instance result = apiInstance.licensesGetInstance(id, instanceId);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseApi#licensesGetInstance");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseApi apiInstance = new LicenseApi(defaultClient);
String id = "lic_019e56a1...";
String instanceId = "inst_019e56a2...";
UpdateInstanceDto updateInstanceDto = new UpdateInstanceDto()
    .name("Office Laptop");

try {
    Instance result = apiInstance.licensesUpdateInstance(id, instanceId, updateInstanceDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseApi#licensesUpdateInstance");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseApi apiInstance = new LicenseApi(defaultClient);
String id = "lic_019e56a1...";
String instanceId = "inst_019e56a2...";
LicensesUpdateInstancePostRequest licensesUpdateInstancePostRequest = new LicensesUpdateInstancePostRequest()
    .name("Office Laptop Post");

try {
    Instance result = apiInstance.licensesUpdateInstancePost(id, instanceId, licensesUpdateInstancePostRequest);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseApi#licensesUpdateInstancePost");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses/instances/{instanceid}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseApi apiInstance = new LicenseApi(defaultClient);
String instanceId = "inst_019e56a2...";

try {
    apiInstance.licensesDeleteInstance(instanceId);
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseApi#licensesDeleteInstance");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses/verify' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseKeysClientApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseKeysClientApi apiInstance = new LicenseKeysClientApi(defaultClient);
LicensesVerifyRequest licensesVerifyRequest = new LicensesVerifyRequest()
    .productId("prod_019e56a1...")
    .key("lic_019e56a1...");

try {
    LicenseValidationResponse result = apiInstance.licensesVerify(licensesVerifyRequest);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseKeysClientApi#licensesVerify");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses/activate' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseKeysClientApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseKeysClientApi apiInstance = new LicenseKeysClientApi(defaultClient);
LicensesActivateRequest licensesActivateRequest = new LicensesActivateRequest()
    .key("lic_019e56a1...")
    .deviceIdentifier("device_mac_019e...")
    .name("Office Laptop");

try {
    LicenseValidationResponse result = apiInstance.licensesActivate(licensesActivateRequest);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseKeysClientApi#licensesActivate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/licenses/deactivate/{instanceid}' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.LicenseKeysClientApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

LicenseKeysClientApi apiInstance = new LicenseKeysClientApi(defaultClient);
String instanceId = "inst_019e56a2...";
LicensesDeactivateRequest licensesDeactivateRequest = new LicensesDeactivateRequest()
    .key("lic_019e56a1...");

try {
    LicensesDeactivate200Response result = apiInstance.licensesDeactivate(instanceId, licensesDeactivateRequest);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling LicenseKeysClientApi#licensesDeactivate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/github/install' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.GitHubIntegrationApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

GitHubIntegrationApi apiInstance = new GitHubIntegrationApi(defaultClient);

try {
    apiInstance.githubGetInstallUrl();
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling GitHubIntegrationApi#githubGetInstallUrl");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/github/repos' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.GitHubIntegrationApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

GitHubIntegrationApi apiInstance = new GitHubIntegrationApi(defaultClient);

try {
    List<GithubReposResponseDto> result = apiInstance.githubListRepos();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling GitHubIntegrationApi#githubListRepos");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/entitlement-grants' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.EntitlementGrantsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

EntitlementGrantsApi apiInstance = new EntitlementGrantsApi(defaultClient);

try {
    List<EntitlementGrantResponseDto> result = apiInstance.entitlementGrantsList();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling EntitlementGrantsApi#entitlementGrantsList");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.EntitlementGrantsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

EntitlementGrantsApi apiInstance = new EntitlementGrantsApi(defaultClient);
String id = "eg_019e56a1...";

try {
    EntitlementGrantResponseDto result = apiInstance.entitlementGrantsGet(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling EntitlementGrantsApi#entitlementGrantsGet");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/revoke' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.EntitlementGrantsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

EntitlementGrantsApi apiInstance = new EntitlementGrantsApi(defaultClient);
String id = "eg_019e56a1...";

try {
    EntitlementGrantResponseDto result = apiInstance.entitlementGrantsRevoke(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling EntitlementGrantsApi#entitlementGrantsRevoke");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/retry' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.EntitlementGrantsApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

EntitlementGrantsApi apiInstance = new EntitlementGrantsApi(defaultClient);
String id = "eg_019e56a1...";

try {
    EntitlementGrantResponseDto result = apiInstance.entitlementGrantsRetry(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling EntitlementGrantsApi#entitlementGrantsRetry");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/discord/install' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DiscordIntegrationApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DiscordIntegrationApi apiInstance = new DiscordIntegrationApi(defaultClient);

try {
    apiInstance.discordGetInstallUrl();
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling DiscordIntegrationApi#discordGetInstallUrl");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/discord/roles' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.DiscordIntegrationApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

DiscordIntegrationApi apiInstance = new DiscordIntegrationApi(defaultClient);

try {
    List<DiscordRolesResponseDto> result = apiInstance.discordListRoles();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling DiscordIntegrationApi#discordListRoles");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'post') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.FramerIntegrationApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

FramerIntegrationApi apiInstance = new FramerIntegrationApi(defaultClient);
CreateFramerTemplateDto createFramerTemplateDto = new CreateFramerTemplateDto()
    .name("Portfolio Template")
    .remixLink("https://framer.com/projects/portfolio-abc")
    .description("Premium dark-mode portfolio design.");

try {
    FramerTemplateResponseDto result = apiInstance.framerControllerCreate(createFramerTemplateDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling FramerIntegrationApi#framerControllerCreate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.FramerIntegrationApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

FramerIntegrationApi apiInstance = new FramerIntegrationApi(defaultClient);

try {
    List<FramerTemplateResponseDto> result = apiInstance.framerControllerList();
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling FramerIntegrationApi#framerControllerList");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.FramerIntegrationApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

FramerIntegrationApi apiInstance = new FramerIntegrationApi(defaultClient);
String id = "tmpl_019e56a1...";

try {
    FramerTemplateResponseDto result = apiInstance.framerControllerGet(id);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling FramerIntegrationApi#framerControllerGet");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'put') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.FramerIntegrationApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

FramerIntegrationApi apiInstance = new FramerIntegrationApi(defaultClient);
String id = "tmpl_019e56a1...";
UpdateFramerTemplateDto updateFramerTemplateDto = new UpdateFramerTemplateDto()
    .name("Portfolio Template V2");

try {
    FramerTemplateResponseDto result = apiInstance.framerControllerUpdate(id, updateFramerTemplateDto);
    System.out.println(result);
} catch (ApiException e) {
    System.err.println("Exception when calling FramerIntegrationApi#framerControllerUpdate");
    e.printStackTrace();
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.ApiClient;
import com.solifyn.ApiException;
import com.solifyn.Configuration;
import com.solifyn.auth.HttpBearerAuth;
import com.solifyn.api.FramerIntegrationApi;
import com.solifyn.model.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

ApiClient defaultClient = Configuration.getDefaultApiClient();
defaultClient.setBasePath("https://api.solifyn.com");

HttpBearerAuth ApiKeyAuth = (HttpBearerAuth) defaultClient.getAuthentication("ApiKeyAuth");
ApiKeyAuth.setBearerToken("your_private_api_key_here");

FramerIntegrationApi apiInstance = new FramerIntegrationApi(defaultClient);
String id = "tmpl_019e56a1...";

try {
    apiInstance.framerControllerDelete(id);
    System.out.println("Request executed successfully");
} catch (ApiException e) {
    System.err.println("Exception when calling FramerIntegrationApi#framerControllerDelete");
    e.printStackTrace();
}`
        );
    }

    return null;
}
