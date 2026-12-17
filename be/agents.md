# AI Agent Handover Guide — Backend Refactoring & OpenAPI Generation

Welcome, Agent! This document summarizes the project context, technical architecture, recent accomplishments, and immediate next steps for you to seamlessly continue refactoring the backend codebase.

---

## 1. Project Overview & Objective
The project is a premium Payment & Subscription platform. The backend is built with **NestJS**, **Prisma ORM**, and **@nestjs/swagger**. 
The main objective is to refactor all backend endpoints to generate a 100% compliant, rich, and interactive **OpenAPI YAML specification** matching the Speakeasy/Polar-reference model in order to successfully render interactive API documentation pages on the frontend.

The sidebar displays the core APIs in the documentation page:
fe\web\docs\api-reference
[docs.json#L206-462](textBlock;file:///f%3A/xampp/htdocs_payment/fe/web/docs/docs.json#L206-462) 

---

## 2. Completed Work & Progress
We have completed the refactoring of **nine major backend modules** with strong validation DTOs, strict Swagger decorator annotations, and highly detailed response models:
1. **Products** (fully enriched, custom response schemas & examples)
2. **Licenses** (separated into administrative `License Keys` and public `License Keys (Client)`)
3. **Discounts** (fully documented list-level query parameters and response schemas)
4. **Checkout-Links** (fully documented list-level query parameters and response schemas)
5. **Customers** (fully documented list-level query parameters and response schemas)
6. **Collections** (fully documented list-level query parameters and response schemas)
7. **Subscription Add-ons** (fully validated seat-based & recurring add-ons configured inside product metadata, integrated into checkout flows and webhook fulfillment)

---

## 3. Core Architectural Guards & Mechanics

### JWT vs. API Key Authentication & Context Isolation
*   **Guard Coordination:** `JwtOrApiKeyGuard` handles bearer credential verification. 
    *   If using an **API Key** (`YOUR_API_KEY` tokens), it automatically looks up the owning business context in the database and injects it into the request header.
    *   If using a **JWT** (frontend login session), it strictly requires the header `x-business-id`.
*   **Business Context Guard:** `BusinessGuard` in [business.guard.ts](file:///f:/xampp/htdocs_payment/be/src/auth/business.guard.ts) isolates data contexts:
    *   If `x-business-id` is missing during JWT session requests, it rejects with a `400 Bad Request` to prevent cross-business context pollution.
    *   If an API key request is active, it relies on the automatically resolved business context.
*   **Performance & Caching Architecture (Critical for Scaling):** Resolving the API Key directly from the database on every single API request will lead to database bottlenecking under high concurrent traffic. **Strict caching (such as Redis or NestJS CacheManager)** must be applied to cache the resolution of `YOUR_API_KEY` to `businessId` with an appropriate TTL, ensuring sub-millisecond execution.

---

## 4. Built-In OpenAPI Generation Tool & Modular Architecture
We built an automatic, modular OpenAPI compilation pipeline:
* **Command to Run:** 
  ```bash
  npm run build:openapi
  ```
* **Modular Pipeline Design:**
  To keep code neat, maintainable, and readable, the generator has been split into independent processors inside `be/src/scripts/openapi/`:
  1. [`operation-id-map.ts`](file:///f:/xampp/htdocs_payment/be/src/scripts/openapi/operation-id-map.ts) — Stores custom endpoint mapping configurations to Polar-style operationIds.
  2. [`license-download-processor.ts`](file:///f:/xampp/htdocs_payment/be/src/scripts/openapi/license-download-processor.ts) — Manages detailed client activations, deactivations, inlining schemas, and formatting.
  3. [`product-discount-processor.ts`](file:///f:/xampp/htdocs_payment/be/src/scripts/openapi/product-discount-processor.ts) — Performs premium schema renaming, lists, and wrapper schema removal.
  4. [`generate-openapi.ts`](file:///f:/xampp/htdocs_payment/be/src/scripts/generate-openapi.ts) — Serves as the clean orchestrator (under 160 lines) executing the pipeline.

* **Operation ID Decorator Encapsulation (Anti-Bottleneck Pattern):** The old manual centralized mapping dictionary (`operation-id-map.ts`) has been **completely deleted** because it was highly prone to merge conflicts and omissions as the project scales.
  * **Strict Rule:** You MUST NOT try to recreate or look for a central operation mapping file. Instead, instruct the compiler to inherit custom method-level operationIds directly by using NestJS Swagger's native `operationId` property directly within `@ApiOperation` on your controllers!
  * **Example:**
    ```typescript
    @ApiOperation({ operationId: 'products:create', summary: 'Create Product' })
    ```
    This perfectly encapsulates the API specification inside the controller method itself and scales infinitely without centralized dictionary bottlenecks.

---

## 5. Next Steps & Style Guidelines for You (Instructions)

When refactoring the remaining backend modules (such as **Payout**, **Payment**, **Balance**, **Dispute**, **Developer**, **Community**, etc.):

### Style Rules for OpenAPI Schema Alignment:
1. **Bearer Format Naming:** Standard API Key bearer examples should always use `YOUR_API_KEY`
2. **UUID to ID Nomenclature Transformation:** All human-facing descriptions, examples, and summaries should avoid the word `UUID` and instead use `ID` (e.g. "The product ID" rather than "The product UUID"). Keep the technical schema `format: 'uuid'` completely intact to enable strict SDK validation.
3. **No Redundant `x-business-id` Parameters:** For endpoints accessed via API Keys (client-facing endpoints like `/download/...` or administrative operations using standard ApiKeyAuth), `x-business-id` must be omitted from parameters entirely as business context is already implicit.
4. **Request Body Inlining:** For public client-facing requests, request body schemas must be fully inlined in the OpenAPI document using programmatic modifications in the processor script rather than linking to raw NestJS DTO class names (to align perfectly with Polar/Speakeasy specifications).
5. **Rigorous Security Constraints in DTOs:** Never rely solely on `@IsString()` or `@IsNotEmpty()`. To prevent Denial of Service (DoS) attacks via massive payloads or malformed inputs, always enforce constraints such as `@MaxLength()`, `@MinLength()`, or `@Matches()` (Regex validation for specific formats like alphanumeric keys).
6. **Rate Limiting (NestJS Throttler):** Public client-facing endpoints (like `/v1/download/verify` or `/v1/download/activate`) are prone to brute-forcing. Ensure a strict `@SkipThrottle()` or custom `@Throttle({ default: { limit: 10, ttl: 60000 } })` rate limit is actively applied to prevent denial of service and resource exhaustion.

### Step A: Standardize Validation DTOs
Ensure that every incoming request payload is validated using `class-validator` and documented using `@ApiProperty`:
```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, Matches } from 'class-validator';

export class CreateExampleDto {
  @ApiProperty({ description: 'A helpful description', example: 'value' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  field: string;
}
```

### Step B: Create a Detailed Response DTO
To ensure that OpenAPI displays the structural properties, line-by-line comments, and realistic examples for response objects, **always create a dedicated response DTO**:
1. Name it `example-response.dto.ts` under your module's `dto` directory.
2. Annotate all fields with `@ApiProperty` containing rich descriptions and examples matching standard specifications.
3. Import this response DTO in the controller and link it to the endpoint using:
   ```typescript
   @ApiResponse({ status: 200, type: ExampleResponseDto, description: 'Details retrieved successfully.' })
   ```
   *(Or `type: [ExampleResponseDto]` if returning an array list).*

### Step C: Update the Controller Decorators
Add all required decorators on the endpoint handlers:
* `@ApiOperation({ summary: '...', operationId: '...' })` for clear, encapsulated actions.
* `@ApiHeader({ name: 'x-business-id', description: '...', required: false })` if the action scopes to a session/JWT context (but omit for pure API key actions).
* `@ApiQuery({ name: '...', description: '...', required: false, type: ... })` for any list filters.

### Step D: Build & Regenerate
Once you finish refactoring a module, run these commands to compile and verify:
```bash
npm run build
npm run build:openapi
```

Good luck! Maintain high-end aesthetics, keep code clean, and ensure types are 100% precise.

---

## 6. Subscription Add-ons & Seat-Based Billing API Design

Subscription add-ons do not use dedicated database models. Instead, they are stored directly inside the parent product's `metadata.addons` JSON array. We have implemented a dedicated **Add-on module** (`be/src/addon`) that exposes REST endpoints for managing these configurations programmatically under `/products/:id/addons` paths, which is evaluated dynamically during the checkout flow:

### 1. Schema Configuration (`metadata.addons`)
Add-ons are stored within the parent subscription product's `metadata` JSON field as an array under the key `addons`.
Each addon entry in the array has the following structure:
```json
{
  "productId": "string",
  "minQuantity": 0,
  "maxQuantity": 10,
  "priceOverride": 15.00,
  "isSeatAddon": true
}
```

### 2. API Operations Map

* **Create Add-on**:
  To attach a new add-on configuration to a product, perform a `POST` request to `/products/:id/addons`:
  ```http
  POST /products/prod_parent_123/addons
  Content-Type: application/json
  
  {
    "productId": "prod_addon_seat_456",
    "minQuantity": 1,
    "maxQuantity": 10,
    "priceOverride": 15.00,
    "isSeatAddon": true
  }
  ```
  
* **Retrieve Add-on**:
  To retrieve a specific add-on configuration of a product, perform a `GET` request to `/products/:id/addons/:addonId`.
  
* **List Add-ons**:
  To retrieve all add-on configurations attached to a product, perform a `GET` request to `/products/:id/addons`.
  
* **Update Add-on**:
  To update an existing add-on configuration of a product, perform a `PATCH` request to `/products/:id/addons/:addonId`:
  ```http
  PATCH /products/prod_parent_123/addons/prod_addon_seat_456
  Content-Type: application/json
  
  {
    "minQuantity": 2,
    "priceOverride": 12.00
  }
  ```

* **Delete Add-on**:
  To remove an add-on configuration from a product, perform a `DELETE` request to `/products/:id/addons/:addonId`.
  
* **Checkout with Add-ons (Price Previews & Checkout Sessions)**:
  During checkout, the selected addon quantities are passed inside the `customFields.selectedAddons` payload:
  ```http
  POST /checkout
  Content-Type: application/json
  
  {
    "productId": "prod_parent_123",
    "quantity": 1,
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
  The backend validations automatically enforce:
  1. Quantity boundary checks (`quantity >= minQuantity` and `quantity <= maxQuantity`).
  2. Billing frequency matching (subscription addons must match the main subscription's billing period).
  3. Safe price updates (adding overridden or base addon prices to the subtotal before discount codes are applied).

---

## 7. Operational Webhooks Architecture

Our platform uses **Svix** as the webhook engine. While standard customer webhooks are isolated at the Svix Application level per business, Svix's native operational webhooks (which alert when standard webhooks fail or endpoints get disabled) are organization-wide.

To support business-level operational webhooks:
1. **Receive:** All Svix operational webhooks are received at `/webhook/svix` and signature-verified using `SVIX_OPERATIONAL_WEBHOOK_SECRET`.
2. **Resolve:** The incoming payload's `appUid` maps directly to the local `businessId`. If the payload is missing `appUid` but has `endpointId`, we resolve the `businessId` by querying `WebhookEndpoint` in our database.
3. **Dispatch:** We lookup all active operational webhook endpoints for that business in the `operational_webhook_endpoints` table, sign the payload using their endpoint-specific signing secret (following the standard Svix HMAC-SHA256 signature scheme in the `svix-signature` header), and post it asynchronously to their configured URL.
4. **Log:** All operational webhook deliveries are logged locally in `operational_webhook_deliveries` to provide full auditing and delivery state history.

### Endpoints (CRUD, Headers, Secret Management):
All operational webhook endpoints are protected using `@UseGuards(JwtOrApiKeyGuard, BusinessGuard)` under `/v1/operational-webhook/endpoint`:
* `GET /` - List all endpoints.
* `POST /` - Create a new endpoint (generates a unique `whsec_` secret if not provided).
* `GET /:id` - Get details of a specific endpoint.
* `PUT /:id` - Update endpoint URL, description, active filters, or throttle rate.
* `DELETE /:id` - Delete an endpoint.
* `GET /:id/headers` - Get configured custom headers (masks sensitive values).
* `PUT /:id/headers` - Save custom headers (stored in endpoint metadata).
* `GET /:id/secret` - Retrieve the active signing secret.
* `POST /:id/secret/rotate` - Rotate the signing secret.

---

## 8. VPS Infrastructure Context & Zero-Downtime Deployment Guidelines

### VPS 1: Live API (api.solifyn.com)
- **IP**: 14.225.192.165 | **User**: root | **Port**: 22
- **Source Code Path**: `/www/wwwroot/api.solifyn.com/solifyn-server/`
- **Deployment Stack**: NestJS in Docker (docker-compose)
- **Running Containers**: `solifyn-nginx` (:8000→80), `solifyn-server-app-21`, `solifyn-postgres` (:5433), `solifyn-redis` (:6380)
- **Environment**: `NODE_ENV=production` | Whop Live API (`api.whop.com`)
- **Other PM2 Processes**: `sub-domain` (storefronts), `test-sub-domain`
- *Note: Do NOT run the dashboard on VPS 1.*

### VPS 2: Sandbox API + Dashboard (14.225.205.210)
- **IP**: 14.225.205.210 | **User**: root | **Port**: 22
- **Sandbox API Source**: `/www/wwwroot/sanbox-api.solifyn.com/server/`
- **Dashboard Source**: `/www/wwwroot/app.solifyn.com/app/` (Next.js managed by PM2)
- **Dashboard Git Remote**: `https://github.com/solifyn/app` (branch: `main`)
- **Containers**: `solifyn-nginx`, `server-app-1`, `solifyn-postgres` (:5433), `solifyn-redis` (:6380)
- **Environment**: `NODE_ENV=production` | Whop Sandbox API (`sandbox-api.whop.com`)
- **PM2**: `solifyn-dashboard` (cluster of 4 instances, port 3000)
- **Dashboard .env**:
  - `NEXT_PUBLIC_API_URL_LIVE=https://api.solifyn.com`
  - `NEXT_PUBLIC_API_URL_TEST=https://sandbox-api.solifyn.com`

---

### Zero-Downtime Update Guidelines

To update the system and run database changes without interrupting current active users or causing site downtime, always execute these procedures:

#### A. Environment Variables Setup
When introducing new env vars (like `PLATFORM_TICKET_BUSINESS_ID` or its frontend counterparts):
1. **Always edit `.env` files first** on the respective server before building or pulling the code.
   - For backend/Docker: update the `.env` file in the source directory.
   - For next.js dashboard: update `/www/wwwroot/app.solifyn.com/app/.env` (on VPS 2).
2. For Frontend ticket features, add:
   - `NEXT_PUBLIC_PLATFORM_TICKET_BUSINESS_ID_LIVE=019ed52f-d93a-761d-b35d-db98828f89bd`
   - `NEXT_PUBLIC_PLATFORM_TICKET_BUSINESS_ID_TEST=019e9567-1f88-70d8-a267-3de499207c48`
3. For Backend ticket features, add:
   - `PLATFORM_TICKET_BUSINESS_ID=019ed52f-d93a-761d-b35d-db98828f89bd` (on VPS 1)
   - `PLATFORM_TICKET_BUSINESS_ID=019e9567-1f88-70d8-a267-3de499207c48` (on VPS 2)

#### B. Safe Database Migration (`prisma db push`)
- **Never run destructive migrations during peak hours.**
- If schema changes involve dropping columns or tables (warnings like "There might be data loss"), check twice if that data is no longer needed.
- Run `npx prisma db push` or `npx prisma db push --accept-data-loss` (if data loss is expected and safe) locally or via the deployment pipeline to update the database schema.
- Re-generate the client with `npx prisma generate`.

#### C. Backend Deployment
- Since the backend is running inside Docker containers using `docker-compose`, always build and recreate containers cleanly:
  ```bash
  cd /www/wwwroot/[api|sanbox-api].solifyn.com/server
  docker-compose down
  docker-compose up -d --build
  ```

#### D. Dashboard Deployment (VPS 2)
- Pull code from Github and rebuild:
  ```bash
  cd /www/wwwroot/app.solifyn.com/app
  git pull origin main
  npm run build
  ```
- **Zero-Downtime reload with PM2**:
  Use `pm2 reload` instead of `pm2 restart` to perform a rolling restart of cluster instances, ensuring at least some instances are always handling requests:
  ```bash
  pm2 reload solifyn-dashboard
  ```
- If you hit an `EADDRINUSE` port 3000 port conflict during reload, clean up the stale ports before reloading:
  ```bash
  fuser -k 3000/tcp
  pm2 reload solifyn-dashboard
  ```
