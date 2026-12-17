# Solifyn Payment Platform

Solifyn is a global infrastructure platform for payments, subscriptions, usage-based billing, license keys, digital entitlements, and custom merchant storefronts.

![Preview](docs/screenshots/preview.png)

![Sign In](docs/screenshots/signin.jpg)

---

## Project Structure

```text
solifyn-payment/
├── .github/workflows/           # CI/CD workflows (sdk_generation.yaml)
├── .speakeasy/                  # Speakeasy SDK generation config
├── be/                          # Backend API (NestJS 11, Prisma 6, PostgreSQL, Redis, BullMQ, Svix)
├── docs/
│   ├── ARCHITECTURE.md          # System architecture, module inventory, endpoints, and Mermaid flow
│   └── screenshots/             # Visual preview assets for README
├── fe/                          # Frontend pnpm monorepo
│   ├── packages/
│   │   ├── solifyn-checkout/    # Embeddable Checkout Widget (@solifyn/checkout)
│   │   └── solifyn-sdk/         # Core TypeScript SDK (solifyn)
│   └── web/
│       ├── dashboard/           # Merchant Dashboard (Next.js 16 App Router)
│       ├── sub-domain/          # Dynamic Storefront Pages (Next.js 16 App Router)
│       ├── docs/                # Mintlify Documentation & OpenAPI 3.1.0 Spec (openapi.yaml)
│       └── marketing/solifyn/   # Marketing Landing Site (Next.js 16 static export)
├── sdks/                        # OpenAPI-generated client SDKs (C#, Go, Java, Kotlin, PHP, Python, Ruby)
└── SDK_PUBLISHING_GUIDE.md      # OpenAPI & multi-language SDK publishing reference
```

---

## Network & Port Mapping

| Service | Local URL | Production URL | Source |
| :--- | :--- | :--- | :--- |
| **Backend API** | `http://localhost:8000` | `https://api.solifyn.com` | `be/src/main.ts` (`PORT ?? 8000`; Swagger at `/api-docs` in non-production) |
| **Merchant Dashboard** | `http://localhost:3000` | `https://app.solifyn.com` | `fe/web/dashboard/package.json` (`next dev`) |
| **Storefront Pages** | `http://localhost:3002` | `https://*.solifyn.store` | `fe/web/sub-domain/package.json` (`next dev -p 3002`) |
| **Storefront (Test Mode)** | `http://localhost:3002` | `https://*.test.solifyn.store` | `fe/web/sub-domain` + `be/src/auth/auth.controller.ts` |
| **Documentation** | `http://localhost:3010` | `https://docs.solifyn.com` | `fe/web/docs/package.json` (`mintlify dev --port 3010`) |
| **Marketing Site** | `http://localhost:3000` (or `-p 3001`) | `https://solifyn.com` | `fe/web/marketing/solifyn/package.json` (`next dev`) |
| **PostgreSQL / Redis (Docker)** | `localhost:5433` / `localhost:6380` | Container internal | `be/docker-compose.yml` |

---

## Tech Stack

* **Backend:** NestJS 11, Prisma 6, PostgreSQL 16, Redis 7, BullMQ, Svix, `@whop/sdk`, `@nestjs/swagger` (OpenAPI 3.1.0), Helmet.
* **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, `next-intl` (12 locales), TanStack Query, Framer Motion.
* **SDKs:** TypeScript (`solifyn`, `@solifyn/checkout`) + OpenAPI Generator 7.10.0 (`csharp`, `go`, `java`, `kotlin`, `php`, `python`, `ruby`).
* **Infrastructure:** Docker Compose, Nginx, Cloudflare R2, Mintlify.

---

## Getting Started

### 1. Prerequisites

