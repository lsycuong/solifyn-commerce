function buildSamples(phpSource: string) {
    return [
        {
            lang: 'php',
            label: 'PHP SDK',
            source: phpSource,
        }
    ];
}

export default function getCodeSamples(pathKey: string, method: string): any[] | null {
    const norm = (pathKey.endsWith('/') ? pathKey.slice(0, -1) : pathKey).toLowerCase();
    const m = method.toLowerCase();

    if (norm === '/v1/checkout/create' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\CheckoutApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\CreateCheckoutDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new CheckoutApi(
    new Client(),
    $config
);
$create_checkout_dto = new CreateCheckoutDto();
$create_checkout_dto->setProductId('prod_7oQUIde...');
$create_checkout_dto->setQuantity(1);
$create_checkout_dto->setCustomerEmail('customer@example.com');
$create_checkout_dto->setCustomFields([
        'userId' => 'user_9983',
    ]);

try {
    $result = $apiInstance->checkoutCreate($create_checkout_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling CheckoutApi->checkoutCreate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/checkout/session/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\CheckoutApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new CheckoutApi(
    new Client(),
    $config
);
$id = 'sess_019e56a1...';

try {
    $result = $apiInstance->checkoutGetSession($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling CheckoutApi->checkoutGetSession: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/subscriptions' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\SubscriptionsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new SubscriptionsApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->subscriptionsList();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling SubscriptionsApi->subscriptionsList: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/subscriptions/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\SubscriptionsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new SubscriptionsApi(
    new Client(),
    $config
);
$id = 'sub_019e56a1...';

try {
    $result = $apiInstance->subscriptionsGet($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling SubscriptionsApi->subscriptionsGet: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/subscriptions/{subscriptionid}/{action}' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\SubscriptionsApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\SubscriptionAction;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new SubscriptionsApi(
    new Client(),
    $config
);
$subscription_id = 'sub_019e56a1...';
$action = 'cancel';
$subscription_action = new SubscriptionAction();
$subscription_action->setSeatAdjustment([
        'seats' => '2',
        'action' => 'add',
    ]);

try {
    $result = $apiInstance->subscriptionsAction($subscription_id, $action, $subscription_action);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling SubscriptionsApi->subscriptionsAction: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductsApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->productsList();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling ProductsApi->productsList: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductsApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\ProductCreate;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductsApi(
    new Client(),
    $config
);
$product_create = new ProductCreate();
$product_create->setName('Premium SaaS Plan');
$product_create->setPrice(49.99);
$product_create->setCurrency('usd');
$product_create->setTaxCategory('saas');
$product_create->setPricingType('renewal');
$product_create->setBillingPeriod(30);

try {
    $result = $apiInstance->productsCreate($product_create);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling ProductsApi->productsCreate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductsApi(
    new Client(),
    $config
);
$id = 'prod_019e56a1...';

try {
    $result = $apiInstance->productsGet($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling ProductsApi->productsGet: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'patch') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductsApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\ProductUpdate;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductsApi(
    new Client(),
    $config
);
$id = 'prod_019e56a1...';
$product_update = new ProductUpdate();
$product_update->setName('Updated Product Name');
$product_update->setPrice(59.99);

try {
    $result = $apiInstance->productsUpdate($id, $product_update);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling ProductsApi->productsUpdate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'delete') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductsApi(
    new Client(),
    $config
);
$id = 'prod_019e56a1...';

try {
    $result = $apiInstance->productsArchive($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling ProductsApi->productsArchive: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products/{id}/unarchive' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductsApi(
    new Client(),
    $config
);
$id = 'prod_019e56a1...';

try {
    $result = $apiInstance->productsUnarchive($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling ProductsApi->productsUnarchive: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products/all-addons/list' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductAddOnsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductAddOnsApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->productsListAllAddons();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling ProductAddOnsApi->productsListAllAddons: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductAddOnsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductAddOnsApi(
    new Client(),
    $config
);
$id = 'prod_019e56a1...';

try {
    $result = $apiInstance->productsListAddons($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling ProductAddOnsApi->productsListAddons: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductAddOnsApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\AddonCreate;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductAddOnsApi(
    new Client(),
    $config
);
$id = 'prod_019e56a1...';
$addon_create = new AddonCreate();
$addon_create->setProductId('prod_019e56a1...');
$addon_create->setMinQuantity(1);
$addon_create->setMaxQuantity(10);
$addon_create->setPriceOverride(15);
$addon_create->setIsSeatAddon(true);

try {
    $result = $apiInstance->productsCreateAddon($id, $addon_create);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling ProductAddOnsApi->productsCreateAddon: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductAddOnsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductAddOnsApi(
    new Client(),
    $config
);
$id = 'prod_019e56a1...';
$addon_id = 'addon_019e56a2...';

try {
    $result = $apiInstance->productsGetAddon($id, $addon_id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling ProductAddOnsApi->productsGetAddon: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'patch') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductAddOnsApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\AddonUpdate;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductAddOnsApi(
    new Client(),
    $config
);
$id = 'prod_019e56a1...';
$addon_id = 'addon_019e56a2...';
$addon_update = new AddonUpdate();
$addon_update->setPriceOverride(18);

try {
    $result = $apiInstance->productsUpdateAddon($id, $addon_id, $addon_update);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling ProductAddOnsApi->productsUpdateAddon: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'delete') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\ProductAddOnsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new ProductAddOnsApi(
    new Client(),
    $config
);
$id = 'prod_019e56a1...';
$addon_id = 'addon_019e56a2...';

try {
    $apiInstance->productsDeleteAddon($id, $addon_id);
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling ProductAddOnsApi->productsDeleteAddon: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/meters' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\MetersApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new MetersApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->metersList();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling MetersApi->metersList: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/meters' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\MetersApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\CreateMeterDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new MetersApi(
    new Client(),
    $config
);
$create_meter_dto = new CreateMeterDto();
$create_meter_dto->setName('API Requests');
$create_meter_dto->setEventName('api_request');
$create_meter_dto->setAggregationType('count');
$create_meter_dto->setDescription('Tracks number of API requests processed');

try {
    $result = $apiInstance->metersCreate($create_meter_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling MetersApi->metersCreate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\MetersApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new MetersApi(
    new Client(),
    $config
);
$id = 'meter_019e56a1...';

try {
    $result = $apiInstance->metersGet($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling MetersApi->metersGet: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'patch') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\MetersApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\UpdateMeterDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new MetersApi(
    new Client(),
    $config
);
$id = 'meter_019e56a1...';
$update_meter_dto = new UpdateMeterDto();
$update_meter_dto->setName('Production API Requests');

try {
    $result = $apiInstance->metersUpdate($id, $update_meter_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling MetersApi->metersUpdate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/meters/ingest' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\MetersApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\MeterIngestRequestDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new MetersApi(
    new Client(),
    $config
);
$meter_ingest_request_dto = new MeterIngestRequestDto();
$meter_ingest_request_dto->setCustomerId('cust_019e56a1...');
$meter_ingest_request_dto->setEventName('api_request');
$meter_ingest_request_dto->setValue(1);

try {
    $result = $apiInstance->eventsIngest($meter_ingest_request_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling MetersApi->eventsIngest: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/balances' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\BalanceApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new BalanceApi(
    new Client(),
    $config
);

try {
    $apiInstance->balanceControllerFindAll();
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling BalanceApi->balanceControllerFindAll: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/balances/summary' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\BalanceApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new BalanceApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->balanceControllerGetSummary();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling BalanceApi->balanceControllerGetSummary: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DeveloperApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DeveloperApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->developerListApiKeys();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DeveloperApi->developerListApiKeys: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DeveloperApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\CreateApiKeyDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DeveloperApi(
    new Client(),
    $config
);
$create_api_key_dto = new CreateApiKeyDto();
$create_api_key_dto->setName('Dev Service key');
$create_api_key_dto->setAllowWrite(true);

try {
    $result = $apiInstance->developerCreateApiKey($create_api_key_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DeveloperApi->developerCreateApiKey: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/developer/api-keys/{id}' && m === 'delete') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DeveloperApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DeveloperApi(
    new Client(),
    $config
);
$id = 'key_019e56a1...';

try {
    $apiInstance->developerRevokeApiKey($id);
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling DeveloperApi->developerRevokeApiKey: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/developer/webhooks/app-portal' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DeveloperApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DeveloperApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->developerGetAppPortal();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DeveloperApi->developerGetAppPortal: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DeveloperApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DeveloperApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->developerListWebhooks();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DeveloperApi->developerListWebhooks: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DeveloperApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\CreateWebhookEndpointDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DeveloperApi(
    new Client(),
    $config
);
$create_webhook_endpoint_dto = new CreateWebhookEndpointDto();
$create_webhook_endpoint_dto->setUrl('https://api.yourdomain.com/webhooks');
$create_webhook_endpoint_dto->setDescription('Production events webhook');
$create_webhook_endpoint_dto->setEvents(['order.created', 'subscription.updated']);

try {
    $result = $apiInstance->developerCreateWebhook($create_webhook_endpoint_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DeveloperApi->developerCreateWebhook: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'patch') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DeveloperApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\UpdateWebhookEndpointDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DeveloperApi(
    new Client(),
    $config
);
$id = 'web_019e56a1...';
$update_webhook_endpoint_dto = new UpdateWebhookEndpointDto();
$update_webhook_endpoint_dto->setUrl('https://api.yourdomain.com/new-webhooks');
$update_webhook_endpoint_dto->setEvents(['order.created', 'subscription.updated', 'subscription.cancelled']);

try {
    $result = $apiInstance->developerUpdateWebhook($id, $update_webhook_endpoint_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DeveloperApi->developerUpdateWebhook: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'delete') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DeveloperApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DeveloperApi(
    new Client(),
    $config
);
$id = 'web_019e56a1...';

try {
    $apiInstance->developerDeleteWebhook($id);
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling DeveloperApi->developerDeleteWebhook: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DeveloperApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DeveloperApi(
    new Client(),
    $config
);
$id = 'web_019e56a1...';

try {
    $result = $apiInstance->developerGetWebhook($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DeveloperApi->developerGetWebhook: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}/deliveries' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DeveloperApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DeveloperApi(
    new Client(),
    $config
);
$id = 'web_019e56a1...';

try {
    $result = $apiInstance->developerListWebhookDeliveries($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DeveloperApi->developerListWebhookDeliveries: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\WebhookEndpointApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new WebhookEndpointApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->operationalWebhookControllerList();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling WebhookEndpointApi->operationalWebhookControllerList: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\WebhookEndpointApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\OperationalWebhookEndpointInDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new WebhookEndpointApi(
    new Client(),
    $config
);
$operational_webhook_endpoint_in_dto = new OperationalWebhookEndpointInDto();
$operational_webhook_endpoint_in_dto->setUrl('https://example.com/operational-webhook');
$operational_webhook_endpoint_in_dto->setDescription('Production operational monitoring endpoint');
$operational_webhook_endpoint_in_dto->setFilterTypes(['message.attempt.failing', 'message.attempt.exhausted']);

try {
    $result = $apiInstance->operationalWebhookControllerCreate($operational_webhook_endpoint_in_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling WebhookEndpointApi->operationalWebhookControllerCreate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\WebhookEndpointApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new WebhookEndpointApi(
    new Client(),
    $config
);
$id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2';

try {
    $result = $apiInstance->operationalWebhookControllerGet($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling WebhookEndpointApi->operationalWebhookControllerGet: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'put') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\WebhookEndpointApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\OperationalWebhookEndpointUpdateDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new WebhookEndpointApi(
    new Client(),
    $config
);
$id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2';
$operational_webhook_endpoint_update_dto = new OperationalWebhookEndpointUpdateDto();
$operational_webhook_endpoint_update_dto->setUrl('https://example.com/new-operational-webhook');
$operational_webhook_endpoint_update_dto->setDisabled(false);

try {
    $result = $apiInstance->operationalWebhookControllerUpdate($id, $operational_webhook_endpoint_update_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling WebhookEndpointApi->operationalWebhookControllerUpdate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'delete') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\WebhookEndpointApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new WebhookEndpointApi(
    new Client(),
    $config
);
$id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2';

try {
    $apiInstance->operationalWebhookControllerDelete($id);
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling WebhookEndpointApi->operationalWebhookControllerDelete: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\WebhookEndpointApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new WebhookEndpointApi(
    new Client(),
    $config
);
$id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2';

try {
    $result = $apiInstance->operationalWebhookControllerGetHeaders($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling WebhookEndpointApi->operationalWebhookControllerGetHeaders: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'put') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\WebhookEndpointApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\OperationalWebhookEndpointHeadersInDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new WebhookEndpointApi(
    new Client(),
    $config
);
$id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2';
$operational_webhook_endpoint_headers_in_dto = new OperationalWebhookEndpointHeadersInDto();
$operational_webhook_endpoint_headers_in_dto->setHeaders([
        'X-Custom-Header' => 'CustomValue',
    ]);

try {
    $result = $apiInstance->operationalWebhookControllerUpdateHeaders($id, $operational_webhook_endpoint_headers_in_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling WebhookEndpointApi->operationalWebhookControllerUpdateHeaders: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\WebhookEndpointApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new WebhookEndpointApi(
    new Client(),
    $config
);
$id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2';

try {
    $result = $apiInstance->operationalWebhookControllerGetSecret($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling WebhookEndpointApi->operationalWebhookControllerGetSecret: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret/rotate' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\WebhookEndpointApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new WebhookEndpointApi(
    new Client(),
    $config
);
$id = 'ep_1srOrx2ZWZBpBUvZwXKQmoEYga2';

try {
    $result = $apiInstance->operationalWebhookControllerRotateSecret($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling WebhookEndpointApi->operationalWebhookControllerRotateSecret: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/transactions/disputes' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DisputesApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DisputesApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->disputesList();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DisputesApi->disputesList: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DisputesApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DisputesApi(
    new Client(),
    $config
);
$id = 'disp_019e56a1...';

try {
    $result = $apiInstance->disputesGet($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DisputesApi->disputesGet: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/evidence' && m === 'patch') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DisputesApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\DisputeEvidenceUpdate;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DisputesApi(
    new Client(),
    $config
);
$id = 'disp_019e56a1...';
$dispute_evidence_update = new DisputeEvidenceUpdate();
$dispute_evidence_update->setCustomerName('John Doe');
$dispute_evidence_update->setCustomerEmail('customer@example.com');
$dispute_evidence_update->setActivityLog('User logged in and downloaded the product file.');

try {
    $result = $apiInstance->disputesUpdateEvidence($id, $dispute_evidence_update);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DisputesApi->disputesUpdateEvidence: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/submit' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DisputesApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DisputesApi(
    new Client(),
    $config
);
$id = 'disp_019e56a1...';

try {
    $result = $apiInstance->disputesSubmitEvidence($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DisputesApi->disputesSubmitEvidence: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/refunds' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\RefundsChargebacksApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new RefundsChargebacksApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->refundsList();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling RefundsChargebacksApi->refundsList: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/refunds/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\RefundsChargebacksApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new RefundsChargebacksApi(
    new Client(),
    $config
);
$id = 'ref_019e56a1...';

try {
    $result = $apiInstance->refundsGet($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling RefundsChargebacksApi->refundsGet: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/digital-files' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DigitalFileApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DigitalFileApi(
    new Client(),
    $config
);

try {
    $apiInstance->digitalFileControllerFindAll();
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling DigitalFileApi->digitalFileControllerFindAll: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/digital-files' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DigitalFileApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\DisputeFileUpload;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DigitalFileApi(
    new Client(),
    $config
);
$dispute_file_upload = new DisputeFileUpload();
$dispute_file_upload->setName('Ebook-Guide.pdf');
$dispute_file_upload->setUrl('https://storage.yourdomain.com/ebooks/guide.pdf');
$dispute_file_upload->setSize(2048576);
$dispute_file_upload->setType('application/pdf');

try {
    $apiInstance->digitalFileControllerCreate($dispute_file_upload);
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling DigitalFileApi->digitalFileControllerCreate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/digital-files/{id}' && m === 'delete') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DigitalFileApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DigitalFileApi(
    new Client(),
    $config
);
$id = 'df_019e56a1...';

try {
    $apiInstance->digitalFileControllerRemove($id);
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling DigitalFileApi->digitalFileControllerRemove: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/customers' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\CustomersApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new CustomersApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->customersList();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling CustomersApi->customersList: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/customers' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\CustomersApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\CreateCustomerDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new CustomersApi(
    new Client(),
    $config
);
$create_customer_dto = new CreateCustomerDto();
$create_customer_dto->setEmail('customer@example.com');
$create_customer_dto->setName('John Doe');
$create_customer_dto->setDescription('VIP customer');

try {
    $result = $apiInstance->customersCreate($create_customer_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling CustomersApi->customersCreate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\CustomersApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new CustomersApi(
    new Client(),
    $config
);
$id = 'cust_019e56a1...';

try {
    $result = $apiInstance->customersGet($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling CustomersApi->customersGet: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'patch') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\CustomersApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\UpdateCustomerDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new CustomersApi(
    new Client(),
    $config
);
$id = 'cust_019e56a1...';
$update_customer_dto = new UpdateCustomerDto();
$update_customer_dto->setName('Johnathan Doe');

try {
    $result = $apiInstance->customersUpdate($id, $update_customer_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling CustomersApi->customersUpdate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/customers/{id}/share' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\CustomersApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new CustomersApi(
    new Client(),
    $config
);
$id = 'cust_019e56a1...';

try {
    $result = $apiInstance->customersGenerateInvite($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling CustomersApi->customersGenerateInvite: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->licensesList();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseApi->licensesList: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\LicensesCreateRequest;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseApi(
    new Client(),
    $config
);
$licenses_create_request = new LicensesCreateRequest();
$licenses_create_request->setProductId('prod_019e56a1...');
$licenses_create_request->setCustomerId('cust_019e56a1...');
$licenses_create_request->setActivationLimit(5);
$licenses_create_request->setExpiryHours(720);

try {
    $result = $apiInstance->licensesCreate($licenses_create_request);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseApi->licensesCreate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseApi(
    new Client(),
    $config
);
$id = 'lic_019e56a1...';

try {
    $result = $apiInstance->licensesGet($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseApi->licensesGet: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'patch') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\LicensesUpdateRequest;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseApi(
    new Client(),
    $config
);
$id = 'lic_019e56a1...';
$licenses_update_request = new LicensesUpdateRequest();
$licenses_update_request->setActivationLimit(10);

try {
    $result = $apiInstance->licensesUpdate($id, $licenses_update_request);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseApi->licensesUpdate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses/{id}/toggle' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseApi(
    new Client(),
    $config
);
$id = 'lic_019e56a1...';

try {
    $result = $apiInstance->licensesToggle($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseApi->licensesToggle: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseApi(
    new Client(),
    $config
);
$id = 'lic_019e56a1...';

try {
    $result = $apiInstance->licensesGetInstances($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseApi->licensesGetInstances: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseApi(
    new Client(),
    $config
);
$id = 'lic_019e56a1...';
$instance_id = 'inst_019e56a2...';

try {
    $result = $apiInstance->licensesGetInstance($id, $instance_id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseApi->licensesGetInstance: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'patch') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\UpdateInstanceDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseApi(
    new Client(),
    $config
);
$id = 'lic_019e56a1...';
$instance_id = 'inst_019e56a2...';
$update_instance_dto = new UpdateInstanceDto();
$update_instance_dto->setName('Office Laptop');

try {
    $result = $apiInstance->licensesUpdateInstance($id, $instance_id, $update_instance_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseApi->licensesUpdateInstance: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\LicensesUpdateInstancePostRequest;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseApi(
    new Client(),
    $config
);
$id = 'lic_019e56a1...';
$instance_id = 'inst_019e56a2...';
$licenses_update_instance_post_request = new LicensesUpdateInstancePostRequest();
$licenses_update_instance_post_request->setName('Office Laptop Post');

try {
    $result = $apiInstance->licensesUpdateInstancePost($id, $instance_id, $licenses_update_instance_post_request);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseApi->licensesUpdateInstancePost: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses/instances/{instanceid}' && m === 'delete') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseApi(
    new Client(),
    $config
);
$instance_id = 'inst_019e56a2...';

try {
    $apiInstance->licensesDeleteInstance($instance_id);
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling LicenseApi->licensesDeleteInstance: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses/verify' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseKeysClientApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\LicensesVerifyRequest;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseKeysClientApi(
    new Client(),
    $config
);
$licenses_verify_request = new LicensesVerifyRequest();
$licenses_verify_request->setProductId('prod_019e56a1...');
$licenses_verify_request->setKey('lic_019e56a1...');

try {
    $result = $apiInstance->licensesVerify($licenses_verify_request);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseKeysClientApi->licensesVerify: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses/activate' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseKeysClientApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\LicensesActivateRequest;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseKeysClientApi(
    new Client(),
    $config
);
$licenses_activate_request = new LicensesActivateRequest();
$licenses_activate_request->setKey('lic_019e56a1...');
$licenses_activate_request->setDeviceIdentifier('device_mac_019e...');
$licenses_activate_request->setName('Office Laptop');

try {
    $result = $apiInstance->licensesActivate($licenses_activate_request);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseKeysClientApi->licensesActivate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/licenses/deactivate/{instanceid}' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\LicenseKeysClientApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\LicensesDeactivateRequest;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new LicenseKeysClientApi(
    new Client(),
    $config
);
$instance_id = 'inst_019e56a2...';
$licenses_deactivate_request = new LicensesDeactivateRequest();
$licenses_deactivate_request->setKey('lic_019e56a1...');

try {
    $result = $apiInstance->licensesDeactivate($instance_id, $licenses_deactivate_request);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling LicenseKeysClientApi->licensesDeactivate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/github/install' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\GitHubIntegrationApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new GitHubIntegrationApi(
    new Client(),
    $config
);

try {
    $apiInstance->githubGetInstallUrl();
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling GitHubIntegrationApi->githubGetInstallUrl: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/github/repos' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\GitHubIntegrationApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new GitHubIntegrationApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->githubListRepos();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling GitHubIntegrationApi->githubListRepos: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/entitlement-grants' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\EntitlementGrantsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new EntitlementGrantsApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->entitlementGrantsList();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling EntitlementGrantsApi->entitlementGrantsList: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\EntitlementGrantsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new EntitlementGrantsApi(
    new Client(),
    $config
);
$id = 'eg_019e56a1...';

try {
    $result = $apiInstance->entitlementGrantsGet($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling EntitlementGrantsApi->entitlementGrantsGet: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/revoke' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\EntitlementGrantsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new EntitlementGrantsApi(
    new Client(),
    $config
);
$id = 'eg_019e56a1...';

try {
    $result = $apiInstance->entitlementGrantsRevoke($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling EntitlementGrantsApi->entitlementGrantsRevoke: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/retry' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\EntitlementGrantsApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new EntitlementGrantsApi(
    new Client(),
    $config
);
$id = 'eg_019e56a1...';

try {
    $result = $apiInstance->entitlementGrantsRetry($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling EntitlementGrantsApi->entitlementGrantsRetry: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/discord/install' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DiscordIntegrationApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DiscordIntegrationApi(
    new Client(),
    $config
);

try {
    $apiInstance->discordGetInstallUrl();
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling DiscordIntegrationApi->discordGetInstallUrl: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/discord/roles' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\DiscordIntegrationApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new DiscordIntegrationApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->discordListRoles();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling DiscordIntegrationApi->discordListRoles: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'post') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\FramerIntegrationApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\CreateFramerTemplateDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new FramerIntegrationApi(
    new Client(),
    $config
);
$create_framer_template_dto = new CreateFramerTemplateDto();
$create_framer_template_dto->setName('Portfolio Template');
$create_framer_template_dto->setRemixLink('https://framer.com/projects/portfolio-abc');
$create_framer_template_dto->setDescription('Premium dark-mode portfolio design.');

try {
    $result = $apiInstance->framerControllerCreate($create_framer_template_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling FramerIntegrationApi->framerControllerCreate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\FramerIntegrationApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new FramerIntegrationApi(
    new Client(),
    $config
);

try {
    $result = $apiInstance->framerControllerList();
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling FramerIntegrationApi->framerControllerList: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'get') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\FramerIntegrationApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new FramerIntegrationApi(
    new Client(),
    $config
);
$id = 'tmpl_019e56a1...';

try {
    $result = $apiInstance->framerControllerGet($id);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling FramerIntegrationApi->framerControllerGet: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'put') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\FramerIntegrationApi;
use GuzzleHttp\\Client;
use Solifyn\\Model\\UpdateFramerTemplateDto;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new FramerIntegrationApi(
    new Client(),
    $config
);
$id = 'tmpl_019e56a1...';
$update_framer_template_dto = new UpdateFramerTemplateDto();
$update_framer_template_dto->setName('Portfolio Template V2');

try {
    $result = $apiInstance->framerControllerUpdate($id, $update_framer_template_dto);
    print_r($result);
} catch (Exception $e) {
    echo 'Exception when calling FramerIntegrationApi->framerControllerUpdate: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'delete') {
        return buildSamples(
`require_once(__DIR__ . '/vendor/autoload.php');

use Solifyn\\Configuration;
use Solifyn\\Api\\FramerIntegrationApi;
use GuzzleHttp\\Client;

$config = Configuration::getDefaultConfiguration()
    ->setAccessToken('your_private_api_key_here');
$apiInstance = new FramerIntegrationApi(
    new Client(),
    $config
);
$id = 'tmpl_019e56a1...';

try {
    $apiInstance->framerControllerDelete($id);
    echo "Executed successfully\\n";
} catch (Exception $e) {
    echo 'Exception when calling FramerIntegrationApi->framerControllerDelete: ', $e->getMessage(), PHP_EOL;
}`
        );
    }

    return null;
}
