# Sổ Tay Vận Hành — Solifyn Backend

> **Thư mục làm việc trên VPS:**
> ```bash
> cd /www/wwwroot/api.solifyn.com/solifyn-server
> ```

---

## Tắt dự án hoàn toàn

```bash
docker compose down
```

> Dữ liệu PostgreSQL và logs **không bị mất** — chúng được lưu qua Docker Volume trên ổ cứng VPS.

---

## Khởi động dự án

```bash
docker compose up --scale app=2 -d
```

> Thay `2` bằng số instances mong muốn (khuyến nghị: 2GB RAM → 2 instances, 4GB RAM → 4 instances).

---

## Restart nhanh (không xóa container)

```bash
docker compose restart app
```

---

## Xem logs

```bash
# Xem logs realtime tất cả instances
docker compose logs -f app

# Xem 100 dòng gần nhất rồi theo dõi tiếp
docker compose logs --tail=100 -f app

# Xem logs 1 instance cụ thể
docker compose logs -f solifyn-server-app-1
```

> Nhấn `Ctrl + C` để thoát màn hình log — ứng dụng vẫn chạy bình thường.

---

## Kiểm tra trạng thái

```bash
# Xem tất cả containers (trạng thái, port)
docker compose ps

# Xem CPU / RAM từng container (realtime)
docker stats --no-stream

# Xem RAM tổng VPS
free -h
```

---

## Deploy khi có code mới

### Tình huống 1 — Chỉ pull code, không có migration

```bash
git pull origin main
docker compose build app
docker compose up --scale app=3 -d --no-deps app
# Đảm bảo Nginx khởi chạy và restart để nhận diện IP container mới (tránh lỗi 502 cache)
docker compose up -d nginx
docker compose restart nginx
```

### Tình huống 2 — Có migration/cập nhật DB mới

```bash
git pull origin main
docker compose build app
docker compose run --rm app sh -c "npx prisma db push --accept-data-loss"
docker compose up --scale app=3 -d --no-deps app
# Đảm bảo Nginx khởi chạy và restart để nhận diện IP container mới (tránh lỗi 502 cache)
docker compose up -d nginx
docker compose restart nginx
```

### Tình huống 3 — Deploy nhanh 1 lệnh (không có migration)

```bash
git pull origin main && docker compose build app && docker compose up --scale app=3 -d --no-deps app && docker compose up -d nginx && docker compose restart nginx
```

> Flag `--no-deps` = chỉ rebuild `app`, **không đụng** đến `db`, `redis` đang chạy — không có downtime. Lệnh `restart nginx` chỉ mất 1-2 giây nên không ảnh hưởng.

---

## Prisma / Database

```bash
# Chạy migration (khi có schema mới)
docker compose run --rm app sh -c "npx prisma migrate deploy"

# Mở Prisma Studio (xem dữ liệu trực quan) — chạy local, không dùng trên VPS
npx prisma studio
```

---

## ⚙️ Cấu hình instances

| RAM VPS | Số instances khuyến nghị | Lệnh |
|---------|--------------------------|------|
| 1 GB    | 1                        | `docker compose up -d` |
| 2 GB    | 2                        | `docker compose up --scale app=2 -d` |
| 4 GB    | 4                        | `docker compose up --scale app=4 -d` |
| 8 GB    | 6-8                      | `docker compose up --scale app=6 -d` |

---

## Xử lý sự cố

```bash
# Container bị crash liên tục → xem lý do
docker compose logs app 3>&1 | tail -50

# Nginx Docker không start → kiểm tra config
docker compose logs nginx

# Xóa toàn bộ và build lại từ đầu (cẩn thận: volumes vẫn giữ)
docker compose down
docker compose build --no-cache
docker compose up --scale app=3 -d
```

---

## Cấu trúc Services

```
Internet (HTTPS)
    ↓
Nginx aapanel :443   ← SSL, domain api.solifyn.com
    ↓ proxy_pass localhost:8000
Nginx Docker  :8000  ← Load balancer nội bộ (least_conn)
    ↓
app-1  app-2  app-3  app-4  ← NestJS instances
    ↓           ↓
  PostgreSQL   Redis
```
