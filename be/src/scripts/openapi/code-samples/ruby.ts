function buildSamples(rubySource: string) {
    return [
        {
            lang: 'ruby',
            label: 'Ruby SDK',
            source: rubySource,
        }
    ];
}

export default function getCodeSamples(pathKey: string, method: string): any[] | null {
    const norm = (pathKey.endsWith('/') ? pathKey.slice(0, -1) : pathKey).toLowerCase();
    const m = method.toLowerCase();

    if (norm === '/v1/checkout/create' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::CheckoutApi.new
create_checkout_dto = Solifyn::CreateCheckoutDto.new({
  product_id: 'prod_7oQUIde...',
  quantity: 1,
  customer_email: 'customer@example.com',
  custom_fields: {
    userId: 'user_9983',
  },
})

begin
  result = api_instance.checkout_create(create_checkout_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling CheckoutApi->checkout_create: #{e}"
end`
        );
    }

    if (norm === '/v1/checkout/session/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::CheckoutApi.new
id = 'sess_019e56a1...'

begin
  result = api_instance.checkout_get_session(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling CheckoutApi->checkout_get_session: #{e}"
end`
        );
    }

    if (norm === '/v1/subscriptions' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::SubscriptionsApi.new

begin
  result = api_instance.subscriptions_list()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling SubscriptionsApi->subscriptions_list: #{e}"
end`
        );
    }

    if (norm === '/v1/subscriptions/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::SubscriptionsApi.new
id = 'sub_019e56a1...'

begin
  result = api_instance.subscriptions_get(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling SubscriptionsApi->subscriptions_get: #{e}"
end`
        );
    }

    if (norm === '/v1/subscriptions/{subscriptionid}/{action}' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::SubscriptionsApi.new
subscription_id = 'sub_019e56a1...'
action = 'cancel'
subscription_action = Solifyn::SubscriptionAction.new({
  seat_adjustment: {
    seats: '2',
    action: 'add',
  },
})

begin
  result = api_instance.subscriptions_action(subscription_id, action, subscription_action)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling SubscriptionsApi->subscriptions_action: #{e}"
end`
        );
    }

    if (norm === '/v1/products' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductsApi.new

begin
  result = api_instance.products_list()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductsApi->products_list: #{e}"
end`
        );
    }

    if (norm === '/v1/products' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductsApi.new
product_create = Solifyn::ProductCreate.new({
  name: 'Premium SaaS Plan',
  price: 49.99,
  currency: 'usd',
  tax_category: 'saas',
  pricing_type: 'renewal',
  billing_period: 30,
})

begin
  result = api_instance.products_create(product_create)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductsApi->products_create: #{e}"
end`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductsApi.new
id = 'prod_019e56a1...'

begin
  result = api_instance.products_get(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductsApi->products_get: #{e}"
end`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'patch') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductsApi.new
id = 'prod_019e56a1...'
product_update = Solifyn::ProductUpdate.new({
  name: 'Updated Product Name',
  price: 59.99,
})

begin
  result = api_instance.products_update(id, product_update)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductsApi->products_update: #{e}"
