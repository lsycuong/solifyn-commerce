# Solifyn — Multi-Tenant Commerce, Licensing & Billing Platform

A full-stack SaaS commerce and payment infrastructure enabling digital merchants to launch custom subdomain storefronts, manage subscriptions and software license keys, meter usage, and dispatch idempotent webhooks with typed multi-language client SDKs.

## Architecture Overview

```text
solifyn-commerce/
├── be/                     # Core API (NestJS 11, Prisma, PostgreSQL, Redis, BullMQ, Svix)
├── fe/
│   └── web/
│       ├── dashboard/      # Merchant operations & analytics console (Next.js)
│       ├── sub-domain/     # Dynamic multi-tenant merchant storefronts (Next.js)
│       ├── marketing/      # Product landing site (Next.js)
│       └── docs/           # Interactive API & integration documentation
├── sdks/                   # Generated client SDKs (TypeScript, Python, Go, C#, Java, Kotlin, PHP, Ruby)
└── docs/ARCHITECTURE.md    # Technical design, webhook ledger & tenancy model
```

## Core Capabilities

- **Multi-Tenant Storefronts & Subdomains (`fe/web/sub-domain`)**: Isolated merchant pages, custom domains, checkout flows, and digital product delivery.
- **Billing, Subscriptions & Licensing (`be/src/{billing,subscription,license,entitlement,meters}`)**: Automated recurring cycles, metered billing, license-key provisioning, refunds, and dispute handling.
- **Developer Platform & Webhooks (`be/src/{developer,webhook}`, `sdks/`)**: Scoped API key management, OpenAPI 3.x specification generation, Svix webhook delivery, and typed SDKs across 7+ runtimes.
- **Merchant Portal (`fe/web/dashboard`)**: Role-based team workspaces, payout balances, affiliate tracking, and customer support tickets.

## Tech Stack

- **Backend**: NestJS 11, TypeScript, Prisma ORM, PostgreSQL, Redis, BullMQ, Svix, Swagger/OpenAPI
- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion
- **Infrastructure**: Docker, Nginx, Cloudflare R2 / S3 / Cloudinary

## Quick Start

```bash
# 1. Backend
cd be
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev

# 2. Frontend apps (e.g. Merchant Dashboard)
cd ../fe
pnpm install
pnpm --filter dashboard dev
```

## Documentation & License

- [Technical Architecture](docs/ARCHITECTURE.md)
- [SDK Publishing Guide](SDK_PUBLISHING_GUIDE.md)
- Licensed under the [MIT License](LICENSE).
