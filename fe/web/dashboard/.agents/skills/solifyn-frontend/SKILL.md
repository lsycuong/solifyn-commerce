---
name: solifyn-frontend
description: Use when modifying or building features on the Solifyn Frontend Dashboard or Subdomain Storefronts. Instructs on Next.js App Router patterns, Dynamic Subdomain routing, cookie domain synchronization, live preview iframe integration, and API fetch self-healing loops.
version: "1.0.0"
---

# Solifyn Frontend Architecture & Development Guidelines

This skill guides you through the architecture, standards, and canonical patterns of the Solifyn Frontend codebase (App Dashboard & Subdomain Storefronts).

## Core Architecture Guidelines

### 1. RSC-First & composition Pattern
By default, all new components, layouts, and page entry files must be **React Server Components (RSC)**. Do NOT add `"use client"` unless interactive features (hooks, event handlers, browser APIs) are strictly required.

*   **Rule:** Keep layout components and data-fetching containers server-rendered.
*   **Composition Pattern:** To nest a Server Component inside a Client Component, pass the Server Component down as `children` or another React node prop. Never import a Server Component from inside a Client Component file.
*   **Naming Convention:**
    *   Server Components: `my-component.server.tsx` (or default if no `"use client"`)
    *   Client Islands: `my-component.client.tsx` (must start with `"use client"`)

### 2. URL State over Local State
*   Store filter, tab, and pagination states in the URL `searchParams` instead of React `useState`.
*   This enables SSR rendering, browser back/forward history support, and shareable links.
*   Update searchParams on the client using Next.js `router.push()` or `router.replace()` with `scroll: false`.

---

## Critical System Mechanics

### 1. Subdomain Storefront Routing
The client-facing storefronts live in the `sub-domain` workspace.
*   **Middleware Rewrites:** The [middleware.ts](file:///f:/xampp/htdocs_payment/fe/web/dashboard/src/middleware.ts) intercepts requests. If it detects a subdomain (e.g. `shop-name.solifyn.store`), it rewrites the path internally to `/[locale]/[subdomain]/[[...path]]`.
*   **Wildcard Routing:** The catch-all route `[[...path]]/page.tsx` parses the parameters:
    *   `/auth/callback` handles token synchronization.
    *   `/product/[productId]` renders the dynamic product details (`ProductDetailTemplate.tsx`).
    *   `/` (or default) renders the store home page (`StorefrontRenderer.tsx` -> `MarketplaceTemplate.tsx`).

### 2. Cookie Domain & Authentication Sharing
To share user and customer session states between `app.solifyn.com` and `*.solifyn.store`, cookies are written dynamically:
*   In production, the authentication cookies (`solifyn_token_live`, `customer_token`, etc.) are configured with domain `.solifyn.com` or `.solifyn.store` and `SameSite=None; Secure`. This allows all subdomains to access the session.
*   In development, domain settings are skipped to allow cookie handling on `localhost`.

### 3. Self-Healing API Fetch (`api-server.ts`)
The server-side apiFetch wrapper [api-server.ts](file:///f:/xampp/htdocs_payment/fe/web/dashboard/src/lib/api-server.ts) contains self-healing logic:
*   **Stale Business Recovery:** If a request fails with 403 Forbidden or 400 due to an invalid or missing `x-business-id` header, it calls `/auth/me` to get the user's active businesses, sets the first valid ID as cookie, and retries the original request.
*   **Force Logout redirection:** Since Server Components cannot write/delete cookies, any 401 Unauthorized redirect triggers a redirect to the Route Handler `/api/auth/force-logout` to clear all credentials safely.

### 4. Live Preview Storefront Editor
The storefront customizable layout integrates with the dashboard customizer:
*   The storefront mounts [LivePreviewListener.tsx](file:///f:/xampp/htdocs_payment/fe/web/sub-domain/src/app/[locale]/[subdomain]/LivePreviewListener.tsx) which listens to the HTML5 `message` event.
*   If the storefront is loaded in an iframe on the dashboard theme customizer, the dashboard sends layout configs via `postMessage`.
*   The storefront updates state on-the-fly, giving a zero-reload live edit preview experience.

### 5. Idempotent Mutations
For mutations that involve moving money (e.g., refunds, payouts):
*   Generate a stable `idempotencyKey` on the client using `useId()` combined with payment context:
    ```typescript
    const idempotencyKey = useId().replace(/:/g, '') + '-' + payment.id;
    ```
*   Ensure that the submit button is disabled and marked as `submitted` immediately to prevent multiple client clicks.

---

## Performance Mandates
1.  **Suspense Boundaries:** Wrap async RSCs in independent `<Suspense>` boundaries with matching skeleton loaders (e.g., `<StatsSkeleton />`).
2.  **Code-Splitting heavy components:** Dynamic import heavy charting libraries (like Recharts) or rich-text editors using `next/dynamic` with `ssr: false`.
3.  **TanStack Query staleTime:** Set `staleTime` to at least `30000` (30s) or `60000` (1m) to avoid redundant requests on window focus.
