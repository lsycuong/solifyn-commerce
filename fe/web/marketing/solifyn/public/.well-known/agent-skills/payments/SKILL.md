---
name: solifyn-payments
description: Exposes functions to create checkout links, validate/activate/deactivate license keys, check customer details, manage subscription products and seat-based add-ons on the Solifyn platform.
url: https://solifyn.com/.well-known/agent-skills/payments/SKILL.md
type: skill-md
---

# Solifyn Payments Agent Skill (SKILL.md)

This skill provides AI agents with instructions and patterns to interact with the Solifyn Payments REST API.

---

## 1. Authentication & Base URL

All requests must target the live API base:
`https://api.solifyn.com`

### Authentication Headers
Authenticate using a standard Bearer Token / API Key in the `Authorization` header:
`Authorization: Bearer YOUR_API_KEY`

> [!NOTE]
> If making requests via user session/JWT, you must also include the business identifier header:
> `x-business-id: YOUR_BUSINESS_ID`
> For Pure API Key requests (`YOUR_API_KEY`), the business context is implicit and the `x-business-id` header should be omitted.

---

## 2. Key Endpoint Registries

### A. License Keys & Client Activation

#### 1. Validate License Key
Check the status of a license key:
- **Endpoint:** `POST /v1/licenses/validate`
- **Payload:**
  ```json
  {
    "key": "SL-XXXX-XXXX-XXXX",
    "incrementUse": true
  }
  ```

#### 2. Activate License Key (Client)
Register a specific client machine/device to a license key:
- **Endpoint:** `POST /v1/download/activate`
- **Payload:**
  ```json
  {
    "key": "SL-XXXX-XXXX-XXXX",
    "hwid": "device_hwid_hash_string"
  }
  ```

#### 3. Deactivate License Key (Client)
Deactivate a registered device:
- **Endpoint:** `POST /v1/download/deactivate`
- **Payload:**
  ```json
  {
    "key": "SL-XXXX-XXXX-XXXX",
    "hwid": "device_hwid_hash_string"
  }
  ```

---

### B. Products & Seat-Based Subscription Add-ons

#### 1. Create Product
- **Endpoint:** `POST /v1/products`
- **Payload:**
  ```json
  {
    "name": "SaaS Premium Suite",
    "description": "Monthly recurring premium features.",
    "price": 4900,
    "currency": "usd",
    "interval": "month"
  }
  ```

#### 2. Manage Add-ons
Add-ons are seat-based integrations configured inside the parent product's `metadata.addons` JSON field:
- **Create Add-on:** `POST /v1/products/:id/addons`
- **Payload:**
  ```json
  {
    "productId": "prod_addon_seat_456",
    "minQuantity": 1,
    "maxQuantity": 10,
    "priceOverride": 15.00,
    "isSeatAddon": true
  }
  ```

---

### C. Checkout Links

Create a one-click checkout link for customers:
- **Endpoint:** `POST /v1/checkout-links`
- **Payload:**
  ```json
  {
    "productId": "prod_parent_123",
    "allowDiscountCodes": true,
    "redirectUrl": "https://yoursite.com/success",
    "customFields": {
      "selectedAddons": [
        {
          "productId": "prod_addon_seat_456",
          "quantity": 5
        }
      ]
    }
  }
  ```
- **Response:**
  ```json
  {
    "id": "chk_link_9981",
    "url": "https://checkout.solifyn.com/chk_link_9981"
  }
  ```