* [Node.js](https://nodejs.org/) v22+ (matches `be/Dockerfile` and `fe/web/docs/.node-version`)
* [pnpm](https://pnpm.io/) (v10+)
* [PostgreSQL](https://www.postgresql.org/) 16 and [Redis](https://redis.io/) 7 (or Docker Compose via `be/docker-compose.yml`)

### 2. Backend Setup (`be/`)

1. Navigate to the backend directory and install dependencies:
   ```bash
   cd be
   pnpm install
   ```
2. Configure `be/.env` with your database, Redis, JWT, encryption, Whop, R2, and Svix credentials (`DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, `JWT_SECRET`, `ENCRYPTION_KEY`, `WHOP_API_KEY`, `SVIX_API_KEY`, etc.).
3. Generate the Prisma client and apply migrations:
   ```bash
   pnpm prisma generate
   pnpm prisma migrate deploy
   ```
4. Start the backend server:
   ```bash
   # Development mode (watch)
   pnpm run dev

   # Production build & start
   pnpm run build && pnpm run start:prod
   ```
5. Optional utilities:
   ```bash
   pnpm run test           # Unit tests
   pnpm run test:e2e       # End-to-end tests
   pnpm run lint           # ESLint
   pnpm run build:openapi  # Regenerate fe/web/docs/openapi.yaml and code samples
   ```

### 3. Frontend Setup (`fe/`)

1. Navigate to the frontend monorepo and install dependencies:
   ```bash
   cd fe
   pnpm install
   ```
2. Configure environment variables in `fe/web/dashboard/.env` (`NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL_LIVE`, `NEXT_PUBLIC_API_URL_TEST`, `NEXT_PUBLIC_ROOT_DOMAIN`, etc.) and `fe/web/sub-domain/.env`.
3. Start applications:
   ```bash
   pnpm dev        # Run all workspace packages/apps in parallel
   pnpm dev:d      # Merchant Dashboard only (:3000)
   pnpm dev:s      # Storefront Subdomains only (:3002)
   pnpm dev:m      # Marketing Site only
   ```
4. Build and lint:
   ```bash
   pnpm build
   pnpm lint
   ```

### 4. Documentation (`fe/web/docs/`)

```bash
cd fe/web/docs
pnpm install
pnpm dev          # Mintlify preview on http://localhost:3010
```

---

## Multi-Language SDKs

| Language | Package / Module | Manifest |
| :--- | :--- | :--- |
| TypeScript (Core) | `solifyn` | `fe/packages/solifyn-sdk/package.json` |
| TypeScript (Checkout UI) | `@solifyn/checkout` | `fe/packages/solifyn-checkout/package.json` |
| Python | `solifyn` | `sdks/python/pyproject.toml` |
| C# | `Solifyn` | `sdks/csharp/src/Solifyn/Solifyn.csproj` |
| Go | `github.com/solifyn/solifyn-go` | `sdks/go/go.mod` |
| Java | `com.solifyn:solifyn-java` | `sdks/java/pom.xml` |
| Kotlin | `com.solifyn:solifyn-kotlin` | `sdks/kotlin/build.gradle` |
| PHP | `solifyn/solifyn-php` | `sdks/php/composer.json` |
| Ruby | `solifyn` | `sdks/ruby/solifyn.gemspec` |

See [`SDK_PUBLISHING_GUIDE.md`](SDK_PUBLISHING_GUIDE.md) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for regeneration workflows and architectural details.

---

## Key Runtime Behaviors

* **Dynamic Cookie Domain Resolution (`be/src/auth/auth.controller.ts`):** In production, dashboard cookies (`solifyn_token_live` / `solifyn_token_test`) scope to `solifyn.com`, sandbox storefront cookies (`customer_token`) scope to `test.solifyn.store`, and production storefront cookies scope to `solifyn.store` with `SameSite=None; Secure`. On `localhost`, explicit cookie domains are omitted.
* **Subdomain Reservation & Uniqueness (`be/src/auth/auth.service.ts`):** Onboarding sanitizes storefront slugs and guards reserved names (`dashboard`, `app`, `api`, `sandbox-api`, `test`, `live`, `checkout`, `embed`, `solifyn`, `mail`), appending `-shop` or numeric suffixes (`-1`, `-2`) when a slug is reserved or already taken.

## License

Source-available for viewing and evaluation only. Modification, redistribution, or commercial use requires prior written permission from [Le Sy Cuong](mailto:lesycuong0167@gmail.com) — see [LICENSE](LICENSE).
