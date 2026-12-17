function buildSamples(goSource: string) {
    return [
        {
            lang: 'go',
            label: 'Go SDK',
            source: goSource,
        }
    ];
}

export default function getCodeSamples(pathKey: string, method: string): any[] | null {
    const norm = (pathKey.endsWith('/') ? pathKey.slice(0, -1) : pathKey).toLowerCase();
    const m = method.toLowerCase();

    if (norm === '/v1/checkout/create' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
createCheckoutDto := *solifyn.NewCreateCheckoutDto("prod_7oQUIde...")
createCheckoutDto.SetQuantity(1)
createCheckoutDto.SetCustomerEmail("customer@example.com")
createCheckoutDto.SetCustomFields(map[string]interface{}{
            "userId": "user_9983",
        })

resp, r, err := apiClient.CheckoutAPI.CheckoutCreate(auth).CreateCheckoutDto(createCheckoutDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`CheckoutAPI.CheckoutCreate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/checkout/session/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "sess_019e56a1..."

resp, r, err := apiClient.CheckoutAPI.CheckoutGetSession(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`CheckoutAPI.CheckoutGetSession\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/subscriptions' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.SubscriptionsAPI.SubscriptionsList(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`SubscriptionsAPI.SubscriptionsList\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/subscriptions/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "sub_019e56a1..."

resp, r, err := apiClient.SubscriptionsAPI.SubscriptionsGet(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`SubscriptionsAPI.SubscriptionsGet\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/subscriptions/{subscriptionid}/{action}' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
subscriptionId := "sub_019e56a1..."
action := "cancel"
subscriptionAction := *solifyn.NewSubscriptionAction()
subscriptionAction.SetSeatAdjustment(map[string]interface{}{
            "seats": "2",
            "action": "add",
        })

resp, r, err := apiClient.SubscriptionsAPI.SubscriptionsAction(auth, subscriptionId, action).SubscriptionAction(subscriptionAction).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`SubscriptionsAPI.SubscriptionsAction\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.ProductsAPI.ProductsList(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductsAPI.ProductsList\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
productCreate := *solifyn.NewProductCreate()
productCreate.SetName("Premium SaaS Plan")
productCreate.SetPrice(49.99)
productCreate.SetCurrency("usd")
productCreate.SetTaxCategory("saas")
productCreate.SetPricingType("renewal")
productCreate.SetBillingPeriod(30)

resp, r, err := apiClient.ProductsAPI.ProductsCreate(auth).ProductCreate(productCreate).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductsAPI.ProductsCreate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "prod_019e56a1..."

resp, r, err := apiClient.ProductsAPI.ProductsGet(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductsAPI.ProductsGet\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'patch') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "prod_019e56a1..."
productUpdate := *solifyn.NewProductUpdate()
productUpdate.SetName("Updated Product Name")
productUpdate.SetPrice(59.99)

resp, r, err := apiClient.ProductsAPI.ProductsUpdate(auth, id).ProductUpdate(productUpdate).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductsAPI.ProductsUpdate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products/{id}' && m === 'delete') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "prod_019e56a1..."

resp, r, err := apiClient.ProductsAPI.ProductsArchive(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductsAPI.ProductsArchive\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products/{id}/unarchive' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "prod_019e56a1..."

resp, r, err := apiClient.ProductsAPI.ProductsUnarchive(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductsAPI.ProductsUnarchive\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products/all-addons/list' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.ProductAddOnsAPI.ProductsListAllAddons(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductAddOnsAPI.ProductsListAllAddons\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "prod_019e56a1..."

resp, r, err := apiClient.ProductAddOnsAPI.ProductsListAddons(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductAddOnsAPI.ProductsListAddons\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products/{id}/addons' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "prod_019e56a1..."
addonCreate := *solifyn.NewAddonCreate("prod_019e56a1...")
addonCreate.SetMinQuantity(1)
addonCreate.SetMaxQuantity(10)
addonCreate.SetPriceOverride(15)
addonCreate.SetIsSeatAddon(true)

resp, r, err := apiClient.ProductAddOnsAPI.ProductsCreateAddon(auth, id).AddonCreate(addonCreate).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductAddOnsAPI.ProductsCreateAddon\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "prod_019e56a1..."
addonId := "addon_019e56a2..."

resp, r, err := apiClient.ProductAddOnsAPI.ProductsGetAddon(auth, id, addonId).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductAddOnsAPI.ProductsGetAddon\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'patch') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "prod_019e56a1..."
addonId := "addon_019e56a2..."
addonUpdate := *solifyn.NewAddonUpdate()
addonUpdate.SetPriceOverride(18)

resp, r, err := apiClient.ProductAddOnsAPI.ProductsUpdateAddon(auth, id, addonId).AddonUpdate(addonUpdate).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductAddOnsAPI.ProductsUpdateAddon\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'delete') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "prod_019e56a1..."
addonId := "addon_019e56a2..."

_, r, err := apiClient.ProductAddOnsAPI.ProductsDeleteAddon(auth, id, addonId).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`ProductAddOnsAPI.ProductsDeleteAddon\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    if (norm === '/v1/meters' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.MetersAPI.MetersList(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`MetersAPI.MetersList\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/meters' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
createMeterDto := *solifyn.NewCreateMeterDto()
createMeterDto.SetName("API Requests")
createMeterDto.SetEventName("api_request")
createMeterDto.SetAggregationType("count")
createMeterDto.SetDescription("Tracks number of API requests processed")

resp, r, err := apiClient.MetersAPI.MetersCreate(auth).CreateMeterDto(createMeterDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`MetersAPI.MetersCreate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "meter_019e56a1..."

resp, r, err := apiClient.MetersAPI.MetersGet(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`MetersAPI.MetersGet\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/meters/{id}' && m === 'patch') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "meter_019e56a1..."
updateMeterDto := *solifyn.NewUpdateMeterDto()
updateMeterDto.SetName("Production API Requests")

resp, r, err := apiClient.MetersAPI.MetersUpdate(auth, id).UpdateMeterDto(updateMeterDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`MetersAPI.MetersUpdate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/meters/ingest' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
meterIngestRequestDto := *solifyn.NewMeterIngestRequestDto()
meterIngestRequestDto.SetCustomerId("cust_019e56a1...")
meterIngestRequestDto.SetEventName("api_request")
meterIngestRequestDto.SetValue(1)

resp, r, err := apiClient.MetersAPI.EventsIngest(auth).MeterIngestRequestDto(meterIngestRequestDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`MetersAPI.EventsIngest\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/balances' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

_, r, err := apiClient.BalanceAPI.BalanceControllerFindAll(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`BalanceAPI.BalanceControllerFindAll\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    if (norm === '/v1/balances/summary' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.BalanceAPI.BalanceControllerGetSummary(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`BalanceAPI.BalanceControllerGetSummary\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.DeveloperAPI.DeveloperListApiKeys(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DeveloperAPI.DeveloperListApiKeys\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/developer/api-keys' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
createApiKeyDto := *solifyn.NewCreateApiKeyDto()
createApiKeyDto.SetName("Dev Service key")
createApiKeyDto.SetAllowWrite(true)

resp, r, err := apiClient.DeveloperAPI.DeveloperCreateApiKey(auth).CreateApiKeyDto(createApiKeyDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DeveloperAPI.DeveloperCreateApiKey\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/developer/api-keys/{id}' && m === 'delete') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "key_019e56a1..."

_, r, err := apiClient.DeveloperAPI.DeveloperRevokeApiKey(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DeveloperAPI.DeveloperRevokeApiKey\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    if (norm === '/v1/developer/webhooks/app-portal' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.DeveloperAPI.DeveloperGetAppPortal(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DeveloperAPI.DeveloperGetAppPortal\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.DeveloperAPI.DeveloperListWebhooks(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DeveloperAPI.DeveloperListWebhooks\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/developer/webhooks' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
createWebhookEndpointDto := *solifyn.NewCreateWebhookEndpointDto()
createWebhookEndpointDto.SetUrl("https://api.yourdomain.com/webhooks")
createWebhookEndpointDto.SetDescription("Production events webhook")
createWebhookEndpointDto.SetEvents(map[string]interface{}{
            "0": "order.created",
            "1": "subscription.updated",
        })

resp, r, err := apiClient.DeveloperAPI.DeveloperCreateWebhook(auth).CreateWebhookEndpointDto(createWebhookEndpointDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DeveloperAPI.DeveloperCreateWebhook\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'patch') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "web_019e56a1..."
updateWebhookEndpointDto := *solifyn.NewUpdateWebhookEndpointDto()
updateWebhookEndpointDto.SetUrl("https://api.yourdomain.com/new-webhooks")
updateWebhookEndpointDto.SetEvents(map[string]interface{}{
            "0": "order.created",
            "1": "subscription.updated",
            "2": "subscription.cancelled",
        })

resp, r, err := apiClient.DeveloperAPI.DeveloperUpdateWebhook(auth, id).UpdateWebhookEndpointDto(updateWebhookEndpointDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DeveloperAPI.DeveloperUpdateWebhook\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'delete') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "web_019e56a1..."

_, r, err := apiClient.DeveloperAPI.DeveloperDeleteWebhook(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DeveloperAPI.DeveloperDeleteWebhook\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "web_019e56a1..."

resp, r, err := apiClient.DeveloperAPI.DeveloperGetWebhook(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DeveloperAPI.DeveloperGetWebhook\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/developer/webhooks/{id}/deliveries' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "web_019e56a1..."

resp, r, err := apiClient.DeveloperAPI.DeveloperListWebhookDeliveries(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DeveloperAPI.DeveloperListWebhookDeliveries\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.WebhookEndpointAPI.OperationalWebhookControllerList(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`WebhookEndpointAPI.OperationalWebhookControllerList\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
operationalWebhookEndpointInDto := *solifyn.NewOperationalWebhookEndpointInDto()
operationalWebhookEndpointInDto.SetUrl("https://example.com/operational-webhook")
operationalWebhookEndpointInDto.SetDescription("Production operational monitoring endpoint")
operationalWebhookEndpointInDto.SetFilterTypes(map[string]interface{}{
            "0": "message.attempt.failing",
            "1": "message.attempt.exhausted",
        })

resp, r, err := apiClient.WebhookEndpointAPI.OperationalWebhookControllerCreate(auth).OperationalWebhookEndpointInDto(operationalWebhookEndpointInDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`WebhookEndpointAPI.OperationalWebhookControllerCreate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

resp, r, err := apiClient.WebhookEndpointAPI.OperationalWebhookControllerGet(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`WebhookEndpointAPI.OperationalWebhookControllerGet\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'put') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"
operationalWebhookEndpointUpdateDto := *solifyn.NewOperationalWebhookEndpointUpdateDto()
operationalWebhookEndpointUpdateDto.SetUrl("https://example.com/new-operational-webhook")
operationalWebhookEndpointUpdateDto.SetDisabled(false)

resp, r, err := apiClient.WebhookEndpointAPI.OperationalWebhookControllerUpdate(auth, id).OperationalWebhookEndpointUpdateDto(operationalWebhookEndpointUpdateDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`WebhookEndpointAPI.OperationalWebhookControllerUpdate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'delete') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

_, r, err := apiClient.WebhookEndpointAPI.OperationalWebhookControllerDelete(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`WebhookEndpointAPI.OperationalWebhookControllerDelete\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

resp, r, err := apiClient.WebhookEndpointAPI.OperationalWebhookControllerGetHeaders(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`WebhookEndpointAPI.OperationalWebhookControllerGetHeaders\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'put') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"
operationalWebhookEndpointHeadersInDto := *solifyn.NewOperationalWebhookEndpointHeadersInDto()
operationalWebhookEndpointHeadersInDto.SetHeaders(map[string]interface{}{
            "X-Custom-Header": "CustomValue",
        })

resp, r, err := apiClient.WebhookEndpointAPI.OperationalWebhookControllerUpdateHeaders(auth, id).OperationalWebhookEndpointHeadersInDto(operationalWebhookEndpointHeadersInDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`WebhookEndpointAPI.OperationalWebhookControllerUpdateHeaders\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

resp, r, err := apiClient.WebhookEndpointAPI.OperationalWebhookControllerGetSecret(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`WebhookEndpointAPI.OperationalWebhookControllerGetSecret\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/operational-webhook/endpoint/{id}/secret/rotate' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "ep_1srOrx2ZWZBpBUvZwXKQmoEYga2"

resp, r, err := apiClient.WebhookEndpointAPI.OperationalWebhookControllerRotateSecret(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`WebhookEndpointAPI.OperationalWebhookControllerRotateSecret\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/transactions/disputes' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.DisputesAPI.DisputesList(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DisputesAPI.DisputesList\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "disp_019e56a1..."

resp, r, err := apiClient.DisputesAPI.DisputesGet(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DisputesAPI.DisputesGet\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/evidence' && m === 'patch') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "disp_019e56a1..."
disputeEvidenceUpdate := *solifyn.NewDisputeEvidenceUpdate()
disputeEvidenceUpdate.SetCustomerName("John Doe")
disputeEvidenceUpdate.SetCustomerEmail("customer@example.com")
disputeEvidenceUpdate.SetActivityLog("User logged in and downloaded the product file.")

resp, r, err := apiClient.DisputesAPI.DisputesUpdateEvidence(auth, id).DisputeEvidenceUpdate(disputeEvidenceUpdate).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DisputesAPI.DisputesUpdateEvidence\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/transactions/disputes/{id}/submit' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "disp_019e56a1..."

resp, r, err := apiClient.DisputesAPI.DisputesSubmitEvidence(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DisputesAPI.DisputesSubmitEvidence\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/refunds' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.RefundsChargebacksAPI.RefundsList(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`RefundsChargebacksAPI.RefundsList\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/refunds/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "ref_019e56a1..."

resp, r, err := apiClient.RefundsChargebacksAPI.RefundsGet(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`RefundsChargebacksAPI.RefundsGet\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/digital-files' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

_, r, err := apiClient.DigitalFileAPI.DigitalFileControllerFindAll(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DigitalFileAPI.DigitalFileControllerFindAll\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    if (norm === '/v1/digital-files' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
disputeFileUpload := *solifyn.NewDisputeFileUpload()
disputeFileUpload.SetName("Ebook-Guide.pdf")
disputeFileUpload.SetUrl("https://storage.yourdomain.com/ebooks/guide.pdf")
disputeFileUpload.SetSize(2048576)
disputeFileUpload.SetType("application/pdf")

_, r, err := apiClient.DigitalFileAPI.DigitalFileControllerCreate(auth).DisputeFileUpload(disputeFileUpload).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DigitalFileAPI.DigitalFileControllerCreate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    if (norm === '/v1/digital-files/{id}' && m === 'delete') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "df_019e56a1..."

_, r, err := apiClient.DigitalFileAPI.DigitalFileControllerRemove(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DigitalFileAPI.DigitalFileControllerRemove\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    if (norm === '/v1/customers' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.CustomersAPI.CustomersList(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`CustomersAPI.CustomersList\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/customers' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
createCustomerDto := *solifyn.NewCreateCustomerDto()
createCustomerDto.SetEmail("customer@example.com")
createCustomerDto.SetName("John Doe")
createCustomerDto.SetDescription("VIP customer")

resp, r, err := apiClient.CustomersAPI.CustomersCreate(auth).CreateCustomerDto(createCustomerDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`CustomersAPI.CustomersCreate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "cust_019e56a1..."

resp, r, err := apiClient.CustomersAPI.CustomersGet(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`CustomersAPI.CustomersGet\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/customers/{id}' && m === 'patch') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "cust_019e56a1..."
updateCustomerDto := *solifyn.NewUpdateCustomerDto()
updateCustomerDto.SetName("Johnathan Doe")

resp, r, err := apiClient.CustomersAPI.CustomersUpdate(auth, id).UpdateCustomerDto(updateCustomerDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`CustomersAPI.CustomersUpdate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/customers/{id}/share' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "cust_019e56a1..."

resp, r, err := apiClient.CustomersAPI.CustomersGenerateInvite(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`CustomersAPI.CustomersGenerateInvite\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.LicenseAPI.LicensesList(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseAPI.LicensesList\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
licensesCreateRequest := *solifyn.NewLicensesCreateRequest("prod_019e56a1...")
licensesCreateRequest.SetCustomerId("cust_019e56a1...")
licensesCreateRequest.SetActivationLimit(5)
licensesCreateRequest.SetExpiryHours(720)

resp, r, err := apiClient.LicenseAPI.LicensesCreate(auth).LicensesCreateRequest(licensesCreateRequest).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseAPI.LicensesCreate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "lic_019e56a1..."

resp, r, err := apiClient.LicenseAPI.LicensesGet(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseAPI.LicensesGet\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses/{id}' && m === 'patch') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "lic_019e56a1..."
licensesUpdateRequest := *solifyn.NewLicensesUpdateRequest()
licensesUpdateRequest.SetActivationLimit(10)

resp, r, err := apiClient.LicenseAPI.LicensesUpdate(auth, id).LicensesUpdateRequest(licensesUpdateRequest).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseAPI.LicensesUpdate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses/{id}/toggle' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "lic_019e56a1..."

resp, r, err := apiClient.LicenseAPI.LicensesToggle(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseAPI.LicensesToggle\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses/{id}/instances' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "lic_019e56a1..."

resp, r, err := apiClient.LicenseAPI.LicensesGetInstances(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseAPI.LicensesGetInstances\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "lic_019e56a1..."
instanceId := "inst_019e56a2..."

resp, r, err := apiClient.LicenseAPI.LicensesGetInstance(auth, id, instanceId).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseAPI.LicensesGetInstance\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'patch') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "lic_019e56a1..."
instanceId := "inst_019e56a2..."
updateInstanceDto := *solifyn.NewUpdateInstanceDto()
updateInstanceDto.SetName("Office Laptop")

resp, r, err := apiClient.LicenseAPI.LicensesUpdateInstance(auth, id, instanceId).UpdateInstanceDto(updateInstanceDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseAPI.LicensesUpdateInstance\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "lic_019e56a1..."
instanceId := "inst_019e56a2..."
licensesUpdateInstancePostRequest := *solifyn.NewLicensesUpdateInstancePostRequest()
licensesUpdateInstancePostRequest.SetName("Office Laptop Post")

resp, r, err := apiClient.LicenseAPI.LicensesUpdateInstancePost(auth, id, instanceId).LicensesUpdateInstancePostRequest(licensesUpdateInstancePostRequest).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseAPI.LicensesUpdateInstancePost\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses/instances/{instanceid}' && m === 'delete') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
instanceId := "inst_019e56a2..."

_, r, err := apiClient.LicenseAPI.LicensesDeleteInstance(auth, instanceId).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseAPI.LicensesDeleteInstance\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    if (norm === '/v1/licenses/verify' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
licensesVerifyRequest := *solifyn.NewLicensesVerifyRequest("prod_019e56a1...")
licensesVerifyRequest.SetKey("lic_019e56a1...")

resp, r, err := apiClient.LicenseKeysClientAPI.LicensesVerify(auth).LicensesVerifyRequest(licensesVerifyRequest).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseKeysClientAPI.LicensesVerify\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses/activate' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
licensesActivateRequest := *solifyn.NewLicensesActivateRequest()
licensesActivateRequest.SetKey("lic_019e56a1...")
licensesActivateRequest.SetDeviceIdentifier("device_mac_019e...")
licensesActivateRequest.SetName("Office Laptop")

resp, r, err := apiClient.LicenseKeysClientAPI.LicensesActivate(auth).LicensesActivateRequest(licensesActivateRequest).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseKeysClientAPI.LicensesActivate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/licenses/deactivate/{instanceid}' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
instanceId := "inst_019e56a2..."
licensesDeactivateRequest := *solifyn.NewLicensesDeactivateRequest()
licensesDeactivateRequest.SetKey("lic_019e56a1...")

resp, r, err := apiClient.LicenseKeysClientAPI.LicensesDeactivate(auth, instanceId).LicensesDeactivateRequest(licensesDeactivateRequest).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`LicenseKeysClientAPI.LicensesDeactivate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/github/install' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

_, r, err := apiClient.GitHubIntegrationAPI.GithubGetInstallUrl(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`GitHubIntegrationAPI.GithubGetInstallUrl\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    if (norm === '/v1/github/repos' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.GitHubIntegrationAPI.GithubListRepos(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`GitHubIntegrationAPI.GithubListRepos\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/entitlement-grants' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.EntitlementGrantsAPI.EntitlementGrantsList(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`EntitlementGrantsAPI.EntitlementGrantsList\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "eg_019e56a1..."

resp, r, err := apiClient.EntitlementGrantsAPI.EntitlementGrantsGet(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`EntitlementGrantsAPI.EntitlementGrantsGet\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/revoke' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "eg_019e56a1..."

resp, r, err := apiClient.EntitlementGrantsAPI.EntitlementGrantsRevoke(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`EntitlementGrantsAPI.EntitlementGrantsRevoke\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/entitlement-grants/{id}/retry' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "eg_019e56a1..."

resp, r, err := apiClient.EntitlementGrantsAPI.EntitlementGrantsRetry(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`EntitlementGrantsAPI.EntitlementGrantsRetry\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/discord/install' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

_, r, err := apiClient.DiscordIntegrationAPI.DiscordGetInstallUrl(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DiscordIntegrationAPI.DiscordGetInstallUrl\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    if (norm === '/v1/discord/roles' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.DiscordIntegrationAPI.DiscordListRoles(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`DiscordIntegrationAPI.DiscordListRoles\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'post') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
createFramerTemplateDto := *solifyn.NewCreateFramerTemplateDto()
createFramerTemplateDto.SetName("Portfolio Template")
createFramerTemplateDto.SetRemixLink("https://framer.com/projects/portfolio-abc")
createFramerTemplateDto.SetDescription("Premium dark-mode portfolio design.")

resp, r, err := apiClient.FramerIntegrationAPI.FramerControllerCreate(auth).CreateFramerTemplateDto(createFramerTemplateDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`FramerIntegrationAPI.FramerControllerCreate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/framer/templates' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")

resp, r, err := apiClient.FramerIntegrationAPI.FramerControllerList(auth).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`FramerIntegrationAPI.FramerControllerList\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'get') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "tmpl_019e56a1..."

resp, r, err := apiClient.FramerIntegrationAPI.FramerControllerGet(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`FramerIntegrationAPI.FramerControllerGet\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'put') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "tmpl_019e56a1..."
updateFramerTemplateDto := *solifyn.NewUpdateFramerTemplateDto()
updateFramerTemplateDto.SetName("Portfolio Template V2")

resp, r, err := apiClient.FramerIntegrationAPI.FramerControllerUpdate(auth, id).UpdateFramerTemplateDto(updateFramerTemplateDto).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`FramerIntegrationAPI.FramerControllerUpdate\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
fmt.Printf("Response: %v\\n", resp)`
        );
    }

    if (norm === '/v1/framer/templates/{id}' && m === 'delete') {
        return buildSamples(
`import (
    "context"
    "fmt"
    "os"
    solifyn "github.com/solifyn/solifyn-go"
)

configuration := solifyn.NewConfiguration()
apiClient := solifyn.NewAPIClient(configuration)
auth := context.WithValue(context.Background(), solifyn.ContextAccessToken, "your_private_api_key_here")
id := "tmpl_019e56a1..."

_, r, err := apiClient.FramerIntegrationAPI.FramerControllerDelete(auth, id).Execute()
if err != nil {
    fmt.Fprintf(os.Stderr, "Error when calling \`FramerIntegrationAPI.FramerControllerDelete\`: %v\\n", err)
    fmt.Fprintf(os.Stderr, "Full HTTP response: %v\\n", r)
    return
}
_ = r
fmt.Println("Request executed successfully")`
        );
    }

    return null;
}
