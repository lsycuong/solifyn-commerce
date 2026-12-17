# AGENTS.md — Solifyn Dashboard: Enterprise Architecture Playbook
> **Audience:** AI Agents, Senior Engineers, Code Reviewers.
> **Purpose:** This document is the single source of truth for all engineering decisions in this codebase. Every code change MUST comply with these standards. Non-compliant code MUST be refactored before merging.

---

## Table of Contents
1. [Core Philosophy](#1-core-philosophy)
2. [Architecture: Island Architecture & RSC-First](#2-architecture-island-architecture--rsc-first)
3. [Directory Structure](#3-directory-structure)
4. [Component Classification Rules](#4-component-classification-rules)
5. [Data Fetching Strategy](#5-data-fetching-strategy)
6. [TypeScript Standards](#6-typescript-standards)
7. [Performance Mandates](#7-performance-mandates)
8. [UI/UX: "Zinc" Cinematic Design System](#8-uiux-zinc-cinematic-design-system)
9. [Internationalization (i18n)](#9-internationalization-i18n)
10. [Security Guardrails](#10-security-guardrails)
11. [Idempotency — Financial Operations](#11-idempotency--financial-operations)
12. [Audit Trail — Logging Sensitive Actions](#12-audit-trail--logging-sensitive-actions)
13. [Anti-Patterns (Strictly Forbidden)](#13-anti-patterns-strictly-forbidden)
14. [Reference: Canonical Patterns](#14-reference-canonical-patterns)

---

## 1. Core Philosophy

This project follows three inviolable principles:

| Principle | Mandate |
|---|---|
| **RSC-First** | The default for every new component is a Server Component. Only add `"use client"` when absolutely required. |
| **Island Architecture** | Interactivity is isolated to the smallest possible leaf components. Large layout components MUST remain server-rendered. |
| **Zero-Any TypeScript** | The `any` type is forbidden. Every API shape must be described with a TypeScript interface in its feature's `types/` directory. |

---

## 2. Architecture: Island Architecture & RSC-First

### Mental Model

Think of every page as a static HTML island map. "Interactive Islands" (`"use client"`) are small and isolated. The surrounding ocean (layout, headers, stats cards, tables) is server-rendered HTML.

```
Page (RSC) ─────────────────────────────────────────────────
│
├── DashboardHeader (RSC) — Static, no client JS
├── DashboardStats (RSC, async) — Server-fetched data
│
├── DashboardFilters (RSC, Layout Shell)
│     ├── DashboardTabs.client — Client Island (router.push)
│     └── TimeframeFilter.client — Client Island (useState + router.push)
│
└── Suspense
      └── RevenueViewContainer (RSC, async) — Server fetch
            └── RevenueViewWrapper.client — Client Island (Charts, TanStack Query hydration)
```

### The "Composition Pattern" (Critical Rule)

To keep a layout Server-rendered while embedding a Client island inside it, use **props composition**:

```tsx
// CORRECT: RSC shell passes children into a Client wrapper
// layout.server.tsx (RSC)
import { ClientShell } from './client-shell.client';

export async function ServerLayout() {
  const data = await fetchData(); // runs on server
  return (
    <ClientShell>
      <ServerDataCard data={data} /> {/* stays RSC */}
    </ClientShell>
  );
}

// client-shell.client.tsx ("use client")
export function ClientShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return <div onClick={() => setOpen(!open)}>{children}</div>;
}
```

```tsx
// WRONG: Importing a Server Component from inside a Client Component
'use client';
import { ServerDataCard } from './server-data-card.server'; // This forces ServerDataCard to become a Client Component
```

---

## 3. Directory Structure

```
src/
├── app/
│   └── [locale]/
│       ├── layout.tsx              # Root RSC layout
│       ├── page.tsx                # RSC entry page — orchestrates Suspense boundaries
│       └── [feature]/
│           └── page.tsx
│
├── features/
│   └── [feature-name]/             # One directory per business domain
│       ├── components/
│       │   ├── *.server.tsx        # RSC components — data fetching, layout
│       │   └── *.client.tsx        # Client Islands — interactivity only
│       ├── services/
│       │   └── *.ts                # Pure fetch functions (no React, no hooks)
│       ├── hooks/
│       │   └── use-*.ts            # Custom React hooks (client-side only)
│       ├── types/
│       │   └── index.ts            # TypeScript interfaces for all API contracts
│       ├── actions.ts              # Server Actions (validated with Zod)
│       └── schemas.ts              # Zod schemas for form validation
│
├── components/
│   └── ui/                         # Shared, reusable, DUMB UI primitives
│       ├── Skeleton.tsx
│       ├── FilterDropdown.tsx
│       └── ...
│
└── lib/
    ├── api-server.ts               # apiFetch for Server Components (uses cookies())
    └── api.ts                      # apiFetch for Client Components (uses localStorage/headers)
```

**Naming Conventions:**
- Server Components: `dashboard-stats.server.tsx`
- Client Components: `dashboard-tabs.client.tsx`
- Never mix server/client logic in the same file.

---

## 4. Component Classification Rules

Use this decision tree for every new component:

```
Does it use useState, useEffect, useRef, useCallback, useContext?
  └─ YES → "use client" (Client Island)
  └─ NO → Does it use browser APIs (window, document, localStorage)?
            └─ YES → "use client" (Client Island)
            └─ NO → Does it handle user events (onClick, onChange, onSubmit)?
                      └─ YES → "use client" (Client Island — leaf only)
                      └─ NO → Server Component (default) 
```

### Size Rule
- A single component file MUST NOT exceed **150 lines**.
- If a Client Component grows beyond 150 lines, extract sub-logic into a custom `hook/` or a smaller sub-component.

---

## 5. Data Fetching Strategy

### Server-Side (Preferred Default)
Fetch data in Server Components using `apiFetch` from `@/lib/api-server`.

```tsx
// features/dashboard/components/dashboard-stats.server.tsx
import { apiFetch } from '@/lib/api-server';
import type { StatsSummary } from '../types';

export async function DashboardStats({ timeframe }: { timeframe: string }) {
  let summary: StatsSummary | null = null;
  try {
    summary = await apiFetch(`/balances/summary?timeframe=${timeframe}`);
  } catch {
    // Graceful degradation: render empty state, not a crash
    return <StatsErrorState />;
  }

  return <StatsGrid summary={summary} />;
}
```

### Client-Side Hydration (TanStack Query)
Use TanStack Query **only** for client-side interactivity where real-time updates are needed. Always pass `initialData` from the server to avoid a loading flash.

```tsx
// features/dashboard/components/revenue-view-wrapper.client.tsx
'use client';
import { useQuery } from '@tanstack/react-query';
import { fetchLedgerData } from '../services/ledger';

export function RevenueViewWrapper({ initialData, timeframe }: Props) {
  const { data } = useQuery({
    queryKey: ['ledger', timeframe],
    queryFn: () => fetchLedgerData(timeframe),
    initialData, // ← Server data hydrates the cache, no loading state
    staleTime: 30_000,
  });
  return <RevenueChart data={data} />;
}
```

### URL State (Search Params)
- Filters, tabs, pagination → stored in URL `searchParams` (never `useState`).
- This enables SSR, shareable URLs, and browser back/forward navigation.
- Read on Server in `page.tsx`. Update on Client using `router.push()` in islands.

```tsx
// Reading on server (page.tsx)
const { timeframe = '30d', activeTab = 'revenue' } = await searchParams;

// Updating on client (island)
router.push(pathname + '?' + createQueryString('timeframe', '7d'), { scroll: false });
```

---

## 6. TypeScript Standards

### Zero Tolerance for `any`

```ts
// FORBIDDEN
async function fetchData(): Promise<any> { ... }
const result: any = await apiFetch('/data');

// REQUIRED
import type { LedgerItem } from '../types';
async function fetchData(): Promise<LedgerItem[]> { ... }
```

### Interface Conventions

All API response shapes MUST live in `features/[feature]/types/index.ts`:

```ts
// features/dashboard/types/index.ts
export interface StatsSummary {
  totalRevenue: number;  // in cents
  netRevenue: number;    // in cents
  totalFees: number;     // in cents
  currency: string;      // ISO 4217
}

export interface LedgerItem {
  id: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  createdAt: string; // ISO 8601
}

// Use Discriminated Unions for status flags
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
```

### Export Shared Types

Shared types (like `TabId`) MUST be exported from their source component so they can be imported without circular dependencies:

```ts
// Export and import type
export type TabId = 'revenue' | 'customers';
import { type TabId } from './dashboard-tabs.client';
```

---

## 7. Performance Mandates

### Suspense Boundaries
Every async Server Component MUST be wrapped in a `<Suspense>` with a matching Skeleton loader. This ensures the page renders progressively — the shell appears instantly while data loads.

```tsx
// CORRECT: Independent boundaries for independent data
<Suspense fallback={<StatsSkeleton />}>
  <DashboardStats timeframe={timeframe} />
</Suspense>

<Suspense fallback={<DashboardSkeleton />}>
  <RevenueViewContainer timeframe={timeframe} />
</Suspense>
```

```tsx
// WRONG: One giant Suspense wraps everything — entire page blanks out
<Suspense fallback={<Loading />}>
  <DashboardStats />
  <RevenueViewContainer />
</Suspense>
```

### Dynamic Imports for Heavy Client Components
Charting libraries (Recharts, ECharts) and rich text editors are large. Use `dynamic()` to code-split them:

```tsx
// In a .client.tsx file
import dynamic from 'next/dynamic';

const RevenueChart = dynamic(() => import('./revenue-chart.client'), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full rounded-xl" />,
});
```

### TanStack Query Cache Tuning
Set `staleTime` deliberately to avoid redundant network requests:

```ts
useQuery({
  queryKey: ['ledger', timeframe],
  queryFn: () => fetchLedgerData(timeframe),
  staleTime: 60_000,    // Data is fresh for 1 min — no refetch on tab focus
  gcTime: 5 * 60_000,   // Keep in cache for 5 min after unmount
});
```

### Image & Font Optimization
- Always use `next/image` for images.
- Load fonts via `next/font` in the root layout, never via `<link>` tags.

---

## 8. UI/UX: "Zinc" Cinematic Design System

Inspired by **Stripe** and **Solifyn Payments**. The aesthetic is "Quiet Luxury" — minimal, high-contrast, intentional.

### Color Tokens

| Role | Light Mode | Dark Mode |
|---|---|---|
| **Page Background** | `white` / `zinc-50` | `#0a0a0a` |
| **Surface** | `white` | `zinc-200/[0.02]` |
| **Border** | `zinc-200` | `white/10` |
| **Primary Text** | `zinc-950` | `zinc-200` |
| **Secondary Text** | `zinc-500` | `zinc-400` |
| **Accent** | `zinc-900` | `zinc-100` |
| **Success** | `emerald-500` | `emerald-500` |
| **Danger** | `red-500` | `red-400` |

### Typography
- Font: `Inter` (loaded via `next/font/google` in root layout)
- Hierarchy: `text-xl ` (h1) → `text-xl ` (h2) → `` (body) → `` (label) → `` (meta)

### Component Patterns

**Card:**
```tsx
<div className="p-6 bg-white dark:bg-zinc-200/[0.02] border border-zinc-200 dark:border-white/10 rounded-xl">
```

**Active Tab Indicator:**
```tsx
<div className="absolute bottom-0 left-0 right-0 h-[2px] bg-zinc-950 dark:bg-zinc-200 rounded-full" />
```

**Button (Primary):**
```tsx
<button className="px-4 py-2  rounded-lg bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all">
```

### Micro-animations
- Use `transition-all` for all state changes.
- Framer Motion for complex enter/exit animations.
- Standard easing: `cubic-bezier(0.8, 0, 0.1, 1)`.

---

## 9. Internationalization (i18n)

- Library: `next-intl`
- **Zero hardcoded strings** in any UI component.
- Server Components use `getTranslations()` from `next-intl/server`.
- Client Components use `useTranslations()` from `next-intl`.

```tsx
// Server Component
import { getTranslations } from 'next-intl/server';
const t = await getTranslations('Dashboard');
<h1>{t('welcome')}</h1>

// Client Component
'use client';
import { useTranslations } from 'next-intl';
const t = useTranslations('Dashboard.tabs');
<span>{t('revenue')}</span>
```

---

## 10. Security Guardrails

- **Server Actions** MUST be used for all mutations (create, update, delete, refund).
- Every Server Action MUST validate its input with a **Zod schema** before processing.
- API calls from Server Components automatically scope to the authenticated business via the `x-business-id` header injected in `api-server.ts`.
- **Never** expose raw tokens, business IDs, or API keys to Client Components or browser console.

```ts
// features/dashboard/actions.ts
'use server';
import { z } from 'zod';

const RefundSchema = z.object({
  transactionId: z.string().uuid(),
  amount: z.number().int().positive(),
});

export async function processRefund(formData: FormData) {
  const parsed = RefundSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error('Invalid input');
  // ... server-side logic
}
```

---

## 11. Idempotency — Financial Operations

> **Rule:** Every mutation that moves money (refund, payout, charge) MUST be idempotent.

**Definition:** If the same request is sent twice (network retry, user double-click, lag), the operation executes exactly once.

### Implementation Pattern

**Frontend** — Generate a stable key per action attempt:
```tsx
// "use client" component
import { useId } from 'react';

// useId() is stable per component instance (not re-generated on re-render)
const idempotencyKey = useId().replace(/:/g, '') + '-' + payment.payment_id;

// Send on every attempt — backend handles deduplication
await apiFetch(`/payments/${payment.payment_id}/refund`, {
  method: 'POST',
  body: JSON.stringify({ amount, isFullRefund, idempotencyKey }),
});
```

**Frontend** — Also use a `submitted` boolean state to prevent UI re-submission:
```tsx
const [submitted, setSubmitted] = useState(false);
// Disable the button after first successful submission
const isDisabled = loading || submitted || amount <= 0;
```

**Backend** — Check the key before any external call:
```ts
// 1. Check DB for existing record with this key
const existing = await prisma.refund.findUnique({ where: { idempotencyKey } });
if (existing) {
  logger.warn(`Duplicate request detected. key=${idempotencyKey}`);
  return { ...existing, deduplicated: true }; // Return cached result
}

// 2. Validate input
// 3. Call external API (Whop, Stripe, etc.)
// 4. Save result to DB with idempotencyKey
```

**Database** — The `idempotencyKey` field must have a `@unique` constraint:
```prisma
model Refund {
  idempotencyKey  String?  @unique
  // ...
}
```

### Scope
Apply idempotency to ALL of these actions:
- `POST /payments/:id/refund`
- `POST /payouts` (future)
- `POST /disputes/:id/submit-evidence` (future)

---

## 12. Audit Trail — Logging Sensitive Actions

> **Rule:** Every sensitive financial action MUST be written to the `AuditLog` table in the database.

### Where to Log

| Layer | Tool | Purpose |
|---|---|---|
| **Database (`AuditLog` table)** | Prisma | **Primary.** Queryable, transactional, permanent. Used for compliance & support queries. |
| **NestJS Logger** | `this.logger.log()` | **Secondary.** Real-time monitoring, CloudWatch/Datadog integration. |
| **Frontend** | Never | Frontend cannot be trusted. All audit logic lives on the backend. |
| **File (.txt/.log)** | Never in Production | Not queryable, lost on container restart, no transaction safety. |

### What to Log (Mandatory Fields)

```ts
// Every audit entry MUST include:
{
  merchantId:   string,  // WHO performed the action
  businessId:   string,  // Which business context
  action:       string,  // WHAT: 'REFUND_INITIATED' | 'REFUND_SUCCESS' | 'REFUND_FAILED'
  entityType:   string,  // WHAT entity: 'PAYMENT' | 'REFUND'
  entityId:     string,  // WHICH record was affected
  amount:       number,  // How much (for financial actions)
  status:       string,  // 'SUCCESS' | 'FAILURE'
  errorMessage: string,  // If failure, why
  ipAddress:    string,  // WHERE the request came from
  userAgent:    string,  // WHAT client was used
}
```

### Action Naming Convention

Use SCREAMING_SNAKE_CASE with format: `{ENTITY}_{VERB}`:

| Action | When |
|---|---|
| `REFUND_INITIATED` | Before calling external API |
| `REFUND_SUCCESS` | After external API confirms |
| `REFUND_FAILED` | After external API rejects |
| `PAYOUT_REQUESTED` | (future) |
| `DISPUTE_EVIDENCE_SUBMITTED` | (future) |

### Implementation Pattern

```ts
// In NestJS Service, ALWAYS log: before (INITIATED), after success (SUCCESS), after fail (FAILED)
async function createRefund(merchantId, businessId, body, meta) {
  // 1. Log initiation
  await prisma.auditLog.create({ data: { action: 'REFUND_INITIATED', status: 'SUCCESS', ...meta } });

  try {
    const result = await externalApi.refund(body);
    
    // 2. Log success — use NestJS Logger too
    logger.log(`[AUDIT] REFUND_SUCCESS merchantId=${merchantId} paymentId=${body.paymentId}`);
    await prisma.auditLog.create({ data: { action: 'REFUND_SUCCESS', status: 'SUCCESS', ...meta } });
    return result;
  } catch (error) {
    // 3. Log failure — use NestJS Logger too
    logger.error(`[AUDIT] REFUND_FAILED error=${error.message}`);
    await prisma.auditLog.create({ data: { action: 'REFUND_FAILED', status: 'FAILURE', errorMessage: error.message } });
    throw error;
  }
}
```

---

## 13. Anti-Patterns (Strictly Forbidden)


| # | Anti-Pattern | Why It's Forbidden |
|---|---|---|
| 1 | `"use client"` at page or layout level | Forces the entire subtree into the client bundle, destroying SSR benefits |
| 2 | `useEffect` for initial data fetch | Creates a waterfall: render → paint → fetch → re-render. Use RSC fetch instead |
| 3 | `any` type | Destroys type safety, hides bugs at compile time |
| 4 | Hardcoded strings | Breaks i18n, makes content non-translatable |
| 5 | Prop drilling more than 2 levels | Use composition pattern or a context (in a Client subtree only) |
| 6 | `<img>` instead of `next/image` | Unoptimized images, no lazy loading, no size hints |
| 7 | Heavy library import at page level | Must use `dynamic()` to code-split and avoid bloating the main bundle |
| 8 | Single `<Suspense>` wrapping all async components | Blocks rendering of the entire page; use granular Suspense boundaries |
| 9 | Client component doing its own `fetch` on mount | Causes CLS and loading spinners; pass `initialData` from the server |
| 10 | Shared `cn()` or `clsx` defined in every file | Import from `@/lib/utils` — one definition, reused everywhere |

---

## 12. Reference: Canonical Patterns

These files are the reference implementation. When in doubt, copy their structure:

### Canonical Page (RSC-First)
→ `src/app/[locale]/page.tsx`
- No `"use client"`.
- Reads `searchParams` on the server.
- Wraps async RSCs in independent `<Suspense>` boundaries.
- Passes typed searchParams down as props.

### Canonical Client Island
→ `src/features/dashboard/components/dashboard-tabs.client.tsx`
- `"use client"` at top.
- Self-contained: manages its own router navigation.
- Receives only primitive props (no callbacks from parent).
- Under 60 lines.

### Canonical RSC Layout Shell
→ `src/features/dashboard/components/dashboard-filters.client.tsx`
- No `"use client"` (it's actually an RSC despite the `.client.tsx` naming — this file should be renamed to `dashboard-filters.server.tsx`).
- Composes two Client Islands as children.
- Zero logic — pure structural layout.

### Canonical Async Data Server Component
→ `src/features/dashboard/components/dashboard-stats.server.tsx`
- `async` function.
- Calls `apiFetch` directly.
- Handles error state gracefully (no `throw`).
- Returns a Skeleton on failure, not a crash.

---

> **Last Updated:** 2026-05-13
> **Maintained by:** Senior Frontend Architect
> **Review cycle:** Every major sprint. Update this file when a new pattern is established.
