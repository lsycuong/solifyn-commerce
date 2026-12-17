function buildSamples(pythonSource: string) {
    return [
        {
            lang: 'python',
            label: 'Python SDK',
            source: pythonSource,
        }
    ];
}

export default function getCodeSamples(pathKey: string, method: string): any[] | null {
    const norm = (pathKey.endsWith('/') ? pathKey.slice(0, -1) : pathKey).toLowerCase();
    const m = method.toLowerCase();

    if (norm === '/v1/checkout/create' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.CheckoutApi(api_client)
    create_checkout_dto = solifyn.CreateCheckoutDto(
        product_id="prod_7oQUIde...",
        quantity=1,
        customer_email="customer@example.com",
        custom_fields={"userId":"user_9983"},
    )

    try:
        response = api_instance.checkout_create(create_checkout_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling CheckoutApi->checkout_create: %s\\n" % e)`
        );
    }

    if (norm === '/v1/checkout/session/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.CheckoutApi(api_client)
    id = "sess_019e56a1..."

    try:
        response = api_instance.checkout_get_session(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling CheckoutApi->checkout_get_session: %s\\n" % e)`
        );
    }

    if (norm === '/v1/subscriptions' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.SubscriptionsApi(api_client)

    try:
        response = api_instance.subscriptions_list()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling SubscriptionsApi->subscriptions_list: %s\\n" % e)`
        );
    }

    if (norm === '/v1/subscriptions/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.SubscriptionsApi(api_client)
    id = "sub_019e56a1..."

    try:
        response = api_instance.subscriptions_get(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling SubscriptionsApi->subscriptions_get: %s\\n" % e)`
        );
    }

    if (norm === '/v1/subscriptions/{subscriptionid}/{action}' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.SubscriptionsApi(api_client)
    subscription_id = "sub_019e56a1..."
    action = "cancel"
    subscription_action = solifyn.SubscriptionAction(
        seat_adjustment={"seats":2,"action":"add"},
    )

    try:
        response = api_instance.subscriptions_action(subscription_id, action, subscription_action)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling SubscriptionsApi->subscriptions_action: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductsApi(api_client)

    try:
        response = api_instance.products_list()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling ProductsApi->products_list: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductsApi(api_client)
    product_create = solifyn.ProductCreate(
        name="Premium SaaS Plan",
        price=49.99,
        currency="usd",
        tax_category="saas",
        pricing_type="renewal",
        billing_period=30,
    )

    try:
        response = api_instance.products_create(product_create)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling ProductsApi->products_create: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductsApi(api_client)
    id = "prod_019e56a1..."

    try:
        response = api_instance.products_get(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling ProductsApi->products_get: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'patch') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductsApi(api_client)
    id = "prod_019e56a1..."
    product_update = solifyn.ProductUpdate(
        name="Updated Product Name",
        price=59.99,
    )

    try:
        response = api_instance.products_update(id, product_update)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling ProductsApi->products_update: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'delete') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductsApi(api_client)
    id = "prod_019e56a1..."

    try:
        response = api_instance.products_archive(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling ProductsApi->products_archive: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products/{id}/unarchive' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductsApi(api_client)
    id = "prod_019e56a1..."

    try:
        response = api_instance.products_unarchive(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling ProductsApi->products_unarchive: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products/all-addons/list' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductAddOnsApi(api_client)

    try:
        response = api_instance.products_list_all_addons()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling ProductAddOnsApi->products_list_all_addons: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductAddOnsApi(api_client)
    id = "prod_019e56a1..."

    try:
        response = api_instance.products_list_addons(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling ProductAddOnsApi->products_list_addons: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductAddOnsApi(api_client)
    id = "prod_019e56a1..."
    addon_create = solifyn.AddonCreate(
        product_id="prod_019e56a1...",
        min_quantity=1,
        max_quantity=10,
        price_override=15,
        is_seat_addon=true,
    )

    try:
        response = api_instance.products_create_addon(id, addon_create)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling ProductAddOnsApi->products_create_addon: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductAddOnsApi(api_client)
    id = "prod_019e56a1..."
    addon_id = "addon_019e56a2..."

    try:
        response = api_instance.products_get_addon(id, addon_id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling ProductAddOnsApi->products_get_addon: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'patch') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductAddOnsApi(api_client)
    id = "prod_019e56a1..."
    addon_id = "addon_019e56a2..."
    addon_update = solifyn.AddonUpdate(
        price_override=18,
    )

    try:
        response = api_instance.products_update_addon(id, addon_id, addon_update)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling ProductAddOnsApi->products_update_addon: %s\\n" % e)`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'delete') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.ProductAddOnsApi(api_client)
    id = "prod_019e56a1..."
    addon_id = "addon_019e56a2..."

    try:
        api_instance.products_delete_addon(id, addon_id)
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling ProductAddOnsApi->products_delete_addon: %s\\n" % e)`
        );
    }

    if (norm === '/v1/meters' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.MetersApi(api_client)

    try:
        response = api_instance.meters_list()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling MetersApi->meters_list: %s\\n" % e)`
        );
    }

    if (norm === '/v1/meters' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.MetersApi(api_client)
    create_meter_dto = solifyn.CreateMeterDto(
        name="API Requests",
        event_name="api_request",
        aggregation_type="count",
        description="Tracks number of API requests processed",
    )

    try:
        response = api_instance.meters_create(create_meter_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling MetersApi->meters_create: %s\\n" % e)`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.MetersApi(api_client)
    id = "meter_019e56a1..."

    try:
        response = api_instance.meters_get(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling MetersApi->meters_get: %s\\n" % e)`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'patch') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.MetersApi(api_client)
    id = "meter_019e56a1..."
    update_meter_dto = solifyn.UpdateMeterDto(
        name="Production API Requests",
    )

    try:
        response = api_instance.meters_update(id, update_meter_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling MetersApi->meters_update: %s\\n" % e)`
        );
    }

    if (norm === '/v1/meters/ingest' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.MetersApi(api_client)
    meter_ingest_request_dto = solifyn.MeterIngestRequestDto(
        customer_id="cust_019e56a1...",
        event_name="api_request",
        value=1,
    )

    try:
        response = api_instance.events_ingest(meter_ingest_request_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling MetersApi->events_ingest: %s\\n" % e)`
        );
    }

    if (norm === '/v1/balances' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.BalanceApi(api_client)

    try:
        api_instance.balance_controller_find_all()
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling BalanceApi->balance_controller_find_all: %s\\n" % e)`
        );
    }

    if (norm === '/v1/balances/summary' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.BalanceApi(api_client)

    try:
        response = api_instance.balance_controller_get_summary()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling BalanceApi->balance_controller_get_summary: %s\\n" % e)`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DeveloperApi(api_client)

    try:
        response = api_instance.developer_list_api_keys()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DeveloperApi->developer_list_api_keys: %s\\n" % e)`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DeveloperApi(api_client)
    create_api_key_dto = solifyn.CreateApiKeyDto(
        name="Dev Service key",
        allow_write=true,
    )

    try:
        response = api_instance.developer_create_api_key(create_api_key_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DeveloperApi->developer_create_api_key: %s\\n" % e)`
        );
    }

    if (norm === '/v1/developer/api-keys/{id}' && m === 'delete') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DeveloperApi(api_client)
    id = "key_019e56a1..."

    try:
        api_instance.developer_revoke_api_key(id)
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling DeveloperApi->developer_revoke_api_key: %s\\n" % e)`
        );
    }

    if (norm === '/v1/developer/webhooks/app-portal' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DeveloperApi(api_client)

    try:
        response = api_instance.developer_get_app_portal()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DeveloperApi->developer_get_app_portal: %s\\n" % e)`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DeveloperApi(api_client)

    try:
        response = api_instance.developer_list_webhooks()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DeveloperApi->developer_list_webhooks: %s\\n" % e)`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DeveloperApi(api_client)
    create_webhook_endpoint_dto = solifyn.CreateWebhookEndpointDto(
        url="https://api.yourdomain.com/webhooks",
        description="Production events webhook",
        events=["order.created", "subscription.updated"],
    )

    try:
        response = api_instance.developer_create_webhook(create_webhook_endpoint_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DeveloperApi->developer_create_webhook: %s\\n" % e)`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'patch') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DeveloperApi(api_client)
    id = "web_019e56a1..."
    update_webhook_endpoint_dto = solifyn.UpdateWebhookEndpointDto(
        url="https://api.yourdomain.com/new-webhooks",
        events=["order.created", "subscription.updated", "subscription.cancelled"],
    )

    try:
        response = api_instance.developer_update_webhook(id, update_webhook_endpoint_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DeveloperApi->developer_update_webhook: %s\\n" % e)`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'delete') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DeveloperApi(api_client)
    id = "web_019e56a1..."

    try:
        api_instance.developer_delete_webhook(id)
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling DeveloperApi->developer_delete_webhook: %s\\n" % e)`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DeveloperApi(api_client)
    id = "web_019e56a1..."

    try:
        response = api_instance.developer_get_webhook(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DeveloperApi->developer_get_webhook: %s\\n" % e)`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}/deliveries' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DeveloperApi(api_client)
    id = "web_019e56a1..."

    try:
        response = api_instance.developer_list_webhook_deliveries(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DeveloperApi->developer_list_webhook_deliveries: %s\\n" % e)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.WebhookEndpointApi(api_client)

    try:
        response = api_instance.operational_webhook_controller_list()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling WebhookEndpointApi->operational_webhook_controller_list: %s\\n" % e)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.WebhookEndpointApi(api_client)
    operational_webhook_endpoint_in_dto = solifyn.OperationalWebhookEndpointInDto(
        url="https://example.com/operational-webhook",
        description="Production operational monitoring endpoint",
        filter_types=["message.attempt.failing", "message.attempt.exhausted"],
    )

    try:
        response = api_instance.operational_webhook_controller_create(operational_webhook_endpoint_in_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling WebhookEndpointApi->operational_webhook_controller_create: %s\\n" % e)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.WebhookEndpointApi(api_client)
    id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

    try:
        response = api_instance.operational_webhook_controller_get(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling WebhookEndpointApi->operational_webhook_controller_get: %s\\n" % e)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'put') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.WebhookEndpointApi(api_client)
    id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"
    operational_webhook_endpoint_update_dto = solifyn.OperationalWebhookEndpointUpdateDto(
        url="https://example.com/new-operational-webhook",
        disabled=false,
    )

    try:
        response = api_instance.operational_webhook_controller_update(id, operational_webhook_endpoint_update_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling WebhookEndpointApi->operational_webhook_controller_update: %s\\n" % e)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'delete') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.WebhookEndpointApi(api_client)
    id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

    try:
        api_instance.operational_webhook_controller_delete(id)
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling WebhookEndpointApi->operational_webhook_controller_delete: %s\\n" % e)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.WebhookEndpointApi(api_client)
    id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

    try:
        response = api_instance.operational_webhook_controller_get_headers(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling WebhookEndpointApi->operational_webhook_controller_get_headers: %s\\n" % e)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'put') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.WebhookEndpointApi(api_client)
    id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"
    operational_webhook_endpoint_headers_in_dto = solifyn.OperationalWebhookEndpointHeadersInDto(
        headers={"X-Custom-Header":"CustomValue"},
    )

    try:
        response = api_instance.operational_webhook_controller_update_headers(id, operational_webhook_endpoint_headers_in_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling WebhookEndpointApi->operational_webhook_controller_update_headers: %s\\n" % e)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.WebhookEndpointApi(api_client)
    id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

    try:
        response = api_instance.operational_webhook_controller_get_secret(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling WebhookEndpointApi->operational_webhook_controller_get_secret: %s\\n" % e)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret/rotate' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.WebhookEndpointApi(api_client)
    id = "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

    try:
        response = api_instance.operational_webhook_controller_rotate_secret(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling WebhookEndpointApi->operational_webhook_controller_rotate_secret: %s\\n" % e)`
        );
    }

    if (norm === '/v1/transactions/disputes' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DisputesApi(api_client)

    try:
        response = api_instance.disputes_list()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DisputesApi->disputes_list: %s\\n" % e)`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DisputesApi(api_client)
    id = "disp_019e56a1..."

    try:
        response = api_instance.disputes_get(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DisputesApi->disputes_get: %s\\n" % e)`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/evidence' && m === 'patch') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DisputesApi(api_client)
    id = "disp_019e56a1..."
    dispute_evidence_update = solifyn.DisputeEvidenceUpdate(
        customer_name="John Doe",
        customer_email="customer@example.com",
        activity_log="User logged in and downloaded the product file.",
    )

    try:
        response = api_instance.disputes_update_evidence(id, dispute_evidence_update)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DisputesApi->disputes_update_evidence: %s\\n" % e)`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/submit' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DisputesApi(api_client)
    id = "disp_019e56a1..."

    try:
        response = api_instance.disputes_submit_evidence(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DisputesApi->disputes_submit_evidence: %s\\n" % e)`
        );
    }

    if (norm === '/v1/refunds' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.RefundsChargebacksApi(api_client)

    try:
        response = api_instance.refunds_list()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling RefundsChargebacksApi->refunds_list: %s\\n" % e)`
        );
    }

    if (norm === '/v1/refunds/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.RefundsChargebacksApi(api_client)
    id = "ref_019e56a1..."

    try:
        response = api_instance.refunds_get(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling RefundsChargebacksApi->refunds_get: %s\\n" % e)`
        );
    }

    if (norm === '/v1/digital-files' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DigitalFileApi(api_client)

    try:
        api_instance.digital_file_controller_find_all()
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling DigitalFileApi->digital_file_controller_find_all: %s\\n" % e)`
        );
    }

    if (norm === '/v1/digital-files' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DigitalFileApi(api_client)
    dispute_file_upload = solifyn.DisputeFileUpload(
        name="Ebook-Guide.pdf",
        url="https://storage.yourdomain.com/ebooks/guide.pdf",
        size=2048576,
        type="application/pdf",
    )

    try:
        api_instance.digital_file_controller_create(dispute_file_upload)
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling DigitalFileApi->digital_file_controller_create: %s\\n" % e)`
        );
    }

    if (norm === '/v1/digital-files/{id}' && m === 'delete') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DigitalFileApi(api_client)
    id = "df_019e56a1..."

    try:
        api_instance.digital_file_controller_remove(id)
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling DigitalFileApi->digital_file_controller_remove: %s\\n" % e)`
        );
    }

    if (norm === '/v1/customers' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.CustomersApi(api_client)

    try:
        response = api_instance.customers_list()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling CustomersApi->customers_list: %s\\n" % e)`
        );
    }

    if (norm === '/v1/customers' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.CustomersApi(api_client)
    create_customer_dto = solifyn.CreateCustomerDto(
        email="customer@example.com",
        name="John Doe",
        description="VIP customer",
    )

    try:
        response = api_instance.customers_create(create_customer_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling CustomersApi->customers_create: %s\\n" % e)`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.CustomersApi(api_client)
    id = "cust_019e56a1..."

    try:
        response = api_instance.customers_get(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling CustomersApi->customers_get: %s\\n" % e)`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'patch') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.CustomersApi(api_client)
    id = "cust_019e56a1..."
    update_customer_dto = solifyn.UpdateCustomerDto(
        name="Johnathan Doe",
    )

    try:
        response = api_instance.customers_update(id, update_customer_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling CustomersApi->customers_update: %s\\n" % e)`
        );
    }

    if (norm === '/v1/customers/{id}/share' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.CustomersApi(api_client)
    id = "cust_019e56a1..."

    try:
        response = api_instance.customers_generate_invite(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling CustomersApi->customers_generate_invite: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseApi(api_client)

    try:
        response = api_instance.licenses_list()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseApi->licenses_list: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseApi(api_client)
    licenses_create_request = solifyn.LicensesCreateRequest(
        product_id="prod_019e56a1...",
        customer_id="cust_019e56a1...",
        activation_limit=5,
        expiry_hours=720,
    )

    try:
        response = api_instance.licenses_create(licenses_create_request)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseApi->licenses_create: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseApi(api_client)
    id = "lic_019e56a1..."

    try:
        response = api_instance.licenses_get(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseApi->licenses_get: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'patch') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseApi(api_client)
    id = "lic_019e56a1..."
    licenses_update_request = solifyn.LicensesUpdateRequest(
        activation_limit=10,
    )

    try:
        response = api_instance.licenses_update(id, licenses_update_request)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseApi->licenses_update: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses/{id}/toggle' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseApi(api_client)
    id = "lic_019e56a1..."

    try:
        response = api_instance.licenses_toggle(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseApi->licenses_toggle: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses/{id}/instances' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseApi(api_client)
    id = "lic_019e56a1..."

    try:
        response = api_instance.licenses_get_instances(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseApi->licenses_get_instances: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseApi(api_client)
    id = "lic_019e56a1..."
    instance_id = "inst_019e56a2..."

    try:
        response = api_instance.licenses_get_instance(id, instance_id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseApi->licenses_get_instance: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'patch') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseApi(api_client)
    id = "lic_019e56a1..."
    instance_id = "inst_019e56a2..."
    update_instance_dto = solifyn.UpdateInstanceDto(
        name="Office Laptop",
    )

    try:
        response = api_instance.licenses_update_instance(id, instance_id, update_instance_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseApi->licenses_update_instance: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseApi(api_client)
    id = "lic_019e56a1..."
    instance_id = "inst_019e56a2..."
    licenses_update_instance_post_request = solifyn.LicensesUpdateInstancePostRequest(
        name="Office Laptop Post",
    )

    try:
        response = api_instance.licenses_update_instance_post(id, instance_id, licenses_update_instance_post_request)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseApi->licenses_update_instance_post: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses/instances/{instanceid}' && m === 'delete') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseApi(api_client)
    instance_id = "inst_019e56a2..."

    try:
        api_instance.licenses_delete_instance(instance_id)
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling LicenseApi->licenses_delete_instance: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses/verify' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseKeysClientApi(api_client)
    licenses_verify_request = solifyn.LicensesVerifyRequest(
        product_id="prod_019e56a1...",
        key="lic_019e56a1...",
    )

    try:
        response = api_instance.licenses_verify(licenses_verify_request)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseKeysClientApi->licenses_verify: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses/activate' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseKeysClientApi(api_client)
    licenses_activate_request = solifyn.LicensesActivateRequest(
        key="lic_019e56a1...",
        device_identifier="device_mac_019e...",
        name="Office Laptop",
    )

    try:
        response = api_instance.licenses_activate(licenses_activate_request)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseKeysClientApi->licenses_activate: %s\\n" % e)`
        );
    }

    if (norm === '/v1/licenses/deactivate/{instanceid}' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.LicenseKeysClientApi(api_client)
    instance_id = "inst_019e56a2..."
    licenses_deactivate_request = solifyn.LicensesDeactivateRequest(
        key="lic_019e56a1...",
    )

    try:
        response = api_instance.licenses_deactivate(instance_id, licenses_deactivate_request)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling LicenseKeysClientApi->licenses_deactivate: %s\\n" % e)`
        );
    }

    if (norm === '/v1/github/install' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.GitHubIntegrationApi(api_client)

    try:
        api_instance.github_get_install_url()
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling GitHubIntegrationApi->github_get_install_url: %s\\n" % e)`
        );
    }

    if (norm === '/v1/github/repos' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.GitHubIntegrationApi(api_client)

    try:
        response = api_instance.github_list_repos()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling GitHubIntegrationApi->github_list_repos: %s\\n" % e)`
        );
    }

    if (norm === '/v1/entitlement-grants' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.EntitlementGrantsApi(api_client)

    try:
        response = api_instance.entitlement_grants_list()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling EntitlementGrantsApi->entitlement_grants_list: %s\\n" % e)`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.EntitlementGrantsApi(api_client)
    id = "eg_019e56a1..."

    try:
        response = api_instance.entitlement_grants_get(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling EntitlementGrantsApi->entitlement_grants_get: %s\\n" % e)`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/revoke' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.EntitlementGrantsApi(api_client)
    id = "eg_019e56a1..."

    try:
        response = api_instance.entitlement_grants_revoke(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling EntitlementGrantsApi->entitlement_grants_revoke: %s\\n" % e)`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/retry' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.EntitlementGrantsApi(api_client)
    id = "eg_019e56a1..."

    try:
        response = api_instance.entitlement_grants_retry(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling EntitlementGrantsApi->entitlement_grants_retry: %s\\n" % e)`
        );
    }

    if (norm === '/v1/discord/install' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DiscordIntegrationApi(api_client)

    try:
        api_instance.discord_get_install_url()
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling DiscordIntegrationApi->discord_get_install_url: %s\\n" % e)`
        );
    }

    if (norm === '/v1/discord/roles' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.DiscordIntegrationApi(api_client)

    try:
        response = api_instance.discord_list_roles()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling DiscordIntegrationApi->discord_list_roles: %s\\n" % e)`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'post') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.FramerIntegrationApi(api_client)
    create_framer_template_dto = solifyn.CreateFramerTemplateDto(
        name="Portfolio Template",
        remix_link="https://framer.com/projects/portfolio-abc",
        description="Premium dark-mode portfolio design.",
    )

    try:
        response = api_instance.framer_controller_create(create_framer_template_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling FramerIntegrationApi->framer_controller_create: %s\\n" % e)`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.FramerIntegrationApi(api_client)

    try:
        response = api_instance.framer_controller_list()
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling FramerIntegrationApi->framer_controller_list: %s\\n" % e)`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'get') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.FramerIntegrationApi(api_client)
    id = "tmpl_019e56a1..."

    try:
        response = api_instance.framer_controller_get(id)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling FramerIntegrationApi->framer_controller_get: %s\\n" % e)`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'put') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.FramerIntegrationApi(api_client)
    id = "tmpl_019e56a1..."
    update_framer_template_dto = solifyn.UpdateFramerTemplateDto(
        name="Portfolio Template V2",
    )

    try:
        response = api_instance.framer_controller_update(id, update_framer_template_dto)
        print("Response received:", response)
    except ApiException as e:
        print("Exception when calling FramerIntegrationApi->framer_controller_update: %s\\n" % e)`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'delete') {
        return buildSamples(
`import solifyn
from solifyn.rest import ApiException

configuration = solifyn.Configuration(
    host = "https://api.solifyn.com"
)
configuration.access_token = "your_private_api_key_here"

with solifyn.ApiClient(configuration) as api_client:
    api_instance = solifyn.FramerIntegrationApi(api_client)
    id = "tmpl_019e56a1..."

    try:
        api_instance.framer_controller_delete(id)
        print("Request executed successfully")
    except ApiException as e:
        print("Exception when calling FramerIntegrationApi->framer_controller_delete: %s\\n" % e)`
        );
    }

    return null;
}