end`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'delete') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductsApi.new
id = 'prod_019e56a1...'

begin
  result = api_instance.products_archive(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductsApi->products_archive: #{e}"
end`
        );
    }

    if (norm === '/v1/products/{id}/unarchive' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductsApi.new
id = 'prod_019e56a1...'

begin
  result = api_instance.products_unarchive(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductsApi->products_unarchive: #{e}"
end`
        );
    }

    if (norm === '/v1/products/all-addons/list' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductAddOnsApi.new

begin
  result = api_instance.products_list_all_addons()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductAddOnsApi->products_list_all_addons: #{e}"
end`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductAddOnsApi.new
id = 'prod_019e56a1...'

begin
  result = api_instance.products_list_addons(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductAddOnsApi->products_list_addons: #{e}"
end`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductAddOnsApi.new
id = 'prod_019e56a1...'
addon_create = Solifyn::AddonCreate.new({
  product_id: 'prod_019e56a1...',
  min_quantity: 1,
  max_quantity: 10,
  price_override: 15,
  is_seat_addon: true,
})

begin
  result = api_instance.products_create_addon(id, addon_create)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductAddOnsApi->products_create_addon: #{e}"
end`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductAddOnsApi.new
id = 'prod_019e56a1...'
addon_id = 'addon_019e56a2...'

begin
  result = api_instance.products_get_addon(id, addon_id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductAddOnsApi->products_get_addon: #{e}"
end`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'patch') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductAddOnsApi.new
id = 'prod_019e56a1...'
addon_id = 'addon_019e56a2...'
addon_update = Solifyn::AddonUpdate.new({
  price_override: 18,
})

begin
  result = api_instance.products_update_addon(id, addon_id, addon_update)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductAddOnsApi->products_update_addon: #{e}"
end`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'delete') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::ProductAddOnsApi.new
id = 'prod_019e56a1...'
addon_id = 'addon_019e56a2...'

begin
  api_instance.products_delete_addon(id, addon_id)
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling ProductAddOnsApi->products_delete_addon: #{e}"
end`
        );
    }

    if (norm === '/v1/meters' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::MetersApi.new

begin
  result = api_instance.meters_list()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling MetersApi->meters_list: #{e}"
end`
        );
    }

    if (norm === '/v1/meters' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::MetersApi.new
create_meter_dto = Solifyn::CreateMeterDto.new({
  name: 'API Requests',
  event_name: 'api_request',
  aggregation_type: 'count',
  description: 'Tracks number of API requests processed',
})

begin
  result = api_instance.meters_create(create_meter_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling MetersApi->meters_create: #{e}"
end`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::MetersApi.new
id = 'meter_019e56a1...'

begin
  result = api_instance.meters_get(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling MetersApi->meters_get: #{e}"
end`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'patch') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::MetersApi.new
id = 'meter_019e56a1...'
update_meter_dto = Solifyn::UpdateMeterDto.new({
  name: 'Production API Requests',
})

begin
  result = api_instance.meters_update(id, update_meter_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling MetersApi->meters_update: #{e}"
end`
        );
    }

    if (norm === '/v1/meters/ingest' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::MetersApi.new
meter_ingest_request_dto = Solifyn::MeterIngestRequestDto.new({
  customer_id: 'cust_019e56a1...',
  event_name: 'api_request',
  value: 1,
})

begin
  result = api_instance.events_ingest(meter_ingest_request_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling MetersApi->events_ingest: #{e}"
end`
        );
    }

    if (norm === '/v1/balances' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::BalanceApi.new

begin
  api_instance.balance_controller_find_all()
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling BalanceApi->balance_controller_find_all: #{e}"
end`
        );
    }

    if (norm === '/v1/balances/summary' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::BalanceApi.new

begin
  result = api_instance.balance_controller_get_summary()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling BalanceApi->balance_controller_get_summary: #{e}"
end`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DeveloperApi.new

begin
  result = api_instance.developer_list_api_keys()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DeveloperApi->developer_list_api_keys: #{e}"
end`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DeveloperApi.new
create_api_key_dto = Solifyn::CreateApiKeyDto.new({
  name: 'Dev Service key',
  allow_write: true,
})

begin
  result = api_instance.developer_create_api_key(create_api_key_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DeveloperApi->developer_create_api_key: #{e}"
end`
        );
    }

    if (norm === '/v1/developer/api-keys/{id}' && m === 'delete') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DeveloperApi.new
id = 'key_019e56a1...'

begin
  api_instance.developer_revoke_api_key(id)
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling DeveloperApi->developer_revoke_api_key: #{e}"
end`
        );
    }

    if (norm === '/v1/developer/webhooks/app-portal' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DeveloperApi.new

begin
  result = api_instance.developer_get_app_portal()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DeveloperApi->developer_get_app_portal: #{e}"
end`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DeveloperApi.new

begin
  result = api_instance.developer_list_webhooks()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DeveloperApi->developer_list_webhooks: #{e}"
end`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DeveloperApi.new
create_webhook_endpoint_dto = Solifyn::CreateWebhookEndpointDto.new({
  url: 'https://api.yourdomain.com/webhooks',
  description: 'Production events webhook',
  events: {
    0: 'order.created',
    1: 'subscription.updated',
  },
})

begin
  result = api_instance.developer_create_webhook(create_webhook_endpoint_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DeveloperApi->developer_create_webhook: #{e}"
end`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'patch') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DeveloperApi.new
id = 'web_019e56a1...'
update_webhook_endpoint_dto = Solifyn::UpdateWebhookEndpointDto.new({
  url: 'https://api.yourdomain.com/new-webhooks',
  events: {
    0: 'order.created',
    1: 'subscription.updated',
    2: 'subscription.cancelled',
  },
})

