# Solifyn Architecture

This document describes the verified runtime architecture, module layout, security boundaries, and operational commands of the Solifyn Payment Platform based on the repository source.

---

## System Overview

Solifyn is structured as a multi-app workspace:

- **`be/` (NestJS 11 API):** Core business logic, Prisma 6 ORM (`PostgreSQL`), Redis caching and BullMQ queues, Whop payment orchestration, Svix webhook dispatch, and Swagger/OpenAPI 3.1.0 compilation (`port 8000` by default).
- **`fe/web/dashboard/` (Next.js 16.2.2):** Merchant Dashboard with `next-intl` (12 locales), subdomain/session middleware, embeddable checkout routes (`/embed/checkout`), and live storefront customizer (`port 3000`).
- **`fe/web/sub-domain/` (Next.js 16.2.2):** Customer-facing dynamic storefronts routed via `[locale]/[subdomain]/[[...path]]` (`port 3002`).
- **`fe/web/docs/` (Mintlify):** Developer documentation and interactive OpenAPI playground backed by `docs.json` and `openapi.yaml` (`port 3010`).
- **`fe/web/marketing/solifyn/` (Next.js 16.2.6 static export):** Marketing landing site (`output: "export"`, `port 3000` default / `3001` when run concurrently).
- **`fe/packages/solifyn-sdk/` (`solifyn`):** Core TypeScript SDK (`tsup` + `vitest`).
- **`fe/packages/solifyn-checkout/` (`@solifyn/checkout`):** Embeddable React checkout component (`tsup` + `vitest`).
- **`sdks/`:** OpenAPI Generator client SDKs (`csharp`, `go`, `java`, `kotlin`, `php`, `python`, `ruby`) compiled from `fe/web/docs/openapi.yaml`.

---

## Backend Module Inventory (`be/src/app.module.ts`)

`AppModule` registers **38** feature modules alongside global `ThrottlerGuard`, `AuditContextInterceptor`, `AllExceptionsFilter`, and `RequestContextMiddleware`:

| Domain | Modules |
| :--- | :--- |
| **Auth & Tenancy** | `AuthModule`, `UserModule`, `BusinessModule`, `BrandModule`, `TeamModule` |
| **Catalog & Pricing** | `ProductModule`, `CollectionModule`, `AddonModule`, `DiscountModule`, `MetersModule` |
| **Checkout & Payments** | `CheckoutModule`, `CheckoutLinkModule`, `PaymentModule`, `RefundModule`, `DisputeModule`, `SubscriptionModule`, `CustomerModule` |
| **Treasury & Payouts** | `BalanceModule`, `PayoutModule`, `BillingModule` |
| **Entitlements & Delivery** | `EntitlementModule`, `LicenseModule`, `DigitalFileModule`, `GithubModule`, `DiscordModule`, `FramerModule` |
| **Webhooks & Developer** | `DeveloperModule`, `WebhookModule`, `WhopModule` |
| **Engagement & Support** | `AffiliateModule`, `PartnerModule`, `CommunityModule`, `ChatModule`, `TicketModule`, `NotificationModule`, `RecoveryModule` |
| **Infrastructure** | `RedisModule`, `MailModule` |

---

## Security & Multi-Tenant Isolation

1. **Prefix & Validation (`be/src/main.ts`):** Incoming `/v1/*` paths are rewritten internally to match NestJS controller routes. Global `ValidationPipe` enforces `transform: true`, `whitelist: true`, and `forbidNonWhitelisted: true`. `helmet` and `cookie-parser` are active globally; Swagger UI (`/api-docs`) is disabled when `NODE_ENV=production`.
2. **Dual Authentication (`JwtOrApiKeyGuard`):**
   - **API Keys (`fyn_` prefix):** Extracted from `Authorization: Bearer ...`, `x-api-key`, or `?api_key=`, hashed with SHA-256, and resolved via Redis (`api_key_hash:<hash>`, 300s TTL) before falling back to PostgreSQL (`prisma.apiKey`). Enforces expiration, `allowWrite` permission on mutations, and strict tenant matching against `x-business-id`.
   - **Session JWT:** Falls back to `passport-jwt` strategy for merchant dashboard cookies/tokens.
