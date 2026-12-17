function buildSamples(kotlinSource: string) {
    return [
        {
            lang: 'kotlin',
            label: 'Kotlin SDK',
            source: kotlinSource,
        }
    ];
}

export default function getCodeSamples(pathKey: string, method: string): any[] | null {
    const norm = (pathKey.endsWith('/') ? pathKey.slice(0, -1) : pathKey).toLowerCase();
    const m = method.toLowerCase();

    if (norm === '/v1/checkout/create' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.CheckoutApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = CheckoutApi()
val createCheckoutDto = CreateCheckoutDto(
    productId = "prod_7oQUIde...",
    quantity = java.math.BigDecimal("1"),
    customerEmail = "customer@example.com",
    customFields = mapOf(
        "userId" to "user_9983",
    ),
)

try {
    val result = apiInstance.checkoutCreate(createCheckoutDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/checkout/session/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.CheckoutApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = CheckoutApi()
val id = "sess_019e56a1..."

try {
    val result = apiInstance.checkoutGetSession(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/subscriptions' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.SubscriptionsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = SubscriptionsApi()

try {
    val result = apiInstance.subscriptionsList()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/subscriptions/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.SubscriptionsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = SubscriptionsApi()
val id = "sub_019e56a1..."

try {
    val result = apiInstance.subscriptionsGet(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/subscriptions/{subscriptionid}/{action}' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.SubscriptionsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = SubscriptionsApi()
val subscriptionId = "sub_019e56a1..."
val action = "cancel"
val subscriptionAction = SubscriptionAction(
    seatAdjustment = mapOf(
        "seats" to "2",
        "action" to "add",
    ),
)

try {
    val result = apiInstance.subscriptionsAction(subscriptionId, action, subscriptionAction)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductsApi()

try {
    val result = apiInstance.productsList()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductsApi()
val productCreate = ProductCreate(
    name = "Premium SaaS Plan",
    price = java.math.BigDecimal("49.99"),
    currency = "usd",
    taxCategory = "saas",
    pricingType = "renewal",
    billingPeriod = java.math.BigDecimal("30"),
)

try {
    val result = apiInstance.productsCreate(productCreate)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductsApi()
val id = "prod_019e56a1..."

try {
    val result = apiInstance.productsGet(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductsApi()
val id = "prod_019e56a1..."
val productUpdate = ProductUpdate(
    name = "Updated Product Name",
    price = java.math.BigDecimal("59.99"),
)

try {
    val result = apiInstance.productsUpdate(id, productUpdate)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductsApi()
val id = "prod_019e56a1..."

try {
    val result = apiInstance.productsArchive(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products/{id}/unarchive' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductsApi()
val id = "prod_019e56a1..."

try {
    val result = apiInstance.productsUnarchive(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products/all-addons/list' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductAddOnsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductAddOnsApi()

try {
    val result = apiInstance.productsListAllAddons()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductAddOnsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductAddOnsApi()
val id = "prod_019e56a1..."

try {
    val result = apiInstance.productsListAddons(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductAddOnsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductAddOnsApi()
val id = "prod_019e56a1..."
val addonCreate = AddonCreate(
    productId = "prod_019e56a1...",
    minQuantity = java.math.BigDecimal("1"),
    maxQuantity = java.math.BigDecimal("10"),
    priceOverride = java.math.BigDecimal("15"),
    isSeatAddon = true,
)

try {
    val result = apiInstance.productsCreateAddon(id, addonCreate)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductAddOnsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductAddOnsApi()
val id = "prod_019e56a1..."
val addonId = "addon_019e56a2..."

try {
    val result = apiInstance.productsGetAddon(id, addonId)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductAddOnsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductAddOnsApi()
val id = "prod_019e56a1..."
val addonId = "addon_019e56a2..."
val addonUpdate = AddonUpdate(
    priceOverride = java.math.BigDecimal("18"),
)

try {
    val result = apiInstance.productsUpdateAddon(id, addonId, addonUpdate)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.ProductAddOnsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = ProductAddOnsApi()
val id = "prod_019e56a1..."
val addonId = "addon_019e56a2..."

try {
    apiInstance.productsDeleteAddon(id, addonId)
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/meters' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.MetersApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = MetersApi()

try {
    val result = apiInstance.metersList()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/meters' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.MetersApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = MetersApi()
val createMeterDto = CreateMeterDto(
    name = "API Requests",
    eventName = "api_request",
    aggregationType = "count",
    description = "Tracks number of API requests processed",
)

try {
    val result = apiInstance.metersCreate(createMeterDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.MetersApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = MetersApi()
val id = "meter_019e56a1..."

try {
    val result = apiInstance.metersGet(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.MetersApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = MetersApi()
val id = "meter_019e56a1..."
val updateMeterDto = UpdateMeterDto(
    name = "Production API Requests",
)

try {
    val result = apiInstance.metersUpdate(id, updateMeterDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/meters/ingest' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.MetersApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = MetersApi()
val meterIngestRequestDto = MeterIngestRequestDto(
    customerId = "cust_019e56a1...",
    eventName = "api_request",
    value = java.math.BigDecimal("1"),
)

try {
    val result = apiInstance.eventsIngest(meterIngestRequestDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/balances' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.BalanceApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = BalanceApi()

try {
    apiInstance.balanceControllerFindAll()
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/balances/summary' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.BalanceApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = BalanceApi()

try {
    val result = apiInstance.balanceControllerGetSummary()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DeveloperApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DeveloperApi()

try {
    val result = apiInstance.developerListApiKeys()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DeveloperApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DeveloperApi()
val createApiKeyDto = CreateApiKeyDto(
    name = "Dev Service key",
    allowWrite = true,
)

try {
    val result = apiInstance.developerCreateApiKey(createApiKeyDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/developer/api-keys/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DeveloperApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DeveloperApi()
val id = "key_019e56a1..."

try {
    apiInstance.developerRevokeApiKey(id)
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/developer/webhooks/app-portal' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DeveloperApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DeveloperApi()

try {
    val result = apiInstance.developerGetAppPortal()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DeveloperApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DeveloperApi()

try {
    val result = apiInstance.developerListWebhooks()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DeveloperApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DeveloperApi()
val createWebhookEndpointDto = CreateWebhookEndpointDto(
    url = "https://api.yourdomain.com/webhooks",
    description = "Production events webhook",
    events = mapOf(
        "0" to "order.created",
        "1" to "subscription.updated",
    ),
)

try {
    val result = apiInstance.developerCreateWebhook(createWebhookEndpointDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DeveloperApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DeveloperApi()
val id = "web_019e56a1..."
val updateWebhookEndpointDto = UpdateWebhookEndpointDto(
    url = "https://api.yourdomain.com/new-webhooks",
    events = mapOf(
        "0" to "order.created",
        "1" to "subscription.updated",
        "2" to "subscription.cancelled",
    ),
)

try {
    val result = apiInstance.developerUpdateWebhook(id, updateWebhookEndpointDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DeveloperApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DeveloperApi()
val id = "web_019e56a1..."

try {
    apiInstance.developerDeleteWebhook(id)
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DeveloperApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DeveloperApi()
val id = "web_019e56a1..."

try {
    val result = apiInstance.developerGetWebhook(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}/deliveries' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DeveloperApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DeveloperApi()
val id = "web_019e56a1..."

try {
    val result = apiInstance.developerListWebhookDeliveries(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.WebhookEndpointApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = WebhookEndpointApi()

try {
    val result = apiInstance.operationalWebhookControllerList()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.WebhookEndpointApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = WebhookEndpointApi()
val operationalWebhookEndpointInDto = OperationalWebhookEndpointInDto(
    url = "https://example.com/operational-webhook",
    description = "Production operational monitoring endpoint",
    filterTypes = mapOf(
        "0" to "message.attempt.failing",
        "1" to "message.attempt.exhausted",
    ),
)

try {
    val result = apiInstance.operationalWebhookControllerCreate(operationalWebhookEndpointInDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.WebhookEndpointApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = WebhookEndpointApi()
val id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

try {
    val result = apiInstance.operationalWebhookControllerGet(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'put') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.WebhookEndpointApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = WebhookEndpointApi()
val id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"
val operationalWebhookEndpointUpdateDto = OperationalWebhookEndpointUpdateDto(
    url = "https://example.com/new-operational-webhook",
    disabled = false,
)

try {
    val result = apiInstance.operationalWebhookControllerUpdate(id, operationalWebhookEndpointUpdateDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.WebhookEndpointApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = WebhookEndpointApi()
val id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

try {
    apiInstance.operationalWebhookControllerDelete(id)
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.WebhookEndpointApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = WebhookEndpointApi()
val id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

try {
    val result = apiInstance.operationalWebhookControllerGetHeaders(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'put') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.WebhookEndpointApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = WebhookEndpointApi()
val id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"
val operationalWebhookEndpointHeadersInDto = OperationalWebhookEndpointHeadersInDto(
    headers = mapOf(
        "X-Custom-Header" to "CustomValue",
    ),
)

try {
    val result = apiInstance.operationalWebhookControllerUpdateHeaders(id, operationalWebhookEndpointHeadersInDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.WebhookEndpointApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = WebhookEndpointApi()
val id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

try {
    val result = apiInstance.operationalWebhookControllerGetSecret(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret/rotate' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.WebhookEndpointApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = WebhookEndpointApi()
val id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

try {
    val result = apiInstance.operationalWebhookControllerRotateSecret(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/transactions/disputes' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DisputesApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DisputesApi()

try {
    val result = apiInstance.disputesList()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DisputesApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DisputesApi()
val id = "disp_019e56a1..."

try {
    val result = apiInstance.disputesGet(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/evidence' && m === 'patch') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DisputesApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DisputesApi()
val id = "disp_019e56a1..."
val disputeEvidenceUpdate = DisputeEvidenceUpdate(
    customerName = "John Doe",
    customerEmail = "customer@example.com",
    activityLog = "User logged in and downloaded the product file.",
)

try {
    val result = apiInstance.disputesUpdateEvidence(id, disputeEvidenceUpdate)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/submit' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DisputesApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DisputesApi()
val id = "disp_019e56a1..."

try {
    val result = apiInstance.disputesSubmitEvidence(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/refunds' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.RefundsChargebacksApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = RefundsChargebacksApi()

try {
    val result = apiInstance.refundsList()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/refunds/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.RefundsChargebacksApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = RefundsChargebacksApi()
val id = "ref_019e56a1..."

try {
    val result = apiInstance.refundsGet(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/digital-files' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DigitalFileApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DigitalFileApi()

try {
    apiInstance.digitalFileControllerFindAll()
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/digital-files' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DigitalFileApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DigitalFileApi()
val disputeFileUpload = DisputeFileUpload(
    name = "Ebook-Guide.pdf",
    url = "https://storage.yourdomain.com/ebooks/guide.pdf",
    size = java.math.BigDecimal("2048576"),
    type = "application/pdf",
)

try {
    apiInstance.digitalFileControllerCreate(disputeFileUpload)
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/digital-files/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DigitalFileApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DigitalFileApi()
val id = "df_019e56a1..."

try {
    apiInstance.digitalFileControllerRemove(id)
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/customers' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.CustomersApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = CustomersApi()

try {
    val result = apiInstance.customersList()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/customers' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.CustomersApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = CustomersApi()
val createCustomerDto = CreateCustomerDto(
    email = "customer@example.com",
    name = "John Doe",
    description = "VIP customer",
)

try {
    val result = apiInstance.customersCreate(createCustomerDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.CustomersApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = CustomersApi()
val id = "cust_019e56a1..."

try {
    val result = apiInstance.customersGet(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.CustomersApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = CustomersApi()
val id = "cust_019e56a1..."
val updateCustomerDto = UpdateCustomerDto(
    name = "Johnathan Doe",
)

try {
    val result = apiInstance.customersUpdate(id, updateCustomerDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/customers/{id}/share' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.CustomersApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = CustomersApi()
val id = "cust_019e56a1..."

try {
    val result = apiInstance.customersGenerateInvite(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseApi()

try {
    val result = apiInstance.licensesList()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseApi()
val licensesCreateRequest = LicensesCreateRequest(
    productId = "prod_019e56a1...",
    customerId = "cust_019e56a1...",
    activationLimit = java.math.BigDecimal("5"),
    expiryHours = java.math.BigDecimal("720"),
)

try {
    val result = apiInstance.licensesCreate(licensesCreateRequest)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseApi()
val id = "lic_019e56a1..."

try {
    val result = apiInstance.licensesGet(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseApi()
val id = "lic_019e56a1..."
val licensesUpdateRequest = LicensesUpdateRequest(
    activationLimit = java.math.BigDecimal("10"),
)

try {
    val result = apiInstance.licensesUpdate(id, licensesUpdateRequest)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses/{id}/toggle' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseApi()
val id = "lic_019e56a1..."

try {
    val result = apiInstance.licensesToggle(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseApi()
val id = "lic_019e56a1..."

try {
    val result = apiInstance.licensesGetInstances(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseApi()
val id = "lic_019e56a1..."
val instanceId = "inst_019e56a2..."

try {
    val result = apiInstance.licensesGetInstance(id, instanceId)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'patch') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseApi()
val id = "lic_019e56a1..."
val instanceId = "inst_019e56a2..."
val updateInstanceDto = UpdateInstanceDto(
    name = "Office Laptop",
)

try {
    val result = apiInstance.licensesUpdateInstance(id, instanceId, updateInstanceDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseApi()
val id = "lic_019e56a1..."
val instanceId = "inst_019e56a2..."
val licensesUpdateInstancePostRequest = LicensesUpdateInstancePostRequest(
    name = "Office Laptop Post",
)

try {
    val result = apiInstance.licensesUpdateInstancePost(id, instanceId, licensesUpdateInstancePostRequest)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses/instances/{instanceid}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseApi()
val instanceId = "inst_019e56a2..."

try {
    apiInstance.licensesDeleteInstance(instanceId)
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses/verify' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseKeysClientApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseKeysClientApi()
val licensesVerifyRequest = LicensesVerifyRequest(
    productId = "prod_019e56a1...",
    key = "lic_019e56a1...",
)

try {
    val result = apiInstance.licensesVerify(licensesVerifyRequest)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses/activate' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseKeysClientApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseKeysClientApi()
val licensesActivateRequest = LicensesActivateRequest(
    key = "lic_019e56a1...",
    deviceIdentifier = "device_mac_019e...",
    name = "Office Laptop",
)

try {
    val result = apiInstance.licensesActivate(licensesActivateRequest)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/licenses/deactivate/{instanceid}' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.LicenseKeysClientApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = LicenseKeysClientApi()
val instanceId = "inst_019e56a2..."
val licensesDeactivateRequest = LicensesDeactivateRequest(
    key = "lic_019e56a1...",
)

try {
    val result = apiInstance.licensesDeactivate(instanceId, licensesDeactivateRequest)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/github/install' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.GitHubIntegrationApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = GitHubIntegrationApi()

try {
    apiInstance.githubGetInstallUrl()
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/github/repos' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.GitHubIntegrationApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = GitHubIntegrationApi()

try {
    val result = apiInstance.githubListRepos()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/entitlement-grants' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.EntitlementGrantsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = EntitlementGrantsApi()

try {
    val result = apiInstance.entitlementGrantsList()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.EntitlementGrantsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = EntitlementGrantsApi()
val id = "eg_019e56a1..."

try {
    val result = apiInstance.entitlementGrantsGet(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/revoke' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.EntitlementGrantsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = EntitlementGrantsApi()
val id = "eg_019e56a1..."

try {
    val result = apiInstance.entitlementGrantsRevoke(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/retry' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.EntitlementGrantsApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = EntitlementGrantsApi()
val id = "eg_019e56a1..."

try {
    val result = apiInstance.entitlementGrantsRetry(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/discord/install' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DiscordIntegrationApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DiscordIntegrationApi()

try {
    apiInstance.discordGetInstallUrl()
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/discord/roles' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.DiscordIntegrationApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = DiscordIntegrationApi()

try {
    val result = apiInstance.discordListRoles()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'post') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.FramerIntegrationApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = FramerIntegrationApi()
val createFramerTemplateDto = CreateFramerTemplateDto(
    name = "Portfolio Template",
    remixLink = "https://framer.com/projects/portfolio-abc",
    description = "Premium dark-mode portfolio design.",
)

try {
    val result = apiInstance.framerControllerCreate(createFramerTemplateDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.FramerIntegrationApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = FramerIntegrationApi()

try {
    val result = apiInstance.framerControllerList()
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'get') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.FramerIntegrationApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = FramerIntegrationApi()
val id = "tmpl_019e56a1..."

try {
    val result = apiInstance.framerControllerGet(id)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'put') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.FramerIntegrationApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = FramerIntegrationApi()
val id = "tmpl_019e56a1..."
val updateFramerTemplateDto = UpdateFramerTemplateDto(
    name = "Portfolio Template V2",
)

try {
    val result = apiInstance.framerControllerUpdate(id, updateFramerTemplateDto)
    println(result)
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'delete') {
        return buildSamples(
`import com.solifyn.infrastructure.ApiClient
import com.solifyn.api.FramerIntegrationApi
import com.solifyn.model.*
import com.solifyn.infrastructure.ClientException
import com.solifyn.infrastructure.ServerException

ApiClient.accessToken = "your_private_api_key_here"
val apiInstance = FramerIntegrationApi()
val id = "tmpl_019e56a1..."

try {
    apiInstance.framerControllerDelete(id)
    println("Executed successfully")
} catch (e: ClientException) {
    println("Client error: \${e.message}")
} catch (e: ServerException) {
    println("Server error: \${e.message}")
}`
        );
    }

    return null;
}
