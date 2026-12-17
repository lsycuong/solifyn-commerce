# Handover Report & Next-Feature Blueprint

This document serves as an exhaustive, professional handover report and detailed feature specifications sheet for Solifyn. It consolidates:
1. **The Completed Feature**: Internal Event Notification Preferences ("Your Emails").
2. **The Next Planned Feature**: Recovery Settings (Abandoned Cart + Dunning) - completely rewritten, refined, and customized to fit the exact technical patterns, security guards, DB conventions, and queuing infrastructure of the current codebase.

---

# PART 1: COMPLETED FEATURE
## Internal Event Notification Preferences ("Your Emails")

We successfully built the internal email notification preferences feature allowing merchants to assign internal emails to receive instant, async notifications on Payment, Payout, Refund, Subscription, and Dispute events.

### 🛠️ Technical Architecture & Database Design

```mermaid
erDiagram
    BUSINESS ||--o{ NOTIFICATION_EMAIL : "registers"
    NOTIFICATION_EMAIL ||--o{ NOTIFICATION_PREFERENCE : "configures"

    BUSINESS {
        String id PK
        String title
        String merchantId FK
    }

    NOTIFICATION_EMAIL {
        String id PK
        String businessId FK
        String email
        Boolean isActive
        DateTime createdAt
        String createdBy
    }

    NOTIFICATION_PREFERENCE {
        String id PK
        String notificationEmailId FK
        String eventKey
        Boolean enabled
    }
```

### 💻 Code Changes & Modified Components