3. **Business RBAC (`BusinessGuard`):** Validates `x-business-id`, checks ownership or active `TeamMember` status, and blocks non-`GET` writes for the `viewer` role.
4. **Rate Limiting (`ThrottlerModule`):** Global throttler configured with `default` (`10000` req / `60s`) and `strict` (`5000` req / `60s`; overridden to `20` req / `60s` on `POST /checkout/create`). Webhook receivers use `@SkipThrottle()`.
5. **Webhook Verification (`WebhookController`):**
   - Whop webhooks (`POST /webhook?businessId=...`) require `rawBody` and verify signatures via `whopsdk.webhooks.unwrap(rawBody, { headers })` before enqueueing to BullMQ `webhook-processing`.
   - Svix operational webhooks (`POST /webhook/svix`) verify signatures against `SVIX_OPERATIONAL_WEBHOOK_SECRET`.

---

## Request & Provisioning Flow

```mermaid
flowchart LR
    Client["Dashboard / Storefront / SDK"] -->|"/v1/* (JWT or fyn_ API Key)"| API["NestJS API (:8000)"]
    API -->|"JwtOrApiKeyGuard + BusinessGuard"| Core["Controllers & Services"]
    Core -->|"Cache / Rate Limit"| Redis[("Redis (:6380)")]
    Core -->|"Prisma ORM"| DB[("PostgreSQL (:5433)")]
    Core -->|"Create Session / Charge"| Whop["Whop API"]
    Whop -->|"POST /webhook?businessId=..."| WH["WebhookController (rawBody verify)"]
    WH -->|"Enqueue job"| Queue["BullMQ (webhook-processing / mail-queue)"]
    Queue -->|"Provision"| Ent["Licenses, R2 Files, GitHub, Discord, Framer"]
    Queue -->|"Dispatch events"| Svix["Svix Outbound Webhooks"]
```

---

## Core Endpoints / Commands / Controls

### Core API Endpoints (`be/src/**/*.controller.ts`, accessible directly or via `/v1/*`)

| Surface | Route Prefix | Key Endpoints |
| :--- | :--- | :--- |
| **Root & Upload** | `/` | `GET /` (RBAC guard response), `POST /upload` (JWT, 3 MB max -> R2) |
| **Auth** | `/auth` | `POST /otp/send`, `POST /otp/verify`, `GET /google`, `GET /github`, `PATCH /onboarding`, `POST /login`, `POST /sync-login`, `POST /logout`, `GET /me` |
| **Business & Brand** | `/user` | `GET /businesses`, `POST /business`, `POST /full-business`, `PATCH /theme`, `PATCH /page`, `PATCH /settings`, `POST /brand`, `GET /brands` |
| **Products & Add-ons** | `/products` | `GET /public/:subdomain`, `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id`, `POST /:id/duplicate`, `GET/POST /:id/addons`, `PATCH/DELETE /:id/addons/:addonId` |
| **Collections & Discounts** | `/collections`, `/discounts` | `GET /collections/public/:subdomain`, CRUD `/collections`, `GET /discounts/validate`, CRUD `/discounts` |
| **Checkout & Links** | `/checkout`, `/checkout-links` | `GET /checkout/session/:id`, `GET /checkout/supported-currencies`, `GET /checkout/price-preview`, `POST /checkout/create`, `POST /checkout/collection/create`, `POST /checkout/session`, `POST /checkout/setup-configuration`, CRUD `/checkout-links` |
| **Payments, Refunds, Disputes** | `/payments` (`/orders`), `/refunds`, `/transactions/disputes` | `GET /payments`, `POST /payments/:id/refund`, `GET /payments/:id/invoice`, `GET /refunds`, `GET /transactions/disputes`, `POST /transactions/disputes/:id/submit` |
| **Subscriptions & Meters** | `/subscriptions`, `/meters` | `GET /subscriptions`, `POST /subscriptions/:subscriptionId/:action`, CRUD `/meters`, `POST /meters/ingest`, `GET /meters/:id/quantities` |
| **Licenses & Entitlements** | `/licenses`, `/entitlements`, `/entitlement-grants`, `/framer`, `/github`, `/discord`, `/digital-files` | `POST /licenses/verify`, `POST /licenses/activate`, `POST /licenses/deactivate/:instanceId`, `GET /licenses/download/:productId`, CRUD `/entitlements`, `POST /entitlement-grants/:id/retry`, `POST /entitlement-grants/:id/revoke`, CRUD `/framer/templates`, `GET /framer/remix/:grantId` |
| **Customers & Portal** | `/customers`, `/refund-requests` | CRUD `/customers`, `GET /customers/customer-portal/:token`, `POST /customers/customer-portal/login-request`, `POST /customers/customer-portal/login-verify`, `POST /customers/customer-portal/refund-requests` |
| **Developer & Webhooks** | `/developer`, `/webhook`, `/operational-webhook/endpoint` | `GET/POST/DELETE /developer/api-keys`, CRUD `/developer/webhooks`, `POST /webhook`, `POST /webhook/svix`, CRUD `/operational-webhook/endpoint` |
| **Payouts & Balances** | `/balances`, `/payouts`, `/billing` | `GET /balances`, `GET /balances/summary`, `GET /payouts`, `GET/POST /payouts/withdrawals`, `GET /billing/plans`, `POST /billing/upgrade` |

