# UI/UX Engineering & Interaction Standards

## 1. Component Heuristics (shadcn/ui + Magic UI)
- **Layout**: Use `Bento Grid` for dashboards to organize metrics, charts, and balances. Maintain strict row-height consistency.
- **Entrance**: Use `Blur Fade` **only** for initial data loading states in Lists/Tables.
- **Primary CTA**: Use `Shiny Button` or `Shimmer Button` exclusively for the main action (e.g., "Create Payment").
- **Metrics**: Use `Magic Card` for stat blocks. *Constraint*: Keep hover effects subtle to align with the "Quiet Luxury" (low-glare) aesthetic.
- **Strict Prohibition**: Performance-heavy components (`Globe`, `Particles`, `Warp Background`) are **forbidden** in the Dashboard. Reserve these for Landing Pages only.

## 2. UI State Architecture
Every dynamic component must implement these four states:
1. **Loading**: Use **Skeleton Patterns** matching the actual layout + Tailwind `pulse`. Avoid generic spinners.
2. **Error**: Use localized **Error Boundaries**. Always provide a "Retry" button.
3. **Empty**: Display a refined graphic + a clear CTA (e.g., "Create your first transaction").
4. **Optimistic**: Use `useOptimistic` or React Query `onMutate` for toggles/deletions to ensure sub-100ms perceived latency.

## 3. Technical Styling Standards
- **Utility**: Always use the `cn()` utility (`tailwind-merge` + `clsx`) for dynamic classes.
- **Spacing**: Follow an even-number scale (e.g., `gap-4`, `p-2`).
- **Z-Index Hierarchy**:
  - `z-0` to `z-10`: Base Cards/Elements
  - `z-20`: Sticky Nav/Headers
  - `z-30`: Popovers/Dropdowns
  - `z-40`: Overlays/Backdrops
  - `z-50`: Modals/Dialogs
  - `z-[9999]`: Toasts/Notifications

## 4. Interaction Feedback
- **Toasts**: Success/Error alerts must auto-dismiss in 3000ms. Critical system errors require manual dismissal.
- **Micro-interactions**: Keep durations between `150ms - 300ms`. Motion must never delay data readability.
- **Prevention**: Submit buttons must be `disabled` + show an inline spinner during `isPending` states to prevent double-submission.

## 5. Integration Workflow
- **Encapsulation**: Abstract complex animations into `@/components/features/`. Keep `page.tsx` clean and focused on data orchestration.
- **A11y**: Ensure focus rings are never obscured by visual effects.
- **Performance**: Lazy-load `framer-motion` intensive components to keep the initial JS payload minimal.