- **Database Layers**:
  - [schema.prisma](file:///f:/xampp/htdocs_payment/be/prisma/schema.prisma#L889-L914): Model `NotificationEmail` & `NotificationPreference` with `onDelete: Cascade`.
- **Backend Services**:
  - [notification.module.ts](file:///f:/xampp/htdocs_payment/be/src/notification/notification.module.ts): Groups controllers, services, and registers the `mail-queue` with BullMQ.
  - [notification-email.controller.ts](file:///f:/xampp/htdocs_payment/be/src/notification/notification-email.controller.ts): Expresses CRUD API endpoints. Protects mutations with `JwtAuthGuard` and `BusinessGuard`.
  - [notification-email.service.ts](file:///f:/xampp/htdocs_payment/be/src/notification/notification-email.service.ts): Handles default onboarding registration (automatically "Enabling All" preferences) and registers detailed mutation `AuditLogs`.
  - [notification-dispatcher.service.ts](file:///f:/xampp/htdocs_payment/be/src/notification/notification-dispatcher.service.ts): Scans subscriptions on webhook alerts and schedules asynchronously via BullMQ.
- **Frontend Dashboard Settings UI**:
  - [communication-settings.client.tsx](file:///f:/xampp/htdocs_payment/fe/web/dashboard/src/features/settings/components/communication-settings.client.tsx): Beautifully designed accordion settings dashboard featuring Zod validation schemas, robust locks for `viewer` roles, error-free translations, and [Toast.tsx](file:///f:/xampp/htdocs_payment/fe/web/dashboard/src/components/ui/Toast.tsx) interactive feedback.
  - **Formatting Bug Fix**: Solved the `FORMATTING_ERROR` crash in `removeConfirmDesc` by routing translation variables through the standard context parameter: `{t('removeConfirmDesc', { email: emailToRemove.email })}`.

---

# PART 2: NEXT FEATURE SPECIFICATION & PROMPT
## 🚀 PROMPT: RECOVERY SETTINGS (Abandoned Cart + Dunning)

> [!IMPORTANT]
> **To the Next AI Agent:**
> Read the specifications below carefully. The prompt has been fully optimized to leverage Solifyn' existing codebase features (e.g., automated role security in `BusinessGuard`, Next.js app localization, beautiful animations in `SideModal.tsx`, quick feedback with `Toast.tsx`, and asynchronous delay schedules via `BullMQ`). Do not invent new structures; build exactly upon these established patterns!

---

### 1. Project Goal
Develop the **Recovery Settings** panel under `/settings/recovery` allowing merchants to:
*   Toggle Abandoned Cart Recovery (recovering incomplete carts when customers fail to complete payment).
*   Toggle Dunning Recovery (automatic recovery for subscription billing failures).
*   Manage a set of automated email reminders that target customers after specific delays.
*   Edit email contents (Subject, Body, Active state) using a luxurious right-side sliding sheet interface.

---

### 2. Database Design & Prisma Models (PostgreSQL)
Integrate the following models in [schema.prisma](file:///f:/xampp/htdocs_payment/be/prisma/schema.prisma) aligning with the project's standard casing and relation patterns.

```prisma
// ── ENUMS ───────────────────────────────────────────────────────────────────
enum RecoveryFlowType {
  ABANDONED_CART
  DUNNING
}

enum RecoveryTriggerType {
  PAYMENT_FAILED
  CHECKOUT_INCOMPLETE
  SUBSCRIPTION_ON_HOLD
  SUBSCRIPTION_CANCELLED
}

// ── MODELS ──────────────────────────────────────────────────────────────────
model RecoverySetting {
  id                   String   @id @default(uuid())
  businessId           String   @unique @map("business_id")
  abandonedCartEnabled Boolean  @default(false) @map("abandoned_cart_enabled")
  dunningEnabled       Boolean  @default(false) @map("dunning_enabled")
  createdAt            DateTime @default(now()) @map("created_at")
  updatedAt            DateTime @updatedAt @map("updated_at")

  business             Business @relation(fields: [businessId], references: [id], onDelete: Cascade)

  @@map("recovery_settings")
}

model RecoveryEmailTemplate {
  id          String              @id @default(uuid())
  businessId  String              @map("business_id")
  flowType    RecoveryFlowType    @map("flow_type")
  triggerType RecoveryTriggerType @map("trigger_type")
  delayHours  Int                 @map("delay_hours")
  subject     String
  body        String              @db.Text
  isActive    Boolean             @default(true) @map("is_active")
  sortOrder   Int                 @map("sort_order")
  createdAt   DateTime            @default(now()) @map("created_at")
  updatedAt   DateTime            @updatedAt @map("updated_at")

  business    Business            @relation(fields: [businessId], references: [id], onDelete: Cascade)

  @@unique([businessId, triggerType, delayHours])
  @@index([businessId])
  @@map("recovery_email_templates")
}
```

> [!NOTE]
> Add `recoverySetting RecoverySetting?` and `recoveryEmailTemplates RecoveryEmailTemplate[]` into the main `Business` model in [schema.prisma](file:///f:/xampp/htdocs_payment/be/prisma/schema.prisma). Run standard prisma generator and migration scripts after adding them.

---

### 3. Auto-Seeding (Lazy Initialization)
To avoid manual database seeds, implement a **Lazy Initialization** pattern inside the backend Recovery Service.
When `GET /v1/business/:id/recovery-settings` is called, check if a record exists in `RecoverySetting` for the active `businessId`.
*   If **not exists**:
    1.  Create `RecoverySetting` with `abandonedCartEnabled = false` and `dunningEnabled = false`.
    2.  Seed **14 default email templates** for the business in `RecoveryEmailTemplate` as specified below:

#### Default Templates Seed Data:
*   **Flow**: `ABANDONED_CART`
    *   **Trigger**: `PAYMENT_FAILED`
        *   Delay: `1` hour | Subject: `"The payment for your latest purchase could not be completed"` | Body: `"Hello, the payment for your order failed. Click here to update your card..."`
        *   Delay: `24` hours | Subject: `"Payment failed! But your order is still saved..."` | Body: `"Hi there, your payment failed yesterday. We saved your cart for you..."`
        *   Delay: `72` hours | Subject: `"Final reminder - your cart will expire soon..."` | Body: `"This is your last chance to secure your items. Update payment details now..."`
    *   **Trigger**: `CHECKOUT_INCOMPLETE`
        *   Delay: `1` hour | Subject: `"You left something in your cart"` | Body: `"We noticed you left before finishing your order. Resume checkout..."`
        *   Delay: `24` hours | Subject: `"Your order is still saved - complete when ready"` | Body: `"Your cart is waiting. Take 10% off if you complete your order today..."`
        *   Delay: `72` hours | Subject: `"Final reminder - your cart will expire soon"` | Body: `"Items in your cart are selling fast. Grab them before they expire..."`

*   **Flow**: `DUNNING`
    *   **Trigger**: `SUBSCRIPTION_ON_HOLD`
        *   Delay: `24` hours | Subject: `"Action needed - your subscription is currently on hold..."` | Body: `"Your subscription is on hold due to a billing issue. Reactivate now..."`
        *   Delay: `72` hours | Subject: `"Your subscription is on hold, update payment method..."` | Body: `"Second billing attempt failed. Please update your billing method..."`
        *   Delay: `120` hours | Subject: `"Final reminder - update payment to avoid cancellation"` | Body: `"Your access will be revoked in 48 hours unless card is updated..."`
        *   Delay: `168` hours | Subject: `"Immediate action required - subscription at risk"` | Body: `"This is your final notice. Complete billing update to retain active status..."`
    *   **Trigger**: `SUBSCRIPTION_CANCELLED`
        *   Delay: `24` hours | Subject: `"Your subscription was cancelled - reactivate anytime"` | Body: `"We are sorry to see you go! Reactivate your subscription with one-click..."`
        *   Delay: `72` hours | Subject: `"Reactivate your subscription in one step"` | Body: `"Don't lose out. Click here to resume your previous membership..."`
        *   Delay: `120` hours | Subject: `"Don't lose access - reactivate your subscription"` | Body: `"Still want back? We've reserved your previous setup. Reactivate now..."`
        *   Delay: `168` hours | Subject: `"Final reminder - reactivate your subscription"` | Body: `"This is our final reminder. We'd love to have you back! Click to reactivate..."`

---

### 4. API Endpoints (NestJS Backend)
Create a `recovery` feature module in `be/src/recovery/` exposing the following endpoints:

*   `GET /v1/business/:id/recovery-settings`
    *   **Handler**: Fetches settings (initializes and seeds if empty).
*   `PATCH /v1/business/:id/recovery-settings`
    *   **Handler**: Updates toggles: `abandonedCartEnabled`, `dunningEnabled`.
*   `GET /v1/business/:id/recovery-emails`
    *   **Handler**: Fetches all 14 `RecoveryEmailTemplate` records mapped to this `businessId`.
*   `PATCH /v1/business/:id/recovery-emails/:emailId`
    *   **Handler**: Updates specific template fields: `subject`, `body`, `isActive`.

> [!SECURITY]
> **Automatic Role Protection**: Mount `@UseGuards(JwtAuthGuard, BusinessGuard)` at the Controller class level. 
> The global `BusinessGuard` automatically checks the `x-business-id` header and **blocks all PATCH/POST/DELETE write operations** for users with a `viewer` role by returning a `403 Forbidden` response. No manual role checks inside individual endpoint handlers are required!

---

### 5. Asynchronous Email Dispatching (BullMQ Integration)
Instead of scheduling resource-heavy DB scans or cron jobs, utilize Solifyn' pre-configured **BullMQ** infrastructure to manage delayed email schedules.

*   When a webhook event occurs (e.g., `checkout.incomplete`, `invoice.payment_failed`):
    1.  Confirm that the business has `abandonedCartEnabled` or `dunningEnabled` set to `true`.
    2.  Query active (`isActive: true`) templates under the corresponding `triggerType`.
    3.  Push an asynchronous job into the queue, passing the specific `delayHours` as BullMQ's delay property:
        ```typescript
        const delayMs = template.delayHours * 60 * 60 * 1000;
        await this.recoveryQueue.add(
          'send-recovery-email',
          {
            businessId,
            customerId: customer.id,
            templateId: template.id,
            triggerType: template.triggerType,
          },
          {
            delay: delayMs, // BullMQ automatically schedules and waits before running
            jobId: `recovery:${businessId}:${customer.id}:${template.id}`, // Unique ID prevents duplicate reminders
          }
        );
        ```
*   **Job Cancellation Safeguard**:
    *   If a customer successfully pays *before* the delay timer expires, search for pending jobs in the queue using `recovery:${businessId}:${customer.id}:*` and cancel/remove them dynamically so the customer doesn't receive redundant, annoying reminders.

---

### 6. Frontend Settings Integration (Next.js Dashboard)

#### Tab Navigation Integration:
Modify [settings-tabs.client.tsx](file:///f:/xampp/htdocs_payment/fe/web/dashboard/src/features/settings/components/settings-tabs.client.tsx) to add the **Recovery** settings tab:
```typescript
const tabs = [
    { id: "business", href: "/settings/business" },
    { id: "team", href: "/settings/team" },
    { id: "account", href: "/settings/account" },
    { id: "communication", href: "/settings/communication" },
    { id: "recovery", href: "/settings/recovery" }, // Add here!
];
```
Add translation strings `"recovery": "Recovery"` in `SettingsTabs` namespace within the English [settings.json](file:///f:/xampp/htdocs_payment/fe/web/dashboard/messages/en/settings.json) and Vietnamese [settings.json](file:///f:/xampp/htdocs_payment/fe/web/dashboard/messages/vi/settings.json) translation dictionaries.

#### UI Sections & Layout:
Create `/settings/recovery/page.tsx` rendering a client page layout (`recovery-settings.client.tsx`) structured as follows:
1.  **Header**: Premium typography with recovery controls, containing description text about automated customer acquisition.
2.  **Section 1: Abandoned Cart Recovery**:
    *   Sleek container featuring an elegant toggle switch to enable/disable.
    *   Sub-layout splitting into two blocks:
        1.  *Block A*: "Emails sent to customer when payment fails"
        2.  *Block B*: "Emails sent to customer when checkout is incomplete"
    *   Each email reminder is listed inside a clean row containing: Delay Badge (e.g. `1 hour`, `1 day`, `3 days`), Subject Line preview, Status Toggle (Active/Inactive), and an **Edit** button.
3.  **Section 2: Dunning Settings**:
    *   Sleek container featuring a toggle switch to enable/disable.
    *   Sub-layout splitting into two blocks:
        1.  *Block A*: "Emails sent to customer when subscription is on hold"
        2.  *Block B*: "Emails sent to customer when subscription is cancelled"
    *   Reminders lists follow the same row details (Delay, Subject, Active Status, Edit).

---

### 7. Form Editing Sheet ([SideModal.tsx](file:///f:/xampp/htdocs_payment/fe/web/dashboard/src/components/ui/SideModal.tsx))
When the merchant clicks the **Edit** button on any template row:
*   Launch the beautiful sliding [SideModal.tsx](file:///f:/xampp/htdocs_payment/fe/web/dashboard/src/components/ui/SideModal.tsx) component.
*   Import SideModal:
    ```tsx
    import { SideModal } from "@/components/ui/SideModal";
    ```
*   Render a React Hook Form validating:
    *   `Subject` (required text input)
    *   `Body` (styled textarea/markdown support field)
    *   `isActive` (optional boolean toggle switch)
*   Include standard buttons inside SideModal's `footer` prop: **Cancel** and **Save Changes**.
*   **Toast Feedback**: On successfully submitting mutations, display the premium custom [Toast.tsx](file:///f:/xampp/htdocs_payment/fe/web/dashboard/src/components/ui/Toast.tsx) component with appropriate notices (`type="success"`, `message="Email template updated successfully"`).

---

### 8. Strict Viewer Lockdowns
*   Display a visual banner at the top of the settings page if the user role is `viewer`.
*   Directly disable all toggle switches, interactive input fields, and the "Edit" buttons on email templates for `viewer` roles (`disabled={userRole === 'viewer'}`).
