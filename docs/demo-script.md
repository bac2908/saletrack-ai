# Demo Script

Kịch bản này phù hợp cho video 60–90 giây hoặc demo trực tiếp khoảng 3–5 phút. Reset seed trước khi quay để số liệu ổn định.

## Chuẩn bị

```bash
docker compose up -d postgres
npm run prisma:deploy --workspace backend
npm run prisma:seed --workspace backend
npm run dev
```

Mở `http://127.0.0.1:5173` và đăng nhập Admin:

- Email: `admin@saletrack.ai`
- Password: `Demo@12345`

Không quay terminal, `.env`, API key hoặc màn hình nhập password.

## Demo 60–90 giây

1. **Dashboard — 10 giây:** giới thiệu KPI được tải từ PostgreSQL và quick search trên toàn hệ thống.
2. **Pipeline — 15 giây:** mở Track Record, chỉ ra năm giai đoạn và chuyển một card bằng select hoặc drag-and-drop.
3. **Audit — 10 giây:** mở biểu tượng lịch sử để cho thấy actor, timestamp và status transition.
4. **AI Insight — 20 giây:** mở biểu tượng sparkle, nhấn “Tạo insight”, giới thiệu probability, priority, risks, next actions và source badge. Nếu không có API key, nhấn mạnh local fallback được ghi nhãn rõ ràng.
5. **Secure export — 10 giây:** mở “Xuất”, chọn trạng thái và giải thích file chỉ chứa dữ liệu tài khoản được phép truy cập.
6. **RBAC — 15 giây:** đăng xuất, đăng nhập `sales@saletrack.ai`, cho thấy KPI/pipeline giảm theo Sale được giao.

## Demo kỹ thuật 3–5 phút

### 1. Domain và dashboard

- Giải thích quan hệ `Sale → Agency → TrackRecord`.
- Dashboard tổng hợp đúng scope người dùng, không phải chỉ filter ở frontend.
- Thử quick search bằng một tên như `Minh Phát` và mở kết quả liên quan.

### 2. Pipeline và audit transaction

- Vào Track Record, giữ chế độ `Pipeline`.
- Chuyển một cơ hội từ `Mới` sang `Đã liên hệ`.
- Mở lịch sử: event phải có trạng thái cũ/mới, tên actor và timestamp.
- Thêm ghi chú: `Khách hẹn trao đổi lại vào chiều thứ Sáu.`

### 3. Opportunity insight

- Chọn một cơ hội `Tiềm năng`, mở sparkle và tạo insight.
- Chỉ ra Structured Output: probability 0–100, priority, 1–3 risks, 2–3 next actions.
- Đóng rồi mở lại để cho thấy badge cache.
- Thêm business note hoặc đổi status, tạo lại và giải thích cache đã invalidated vì evidence thay đổi.

### 4. CSV reporting

- Mở modal xuất, chọn `Tiềm năng` và tải CSV.
- Giải thích UTF-8 BOM cho Excel, RFC 4180 quoting, date/status filters và formula-injection protection.
- Không cần mở file nếu thời gian demo ngắn.

### 5. Ownership scope

- Đăng nhập tài khoản Sales:
  - Email: `sales@saletrack.ai`
  - Password: `Demo@12345`
- So sánh dashboard/pipeline với Admin: Sales chỉ thấy một Sale, bốn Agency và các Track Record tương ứng.
- Giải thích API trả `403/404` khi cố truy cập dữ liệu ngoài scope; đây là server-side rule.

## Câu kết

> Dự án tập trung vào một workflow sales có thể giải thích end-to-end: dữ liệu quan hệ, bảo mật theo ownership, audit, reporting, AI đáng tin cậy và CI chạy trên PostgreSQL thật.
