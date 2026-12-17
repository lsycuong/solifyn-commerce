# AI Agent Handover Guide — Framer Template Entitlement Feature

Chào mừng Agent tiếp theo! Tài liệu này tóm tắt toàn bộ bối cảnh dự án, kiến trúc hiện tại, và hướng dẫn chi tiết cách thiết kế & triển khai tính năng **Framer Template Entitlement** (Phân phối Link Remix Framer độc bản).

---

## 1. Tổng Quan Dự Án & Kiến Trúc Hiện Tại

Dự án là một nền tảng Payment & Subscription cao cấp dành cho nhà sáng tạo.

### A. Công Nghệ Sử Dụng
*   **Backend**: NestJS, Prisma ORM, PostgreSQL, `@nestjs/swagger` (phát sinh OpenAPI 3.1.0).
*   **Frontend**: Next.js App Router (16.2.2 Turbopack), `next-intl` đa ngôn ngữ (12 ngôn ngữ), Tailwind CSS.
*   **Webhooks**: Tích hợp công cụ webhook **Svix** làm lõi gửi event.
*   **SDKs**: Tự động phát sinh 7 SDKs bằng OpenAPI Generator (`openapi-generator-cli.jar`): Python, Go, PHP, Java, Ruby, C#, Kotlin.
*   **Hạ Tầng VPS**:
    *   **VPS 1 (Live - api.solifyn.com)**: Chạy Live API (NestJS trong Docker).
    *   **VPS 2 (Sandbox - app.solifyn.com)**: Chạy Sandbox API (`sandbox-api.solifyn.com` - Docker) và Dashboard Frontend (`app.solifyn.com` - PM2 Cluster).

### B. Các Module Đã Hoàn Thành
1.  **Products**: Quản lý catalog sản phẩm.
2.  **Licenses**: Hệ thống khóa bản quyền (Client và Admin).
3.  **Discounts**: Mã giảm giá phần trăm hoặc số tiền cố định.
4.  **Checkout-Links**: Link thanh toán nhanh.
5.  **Customers & Collections**: Quản lý khách hàng và bộ sưu tập.
6.  **Subscription Add-ons**: Gắn add-on vào metadata sản phẩm.
7.  **Webhooks & Operational Webhooks**: CRUD webhook và signature HMAC-SHA256.
8.  **GitHub & Discord Entitlements**: Phân quyền mời vào repo GitHub hoặc gán role Discord tự động khi checkout thành công.

---

## 2. Yêu Cầu Tính Năng: Framer Template Entitlement

Mục tiêu là cho phép Merchant bán các **Framer Template** (giao diện thiết kế trên Framer). Mỗi khi khách hàng mua sản phẩm chứa entitlement này, hệ thống sẽ tự động cấp phát một link Remix độc bản, sử dụng một lần (single-use), liên kết trực tiếp với khách hàng đó.

### A. Luồng Hoạt Động (Customer Flow)
```mermaid
flowchart TD
    A[Checkout hoàn tất] --> B[Tạo Entitlement Grant status: PENDING]
    B --> C[Provisioning: Tạo single-use remix link cho khách]
    C --> D[Cập nhật status: DELIVERED]
    D --> E[Gửi link qua Email và hiển thị trên Customer Portal]
    E --> F[Khách click link -> Đăng nhập Framer -> Remix template thành công]
    
    A --> G[Refund / Cancel / Revoke]
    G --> H[Cập nhật status: REVOKED]
    H --> I[Vô hiệu hóa single-use remix link trên portal]
```

### B. Cơ Chế Tạo Mới của Merchant
1.  **Đăng ký Template gốc**: Merchant vào Dashboard, copy remix link công khai từ Framer của họ và dán vào form để lưu trữ template gốc (sinh ra `framer_template_id`).
2.  **Tạo Entitlement**: Merchant chọn loại Framer Template, gán tên và chọn template gốc vừa tạo (hoặc chọn template có sẵn).
3.  **Liên kết Product**: Merchant gắn entitlement Framer vừa tạo vào product.

---

## 3. Hướng Dẫn Triển Khai Chi Tiết (Implementation Guide)

### Bước 1: Cập Nhật Database Schema (`schema.prisma`)

Chúng ta cần lưu trữ các Framer Templates gốc của merchant và cập nhật bảng `EntitlementGrant` để lưu trữ link remix được cấp phát riêng.

