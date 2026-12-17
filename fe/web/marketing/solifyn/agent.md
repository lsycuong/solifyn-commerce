# Solifyn Marketing Agent Guidelines (agent.md)

This document serves as the design system manual and execution handbook for AI agents working on the Solifyn marketing landing page website. When creating or refactoring pages, layouts, or components, you must adhere strictly to the guidelines defined below.

---

## 1. Core Visual Aesthetic & Theme Guardrails

* **Aesthetic Identity**: "Quiet Luxury" & Minimalist Monochrome (inspired by **dub.co** and **linear.app** light theme). 
* **Theme Constraint**: **Strictly Light Mode only**. Never add `dark:` utility classes. If importing components from external libraries (e.g. Magic UI, Aceternity UI), search and strip out all dark mode tags (like `dark:bg-zinc-950` or `dark:border-zinc-800`).
* **Core Color Palette**:
  * **Backgrounds**: Pure white (`bg-white` / `#ffffff`) and soft zinc-gray (`bg-zinc-50/50` / `#fafafa`).
  * **Typography**: Stark black/gray contrast. Use `text-zinc-950` or `text-zinc-900` for main headings, `text-zinc-500` or `text-zinc-400` for secondary text/captions.
  * **Borders**: Thin, delicate dividers using `border-zinc-200/80` or `border-zinc-200/60`.
  * **Spotlights & Glows**: Use very faint monochrome radial spotlight gradients on hover (e.g., `rgba(24, 24, 27, 0.025)` or `rgba(0, 0, 0, 0.015)`). Avoid bright saturated neon colors.

---

## 2. Technology Stack & Framework Integrations

* **Framework**: Next.js App Router (React Server & Client Components).
* **Styling**: Tailwind CSS v4. Custom animations, keyframes, and tokens must be defined inside `@theme inline` within [globals.css](file:///f:/xampp/htdocs_payment/fe/web/marketing/solifyn/app/globals.css) rather than `tailwind.config` files.
* **Animations**: Framer Motion (use `as const` on transitions, e.g., `type: "spring" as const` to prevent TS string type widening errors).
* **Smooth Scrolling**: Global Lenis smooth scrolling configuration is implemented via `SmoothScrollProvider.tsx`. Do not break native CSS `position: sticky` or `position: fixed` hooks.

---

## 3. Reusable UI Primitives

Before creating custom CSS animations or copying code, check the existing primitive library inside `@/app/components/ui/` for reuse:
* [Marquee.tsx](file:///f:/xampp/htdocs_payment/fe/web/marketing/solifyn/app/components/ui/Marquee.tsx): Horizontal or vertical endless scrolling lanes.
* [BorderBeam.tsx](file:///f:/xampp/htdocs_payment/fe/web/marketing/solifyn/app/components/ui/BorderBeam.tsx): Hover-responsive SVG gradient paths that outline card borders.
* [ShinyButton.tsx](file:///f:/xampp/htdocs_payment/fe/web/marketing/solifyn/app/components/ui/ShinyButton.tsx): Clean CTA button with background shimmers.
* [NumberTicker.tsx](file:///f:/xampp/htdocs_payment/fe/web/marketing/solifyn/app/components/ui/NumberTicker.tsx): Intersection Observer-based dynamic digit count-ups.

---

## 4. UI Library Integration Blueprint (Magic UI, Aceternity UI, Shadcn)

When requested to build or add components from external UI libraries:
1. **Manual Integration**: Do not use CLIs (e.g., `magicui-cli`) as they are error-prone in this custom workspace directory. Copy/paste code block sources directly into the components folder.
2. **Convert CSS Utilities**: Map any Tailwind v3 syntax config configurations (like custom animations) to Tailwind v4 style variables inside `globals.css` using the `@theme inline` block.
3. **Responsive Bento Grid Layouts**: 
   * Use grid container wraps (`grid grid-cols-1 md:grid-cols-3 gap-6`) for bento layouts.
   * Make cards hoverable using `hover:shadow-[0_8px_30px_rgba(0,0,0,0.02)]` and `transition-all duration-300` for micro-interactions.
4. **Interactive Sandbox Mockups**: For technical sections (like API docs), use client tabs displaying syntax-highlighted codes rather than static text.

---

## 5. Protected Files (Do Not Modify)
Never modify or refactor the following three files as they are core status-quo layout items:
* [SuperchargeSection.server.tsx](file:///f:/xampp/htdocs_payment/fe/web/marketing/solifyn/app/components/SuperchargeSection.server.tsx)
* [Hero.server.tsx](file:///f:/xampp/htdocs_payment/fe/web/marketing/solifyn/app/components/Hero.server.tsx)
* [HeroPreview.client.tsx](file:///f:/xampp/htdocs_payment/fe/web/marketing/solifyn/app/components/HeroPreview.client.tsx)
