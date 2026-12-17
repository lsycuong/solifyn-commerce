# Project Context: Fyntech Marketplace & Storefront Ecosystem

## 1. System Environment & Architectural Constraints
- **Core Stack**: Next.js (App Router), TypeScript, Tailwind CSS.
- **Architecture**: **Marketplace Model**. We have moved away from multiple templates to a single, high-performance, premium Marketplace UI.
- **Internationalization**: Driven by `next-intl`. All high-level module translations reside in `en.json` and `vi.json`.
- **Communication Layer**: Mandatory use of the `apiFetch` wrapper for all API interactions.
- **Standards**: Strict adherence to Functional Programming principles, prioritizing Immutability and absolute Type-safety.

## 2. Premium Design System (Marketplace Aesthetic)
The system is built on a **"Modern Marketplace"** philosophy, focusing on high-end digital distribution and community engagement.

### 2.1 Visual Foundation
- **Backgrounds**: Deep `bg-zinc-950` for a cinematic, premium feel.
- **Surface Elevation**: Use `bg-zinc-900/30` with `border-zinc-900` for cards and sections.
- **Typography**: Focused on readability and hierarchy. Use `tracking-tight` for headings and `` for technical details (prices, dates).
- **Accents**: Subtle gradients and monochrome transitions. Avoid bright, generic colors.

### 2.2 Product Cards & Lists
- **Grid System**: Responsive grids (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`).
- **Product Types**: Clear distinction between **Digital** and **Physical** products via badges.
- **Hover States**: Use `transition-all` with subtle scale or border color changes.

## 3. Implementation Workflow & Standards

### 3.1 Components & UI
- **Self-Contained Components**: Marketplace templates should be modular and self-contained.
- **Mock Data Handling**: Always provide robust fallback/mock data if the API response is incomplete.
- **Image Optimization**: Use high-quality placeholders or generated images if real assets are missing.

### 3.2 Engineering Guardrails
- **Type Safety**: No `any`. Use strict interfaces for `Merchant`, `Product`, and `CommunityPost`.
- **Logic Patterns**: 
  - Prefer **Early Returns** to minimize cognitive complexity.
  - Standardize date and currency formatting using local-aware functions.

## 4. Community & Engagement
- **Community Feed**: Whop-inspired feed for merchant updates.
- **Premium Access**: Implementation of "Locked" content for license/membership holders.
- **Social Features**: Interaction buttons (Like, Comment) for community posts.

## 5. Standard API Integration
```typescript
import { apiFetch } from "@/lib/api";

/**
 * Public Product Fetching Pattern
 */
export const fetchPublicProducts = async (subdomain: string) => {
  try {
    const response = await apiFetch(`/products/public/${subdomain}`);
    if (!response.ok) return [];
    return await response.json();
  } catch (error) {
    console.error("[CRITICAL_EXCEPTION]: Failed to fetch products", error);
    return [];
  }
};
```