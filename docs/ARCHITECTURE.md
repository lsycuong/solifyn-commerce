# Solifyn Commerce — System Architecture

## 1. Service Topology

| Component | Default Port | Responsibility |
|---|---|---|
| `be/` (NestJS API) | `8000` | Auth (`jwt-or-api-key`), Prisma/PostgreSQL persistence, Redis/BullMQ jobs, payment & Whop webhooks |
| `fe/web/dashboard` | `3000` | Merchant workspace, product catalog, license/API key issuance, payouts |
| `fe/web/sub-domain` | `3002` | Hostname-routed merchant storefronts and checkout pages |
| `fe/web/docs` | `3010` | Developer reference and OpenAPI code samples |

## 2. Reliability & Data Integrity

- **Dual Auth Guard (`be/src/auth/jwt-or-api-key.guard.ts`)**: Unified guard supporting browser JWT sessions and merchant API keys for programmatic access.
- **Asynchronous Processing**: BullMQ + Redis handle outbound webhook dispatch (Svix), usage metering rollups, and reconciliation tasks outside the request path.
- **Typed SDK Pipeline**: `be/src/scripts/generate-openapi.ts` exports the OpenAPI contract consumed by Speakeasy / OpenAPI Generator to keep `sdks/` synchronized with backend DTOs.