Thêm các model và trường sau vào [schema.prisma](file:///f:/xampp/htdocs_payment/be/prisma/schema.prisma):

```prisma
// Thêm model mới lưu trữ danh sách các template gốc
model FramerTemplate {
  id          String   @id @default(uuid()) // sinh ID dạng tmpl_abc123 khi API trả về hoặc lưu trực tiếp
  businessId  String   @map("business_id")
  name        String
  remixLink   String   @map("remix_link")   // Link remix gốc do merchant cung cấp
  description String?  @db.Text
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  business    Business @relation(fields: [businessId], references: [id], onDelete: Cascade)
  grants      EntitlementGrant[]

  @@index([businessId])
  @@map("framer_templates")
}

// Cập nhật model EntitlementGrant hiện có
model EntitlementGrant {
  // ... các trường hiện có ...
  type             String   @default("GITHUB") // Sẽ hỗ trợ "FRAMER"
  
  // Thêm các trường phục vụ Framer
  framerTemplateId String?  @map("framer_template_id")
  framerTemplate   FramerTemplate? @relation(fields: [framerTemplateId], references: [id], onDelete: SetNull)
  framerRemixLink  String?  @map("framer_remix_link") // Link remix độc bản, single-use cấp phát cho khách hàng
}
```

*Lưu ý*: Sau khi cập nhật, nhớ chạy `npx prisma migrate dev` hoặc `npx prisma db push` để đồng bộ DB.

### Bước 2: Xây Dựng Backend API (NestJS)

1.  **Tạo Module `FramerModule`**:
    Tạo các file controller, service, DTOs trong `be/src/framer/`:
    *   `POST /v1/framer/templates` — Tạo mới template gốc.
    *   `GET /v1/framer/templates` — List danh sách template gốc của business (sử dụng `@UseGuards(BusinessGuard)`).
    *   `GET /v1/framer/templates/:id` — Lấy chi tiết.
    *   `PUT /v1/framer/templates/:id` — Cập nhật thông tin.
    *   `DELETE /v1/framer/templates/:id` — Xóa template.

2.  **Provisioning Service**:
    Viết hàm provision link trong `EntitlementService` hoặc `FramerService`:
    *   Khi có sự kiện thanh toán thành công (checkout), nếu product có entitlement loại `FRAMER`:
        *   Tạo bản ghi `EntitlementGrant` với trạng thái `PENDING`.
        *   Tạo ra một **single-use remix link** duy nhất: Có thể tạo thông qua một URL chuyển hướng nội bộ (ví dụ: `https://api.solifyn.com/v1/framer/remix/:grantId`).
        *   Khi khách hàng click vào link chuyển hướng này lần đầu:
            1.  Đánh dấu grant đó đã được kích hoạt/sử dụng trong DB (`metadata` hoặc trường `status`).
            2.  Redirect khách hàng tới URL remix gốc (`FramerTemplate.remixLink`).
            3.  Nếu click vào lần thứ hai: Hiển thị trang lỗi báo link đã hết hạn (single-use constraint).
        *   Cập nhật `EntitlementGrant.status` thành `DELIVERED`, lưu link chuyển hướng trên vào `framerRemixLink`.

3.  **Tích hợp Webhook (Svix)**:
    Khi provision link thành công hoặc thất bại, dispatch event tương ứng thông qua `SvixService`:
    *   `entitlement_grant.created`
    *   `entitlement_grant.delivered` (payload chứa `framer_remix_link`)
    *   `entitlement_grant.revoked` (khi cancel/refund)
    *   `entitlement_grant.failed`

### Bước 3: Thiết Kế Frontend Dashboard UI

Cần triển khai popup tạo entitlement dạng modal step-by-step khớp với thiết kế UI trong ảnh đính kèm:

1.  **Modal Chọn Template / Tạo Mới (Step 1)**:
    *   Đường dẫn component gợi ý: `fe/web/dashboard/src/features/products/components/products/framer-modal.client.tsx`.
    *   Cung cấp một Dropdown list các template đã tạo.
    *   Dưới Dropdown, thêm nút **`+ Create new template`** để mở Form tạo mới template trực tiếp trong modal.
    *   Form tạo mới bao gồm các trường:
        *   **Template name** (Ví dụ: `e.g. Portfolio Template`)
        *   **Remix link** (Ví dụ: `https://framer.com/projects/...`)
        *   **Description** (Mô tả tùy chọn)
2.  **Form Cài Đặt Entitlement (Step 2)**:
    *   Sau khi chọn hoặc tạo mới template, merchant nhập **Name** cho Entitlement (Ví dụ: `e.g. Premium Access`).
    *   Bấm **Attach** để liên kết entitlement này vào sản phẩm.

### Bước 4: Đa Ngôn Ngữ (i18n)
Đảm bảo tất cả các nhãn (labels), tiêu đề, placeholder trong modal đều được cấu trúc hóa trong file dịch thuật JSON (`products.json`, `common.json`) của cả 12 ngôn ngữ:
```json
"framerModal": {
  "title": "Framer Template",
  "selectTemplate": "Select a template",
  "createNewTemplate": "Create new template",
  "templateName": "Template name",
  "remixLink": "Remix link",
  "description": "Description",
  "name": "Name",
  "attach": "Attach",
  "createTemplate": "Create template"
}
```

### Bước 5: Rebuild OpenAPI & SDKs
Sau khi hoàn tất backend API, đừng quên chạy quy trình tự động hóa phát hành SDK:
```bash
# 1. Regenerate OpenAPI Spec & Code Samples
cd be
pnpm run build:openapi

# 2. Bump version & build 7 SDKs
# (Chạy script NodeJS hoặc CLI như tài liệu SDK_PUBLISHING_GUIDE.md hướng dẫn)
```

Chúc Agent tiếp theo triển khai thành công tính năng này!
