---
name: solifyn-backend
description: Use when modifying or building backend endpoints, middleware, guards, or services. Guides on NestJS guards, dual-auth context isolation (JWT vs API Keys), Redis caching TTL, OpenAPI Spec compile pipeline, and Svix/Whop webhook verification.
version: "1.0.0"
---

# Solifyn Backend Architecture & Development Guidelines

This skill guides you through the architecture, guards, multi-tenant isolation, caching patterns, and OpenAPI spec compilation of the NestJS Backend.

## Core Architecture & Security Guards

### 1. Dual-Authentication (`JwtOrApiKeyGuard`)
The custom guard [jwt-or-api-key.guard.ts](file:///f:/xampp/htdocs_payment/be/src/auth/jwt-or-api-key.guard.ts) isolates auth flows:
*   **API Key Detection:** Intercepts `Authorization` bearer token, `x-api-key` header, or `api_key` query param. If prefixed with `fyn_` (developer API key):
    *   **Secure Lookup:** Generates a SHA-256 hash of the API key for lookup.
    *   **Redis Caching (Critical for Scaling):** Checks Redis for cache key `api_key_hash:<hash>` to avoid database bottlenecks on concurrent API requests.
    *   **Cache Miss:** If not in Redis, queries PostgreSQL via Prisma, and caches the record for **300 seconds (5 minutes TTL)**.
    *   **Permission Check:** If `allowWrite` is false, it blocks mutations (`POST`, `PUT`, `PATCH`, `DELETE`) with a 403 Forbidden.
    *   **Isolation Check:** Compares key business ID with any requested `x-business-id` header to block cross-merchant access.
    *   **Context Binding:** Binds user, business entity, and `isApiKey=true` to the request object.
*   **JWT Fallback:** If no API Key is provided, handles bearer credential verification via passport-jwt (dashboard session).

### 2. Business Context & RBAC (`BusinessGuard`)
The [business.guard.ts](file:///f:/xampp/htdocs_payment/be/src/auth/business.guard.ts) manages business access:
*   Requires the header `x-business-id` for session/JWT requests.
*   Verifies that the authenticated user is the business owner or an active member of the business's team.
*   Resolves user role ('owner', 'admin', 'viewer'):
    *   **Role-Based Access Control (RBAC):** If the user's role is `viewer`, it blocks all non-GET requests (write-locked).
*   Attaches `businessId` and `userRole` to the request context.

### 3. IP Spoofing Prevention
*   When retrieving client IP addresses from `x-forwarded-for` header, always extract the *first* address and sanitize it to prevent spoofing:
    ```typescript
    const rawIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const ip = (Array.isArray(rawIp) ? rawIp[0] : rawIp).split(',').shift()?.trim() || 'unknown';
    ```

---

## OpenAPI Spec Compilation Pipeline
We compile our endpoints into a rich, interactive OpenAPI spec matching the Speakeasy/Polar reference model:

*   **Operation ID Rule:** You MUST NOT centralize operationIds in a dictionary. Instead, instruct the compiler to inherit custom method-level operationIds directly by using NestJS Swagger's native `operationId` property within `@ApiOperation`:
    ```typescript
    @ApiOperation({ operationId: 'products:create', summary: 'Create Product' })
    ```
*   **Response DTOs:** Always create dedicated response DTOs (e.g. `example-response.dto.ts` under your module's DTO directory) and annotate all fields with `@ApiProperty` containing rich descriptions and realistic examples.
*   **Build & Compiling:** After refactoring or adding a module, run:
    ```bash
    npm run build
    npm run build:openapi
    ```
    This triggers the compilation pipeline scripts in `be/src/scripts/openapi/` to inline request schemas, format outputs, and export `openapi.yaml` to the docs workspace.

---

## Webhook Processing & Security
*   **Svix Operational Webhooks:** Handled at `/webhook/svix`. Verified against `SVIX_OPERATIONAL_WEBHOOK_SECRET` using the `svix` library signature verifier.
*   **Standard Whop Webhooks:** Handled at `/webhook?businessId=biz_xxx`.
    *   **Signature Verification:** Verified using the Whop SDK (`whopsdk.webhooks.unwrap(rawBody, { headers })`) against the business's configured `whopWebhookSecret`.
    *   **Async Processing (BullMQ):** To prevent drops or timeouts, verified webhook bodies are pushed directly to the BullMQ `webhook-processing` queue and processed asynchronously by the background processor.