### Workspace Commands (`package.json`)

| Scope | Command | Purpose |
| :--- | :--- | :--- |
| **Backend (`be/`)** | `pnpm run dev` | Start NestJS in watch mode on `PORT` (default `8000`) |
| **Backend (`be/`)** | `pnpm run build` | Compile NestJS TypeScript build (`nest build`) |
| **Backend (`be/`)** | `pnpm run start:prod` | Run compiled build (`node dist/main`) |
| **Backend (`be/`)** | `pnpm run lint` | Run ESLint across `src`, `apps`, `libs`, `test` |
| **Backend (`be/`)** | `pnpm run test` / `pnpm run test:e2e` | Run Jest unit tests (`src/**/*.spec.ts`) / e2e tests (`./test/jest-e2e.json`) |
| **Backend (`be/`)** | `pnpm run build:openapi` | Generate code samples and export `fe/web/docs/openapi.yaml` |
| **Backend (`be/`)** | `docker compose up -d` | Start PostgreSQL (`5433`), Redis (`6380`), NestJS app, and Nginx (`8000`) |
| **Frontend (`fe/`)** | `pnpm dev` | Run workspace apps in parallel (`dev:d` dashboard, `dev:s` sub-domain, `dev:m` marketing) |
| **Frontend (`fe/`)** | `pnpm build` / `pnpm lint` | Build or lint all frontend packages and Next.js apps |
| **TS SDKs (`fe/packages/*`)** | `pnpm --filter solifyn test` / `pnpm --filter @solifyn/checkout test` | Run Vitest suites (`solifyn` and `@solifyn/checkout`) |
| **Docs (`fe/web/docs/`)** | `pnpm dev` / `pnpm broken-links` | Start Mintlify docs preview (`3010`) or validate links |

### Key Environment & Runtime Controls

| Control | Where Used | Behavior |
| :--- | :--- | :--- |
| `PORT` | `be/src/main.ts` | HTTP listen port (defaults to `8000`) |
| `NODE_ENV` | `be/src/main.ts`, `be/src/auth/auth.controller.ts` | Disables `/api-docs` Swagger UI and enables `Secure` + `SameSite=None` cross-domain cookies in `production` |
| `ALLOWED_ORIGINS` | `be/src/main.ts` | Comma-separated CORS allowlist (defaults to ports `3000`, `3001`, `3002`, plus `3010` and `*.solifyn.com` / `*.solifyn.store`) |
| `REDIS_HOST`, `REDIS_PORT` | `be/src/app.module.ts` | BullMQ and Redis cache connection (`localhost:6379` default, `6380` host port in `docker-compose.yml`) |
| `NEXT_PUBLIC_ROOT_DOMAIN` | `fe/web/dashboard/src/middleware.ts` | Controls main-domain vs storefront-subdomain rewrite detection |
| `solifyn_is_live` cookie | `fe/web/dashboard/src/middleware.ts` | Toggles Live (`solifyn_token_live` / `NEXT_PUBLIC_API_URL_LIVE`) vs Test (`solifyn_token_test` / `NEXT_PUBLIC_API_URL_TEST`) mode |