begin
  result = api_instance.developer_update_webhook(id, update_webhook_endpoint_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DeveloperApi->developer_update_webhook: #{e}"
end`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'delete') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DeveloperApi.new
id = 'web_019e56a1...'

begin
  api_instance.developer_delete_webhook(id)
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling DeveloperApi->developer_delete_webhook: #{e}"
end`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DeveloperApi.new
id = 'web_019e56a1...'

begin
  result = api_instance.developer_get_webhook(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DeveloperApi->developer_get_webhook: #{e}"
end`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}/deliveries' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DeveloperApi.new
id = 'web_019e56a1...'

begin
  result = api_instance.developer_list_webhook_deliveries(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DeveloperApi->developer_list_webhook_deliveries: #{e}"
end`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::WebhookEndpointApi.new

begin
  result = api_instance.operational_webhook_controller_list()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling WebhookEndpointApi->operational_webhook_controller_list: #{e}"
end`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::WebhookEndpointApi.new
operational_webhook_endpoint_in_dto = Solifyn::OperationalWebhookEndpointInDto.new({
  url: 'https://example.com/operational-webhook',
  description: 'Production operational monitoring endpoint',
  filter_types: {
    0: 'message.attempt.failing',
    1: 'message.attempt.exhausted',
  },
})

begin
  result = api_instance.operational_webhook_controller_create(operational_webhook_endpoint_in_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling WebhookEndpointApi->operational_webhook_controller_create: #{e}"
end`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::WebhookEndpointApi.new
id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'

begin
  result = api_instance.operational_webhook_controller_get(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling WebhookEndpointApi->operational_webhook_controller_get: #{e}"
end`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'put') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::WebhookEndpointApi.new
id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'
operational_webhook_endpoint_update_dto = Solifyn::OperationalWebhookEndpointUpdateDto.new({
  url: 'https://example.com/new-operational-webhook',
  disabled: false,
})

begin
  result = api_instance.operational_webhook_controller_update(id, operational_webhook_endpoint_update_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling WebhookEndpointApi->operational_webhook_controller_update: #{e}"
end`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'delete') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::WebhookEndpointApi.new
id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'

begin
  api_instance.operational_webhook_controller_delete(id)
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling WebhookEndpointApi->operational_webhook_controller_delete: #{e}"
end`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::WebhookEndpointApi.new
id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'

begin
  result = api_instance.operational_webhook_controller_get_headers(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling WebhookEndpointApi->operational_webhook_controller_get_headers: #{e}"
end`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'put') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::WebhookEndpointApi.new
id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'
operational_webhook_endpoint_headers_in_dto = Solifyn::OperationalWebhookEndpointHeadersInDto.new({
  headers: {
    X-Custom-Header: 'CustomValue',
  },
})

begin
  result = api_instance.operational_webhook_controller_update_headers(id, operational_webhook_endpoint_headers_in_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling WebhookEndpointApi->operational_webhook_controller_update_headers: #{e}"
end`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::WebhookEndpointApi.new
id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'

begin
  result = api_instance.operational_webhook_controller_get_secret(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling WebhookEndpointApi->operational_webhook_controller_get_secret: #{e}"
end`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret/rotate' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::WebhookEndpointApi.new
id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2'

begin
  result = api_instance.operational_webhook_controller_rotate_secret(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling WebhookEndpointApi->operational_webhook_controller_rotate_secret: #{e}"
end`
        );
    }

    if (norm === '/v1/transactions/disputes' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DisputesApi.new

begin
  result = api_instance.disputes_list()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DisputesApi->disputes_list: #{e}"
end`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DisputesApi.new
id = 'disp_019e56a1...'

begin
  result = api_instance.disputes_get(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DisputesApi->disputes_get: #{e}"
end`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/evidence' && m === 'patch') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DisputesApi.new
id = 'disp_019e56a1...'
dispute_evidence_update = Solifyn::DisputeEvidenceUpdate.new({
  customer_name: 'John Doe',
  customer_email: 'customer@example.com',
  activity_log: 'User logged in and downloaded the product file.',
})

begin
  result = api_instance.disputes_update_evidence(id, dispute_evidence_update)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DisputesApi->disputes_update_evidence: #{e}"
end`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/submit' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DisputesApi.new
id = 'disp_019e56a1...'

begin
  result = api_instance.disputes_submit_evidence(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DisputesApi->disputes_submit_evidence: #{e}"
end`
        );
    }

    if (norm === '/v1/refunds' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::RefundsChargebacksApi.new

begin
  result = api_instance.refunds_list()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling RefundsChargebacksApi->refunds_list: #{e}"
end`
        );
    }

    if (norm === '/v1/refunds/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::RefundsChargebacksApi.new
id = 'ref_019e56a1...'

begin
  result = api_instance.refunds_get(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling RefundsChargebacksApi->refunds_get: #{e}"
end`
        );
    }

    if (norm === '/v1/digital-files' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DigitalFileApi.new

begin
  api_instance.digital_file_controller_find_all()
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling DigitalFileApi->digital_file_controller_find_all: #{e}"
end`
        );
    }

    if (norm === '/v1/digital-files' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DigitalFileApi.new
dispute_file_upload = Solifyn::DisputeFileUpload.new({
  name: 'Ebook-Guide.pdf',
  url: 'https://storage.yourdomain.com/ebooks/guide.pdf',
  size: 2048576,
  type: 'application/pdf',
})

begin
  api_instance.digital_file_controller_create(dispute_file_upload)
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling DigitalFileApi->digital_file_controller_create: #{e}"
end`
        );
    }

    if (norm === '/v1/digital-files/{id}' && m === 'delete') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DigitalFileApi.new
id = 'df_019e56a1...'

begin
  api_instance.digital_file_controller_remove(id)
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling DigitalFileApi->digital_file_controller_remove: #{e}"
end`
        );
    }

    if (norm === '/v1/customers' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::CustomersApi.new

begin
  result = api_instance.customers_list()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling CustomersApi->customers_list: #{e}"
end`
        );
    }

    if (norm === '/v1/customers' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::CustomersApi.new
create_customer_dto = Solifyn::CreateCustomerDto.new({
  email: 'customer@example.com',
  name: 'John Doe',
  description: 'VIP customer',
})

begin
  result = api_instance.customers_create(create_customer_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling CustomersApi->customers_create: #{e}"
end`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::CustomersApi.new
id = 'cust_019e56a1...'

begin
  result = api_instance.customers_get(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling CustomersApi->customers_get: #{e}"
end`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'patch') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::CustomersApi.new
id = 'cust_019e56a1...'
update_customer_dto = Solifyn::UpdateCustomerDto.new({
  name: 'Johnathan Doe',
})

begin
  result = api_instance.customers_update(id, update_customer_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling CustomersApi->customers_update: #{e}"
end`
        );
    }

    if (norm === '/v1/customers/{id}/share' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::CustomersApi.new
id = 'cust_019e56a1...'

begin
  result = api_instance.customers_generate_invite(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling CustomersApi->customers_generate_invite: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseApi.new

begin
  result = api_instance.licenses_list()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseApi->licenses_list: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseApi.new
licenses_create_request = Solifyn::LicensesCreateRequest.new({
  product_id: 'prod_019e56a1...',
  customer_id: 'cust_019e56a1...',
  activation_limit: 5,
  expiry_hours: 720,
})

begin
  result = api_instance.licenses_create(licenses_create_request)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseApi->licenses_create: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseApi.new
id = 'lic_019e56a1...'

begin
  result = api_instance.licenses_get(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseApi->licenses_get: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'patch') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseApi.new
id = 'lic_019e56a1...'
licenses_update_request = Solifyn::LicensesUpdateRequest.new({
  activation_limit: 10,
})

begin
  result = api_instance.licenses_update(id, licenses_update_request)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseApi->licenses_update: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses/{id}/toggle' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseApi.new
id = 'lic_019e56a1...'

begin
  result = api_instance.licenses_toggle(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseApi->licenses_toggle: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses/{id}/instances' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseApi.new
id = 'lic_019e56a1...'

begin
  result = api_instance.licenses_get_instances(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseApi->licenses_get_instances: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseApi.new
id = 'lic_019e56a1...'
instance_id = 'inst_019e56a2...'

begin
  result = api_instance.licenses_get_instance(id, instance_id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseApi->licenses_get_instance: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'patch') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseApi.new
id = 'lic_019e56a1...'
instance_id = 'inst_019e56a2...'
update_instance_dto = Solifyn::UpdateInstanceDto.new({
  name: 'Office Laptop',
})

begin
  result = api_instance.licenses_update_instance(id, instance_id, update_instance_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseApi->licenses_update_instance: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseApi.new
id = 'lic_019e56a1...'
instance_id = 'inst_019e56a2...'
licenses_update_instance_post_request = Solifyn::LicensesUpdateInstancePostRequest.new({
  name: 'Office Laptop Post',
})

begin
  result = api_instance.licenses_update_instance_post(id, instance_id, licenses_update_instance_post_request)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseApi->licenses_update_instance_post: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses/instances/{instanceid}' && m === 'delete') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseApi.new
instance_id = 'inst_019e56a2...'

begin
  api_instance.licenses_delete_instance(instance_id)
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseApi->licenses_delete_instance: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses/verify' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseKeysClientApi.new
licenses_verify_request = Solifyn::LicensesVerifyRequest.new({
  product_id: 'prod_019e56a1...',
  key: 'lic_019e56a1...',
})

begin
  result = api_instance.licenses_verify(licenses_verify_request)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseKeysClientApi->licenses_verify: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses/activate' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseKeysClientApi.new
licenses_activate_request = Solifyn::LicensesActivateRequest.new({
  key: 'lic_019e56a1...',
  device_identifier: 'device_mac_019e...',
  name: 'Office Laptop',
})

begin
  result = api_instance.licenses_activate(licenses_activate_request)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseKeysClientApi->licenses_activate: #{e}"
end`
        );
    }

    if (norm === '/v1/licenses/deactivate/{instanceid}' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::LicenseKeysClientApi.new
instance_id = 'inst_019e56a2...'
licenses_deactivate_request = Solifyn::LicensesDeactivateRequest.new({
  key: 'lic_019e56a1...',
})

begin
  result = api_instance.licenses_deactivate(instance_id, licenses_deactivate_request)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling LicenseKeysClientApi->licenses_deactivate: #{e}"
end`
        );
    }

    if (norm === '/v1/github/install' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::GitHubIntegrationApi.new

begin
  api_instance.github_get_install_url()
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling GitHubIntegrationApi->github_get_install_url: #{e}"
end`
        );
    }

    if (norm === '/v1/github/repos' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::GitHubIntegrationApi.new

begin
  result = api_instance.github_list_repos()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling GitHubIntegrationApi->github_list_repos: #{e}"
end`
        );
    }

    if (norm === '/v1/entitlement-grants' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::EntitlementGrantsApi.new

begin
  result = api_instance.entitlement_grants_list()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling EntitlementGrantsApi->entitlement_grants_list: #{e}"
end`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::EntitlementGrantsApi.new
id = 'eg_019e56a1...'

begin
  result = api_instance.entitlement_grants_get(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling EntitlementGrantsApi->entitlement_grants_get: #{e}"
end`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/revoke' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::EntitlementGrantsApi.new
id = 'eg_019e56a1...'

begin
  result = api_instance.entitlement_grants_revoke(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling EntitlementGrantsApi->entitlement_grants_revoke: #{e}"
end`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/retry' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::EntitlementGrantsApi.new
id = 'eg_019e56a1...'

begin
  result = api_instance.entitlement_grants_retry(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling EntitlementGrantsApi->entitlement_grants_retry: #{e}"
end`
        );
    }

    if (norm === '/v1/discord/install' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DiscordIntegrationApi.new

begin
  api_instance.discord_get_install_url()
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling DiscordIntegrationApi->discord_get_install_url: #{e}"
end`
        );
    }

    if (norm === '/v1/discord/roles' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::DiscordIntegrationApi.new

begin
  result = api_instance.discord_list_roles()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling DiscordIntegrationApi->discord_list_roles: #{e}"
end`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'post') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::FramerIntegrationApi.new
create_framer_template_dto = Solifyn::CreateFramerTemplateDto.new({
  name: 'Portfolio Template',
  remix_link: 'https://framer.com/projects/portfolio-abc',
  description: 'Premium dark-mode portfolio design.',
})

begin
  result = api_instance.framer_controller_create(create_framer_template_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling FramerIntegrationApi->framer_controller_create: #{e}"
end`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::FramerIntegrationApi.new

begin
  result = api_instance.framer_controller_list()
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling FramerIntegrationApi->framer_controller_list: #{e}"
end`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'get') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::FramerIntegrationApi.new
id = 'tmpl_019e56a1...'

begin
  result = api_instance.framer_controller_get(id)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling FramerIntegrationApi->framer_controller_get: #{e}"
end`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'put') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::FramerIntegrationApi.new
id = 'tmpl_019e56a1...'
update_framer_template_dto = Solifyn::UpdateFramerTemplateDto.new({
  name: 'Portfolio Template V2',
})

begin
  result = api_instance.framer_controller_update(id, update_framer_template_dto)
  p result
rescue Solifyn::ApiError => e
  puts "Exception when calling FramerIntegrationApi->framer_controller_update: #{e}"
end`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'delete') {
        return buildSamples(
`require 'solifyn'

Solifyn.configure do |config|
  config.access_token = 'your_private_api_key_here'
  config.host = 'localhost:8000'
end

api_instance = Solifyn::FramerIntegrationApi.new
id = 'tmpl_019e56a1...'

begin
  api_instance.framer_controller_delete(id)
  puts "Request executed successfully"
rescue Solifyn::ApiError => e
  puts "Exception when calling FramerIntegrationApi->framer_controller_delete: #{e}"
end`
        );
    }

    return null;
}
