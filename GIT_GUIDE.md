# 📝 Sổ Tay Hướng Dẫn Git Push - Solifyn Payment

Dự án này sử dụng cấu trúc thư mục lồng nhau gồm **4 Git repositories độc lập**. Dưới đây là danh sách lệnh và cách push code cho từng phần.

---

## 📌 1. Danh sách các Repository & Remote URL

| Thư mục (Folder) | Mô tả | Remote URL |
| :--- | :--- | :--- |
| **Root (Thư mục gốc)** | Chứa toàn bộ Speakeasy SDKs, docs và cấu trúc tổng | `https://github.com/LeSyCuong/fynpayments.git` |
| **`be`** | Backend API (NestJS) | `https://github.com/solifyn/server.git` |
| **`fe/web/dashboard`** | Merchant Dashboard (Next.js) | `https://github.com/solifyn/app.git` |
| **`fe/web/sub-domain`** | Storefront Sub-domain Pages (Next.js) | `https://github.com/solifyn/sub-domain.git` |
| **`fe/web/marketing/solifyn`** | Marketing Website (Next.js) | `https://github.com/solifyn/marketing.git` |


---

## 🚀 2. Quy trình Push Code Từng Thư Mục

Mỗi khi bạn sửa code ở bất kỳ folder nào bên dưới, hãy mở Terminal chuyển đến (hoặc mở Cwd tại) folder đó và chạy các lệnh tương ứng:

### 🔹 BACKEND (`be`)
Thư mục: `f:\xampp\htdocs_payment\be`
```bash
# 1. Di chuyển vào thư mục be
cd be

# 2. Add toàn bộ thay đổi ở Backend
git add .

# 3. Commit thay đổi
git commit -m "feat: Message"

# 4. Push lên GitHub của solifyn/server
git push origin main
```

---

### 🔹 MERCHANT DASHBOARD (`fe/web/dashboard`)
Thư mục: `f:\xampp\htdocs_payment\fe\web\dashboard`
```bash
# 1. Di chuyển vào thư mục dashboard
cd fe/web/dashboard

# 2. Add toàn bộ thay đổi ở Dashboard
git add .

# 3. Commit thay đổi
git commit -m "feat: Message"

# 4. Push lên GitHub của solifyn/app
git push origin main
```

---

### 🔹 STOREFRONT SUB-DOMAIN (`fe/web/sub-domain`)
Thư mục: `f:\xampp\htdocs_payment\fe\web\sub-domain`
```bash
# 1. Di chuyển vào thư mục sub-domain
cd fe/web/sub-domain

# 2. Add toàn bộ thay đổi ở storefront
git add .

# 3. Commit thay đổi
git commit -m "feat: [ghi mô tả ngắn gọn thay đổi ở đây]"

# 4. Push lên GitHub của solifyn/sub-domain
git push origin main
```

---

### 🔹 MARKETING WEBSITE (`fe/web/marketing/solifyn`)
Thư mục: `f:\xampp\htdocs_payment\fe\web\marketing\solifyn`
```bash
# 1. Di chuyển vào thư mục marketing/solifyn
cd fe/web/marketing/solifyn

# 2. Add toàn bộ thay đổi ở Marketing
git add .

# 3. Commit thay đổi
git commit -m "feat: [ghi mô tả ngắn gọn thay đổi ở đây]"

# 4. Push lên GitHub của solifyn/marketing
git push origin main
```

---

### 🔹 ROOT REPO (Thư mục ngoài cùng)
Thư mục: `f:\xampp\htdocs_payment`
*(Thường dùng khi bạn cập nhật file tài liệu ở root, các SDKs tự sinh, Speakeasy config, v.v.)*
```bash
# 1. Trở về thư mục gốc ngoài cùng
cd ..
cd ..
# Hoặc mở một terminal mới tại thư mục gốc

# 2. Add các file thay đổi (ví dụ: README.md, GIT_GUIDE.md, sdks/)
git add .

# 3. Commit thay đổi
git commit -m "docs: [ghi mô tả thay đổi ở đây]"

# 4. Push lên GitHub cá nhân LeSyCuong/fynpayments
git push origin main
```

---

## 💡 Mẹo & Lưu ý Quan Trọng

1. **Tránh add nhầm file môi trường (`.env`):**
   * Các file `.env`, `.env.local` đã được cấu hình trong `.gitignore` để không bị push lên GitHub lộ thông tin bảo mật. 
   * Tuy nhiên, nếu bạn tạo file env mới hãy chắc chắn kiểm tra bằng lệnh `git status` trước khi commit xem có file `.env` nào bị liệt kê không.
2. **Kiểm tra trạng thái trước khi commit:**
   * Hãy luôn chạy lệnh `git status` ở thư mục hiện hành để biết chính xác các file nào sắp sửa được add và commit.
3. **Lấy code mới nhất từ remote (nếu có người khác cùng dev):**
   * Chạy lệnh `git pull origin main` ở folder tương ứng trước khi sửa code để tránh conflict.
