# Screenshot Guide

Các ảnh cũ trong thư mục này được tạo trước đợt nâng cấp authentication, pipeline, AI insight và CI. Hãy chụp lại **sáu ảnh canonical** bên dưới từ phiên bản hiện tại; sau khi có ảnh mới, có thể xóa hoặc archive các ảnh QA cũ.

## 1. Chuẩn bị dữ liệu và ứng dụng

Từ repository root:

```bash
docker compose up -d postgres
npm run prisma:deploy --workspace backend
npm run prisma:seed --workspace backend
npm run dev
```

Mở `http://127.0.0.1:5173` và đăng nhập:

- Admin: `admin@saletrack.ai`
- Password: `Demo@12345`

Seed lại ngay trước khi chụp để số lượng mặc định là 12 Sales, 42 Agencies và 210 Track Records.

## 2. Tiêu chuẩn ảnh

- Dùng Chrome hoặc Edge desktop; kích thước cửa sổ khoảng **1920 × 1080**.
- Dùng cùng một theme cho toàn bộ ảnh; dark theme hiện phù hợp nhất với visual identity của dự án.
- Browser zoom 90–100%. Riêng ảnh pipeline có thể dùng 80–90% để thấy đủ năm cột.
- Chờ loading hoàn tất, đóng DevTools/bookmark bar và tránh để con trỏ che nội dung.
- Chụp phần nhìn thấy trong viewport, không cần full-page rất dài.
- Không chụp terminal, `.env`, cookie, password đang nhập hoặc OpenAI API key.
- Ghi đè đúng filename; ưu tiên PNG, không chỉnh sửa số liệu bằng phần mềm ảnh.

Trên Windows, có thể dùng `Win + Shift + S`. Nếu muốn kích thước ổn định hơn, mở DevTools (`F12`), bật Device Toolbar (`Ctrl + Shift + M`), nhập viewport desktop rồi dùng Command Menu (`Ctrl + Shift + P`) → `Capture screenshot`.

## 3. Sáu ảnh bắt buộc

### A. `dashboard.png`

1. Đăng nhập Admin và ở route `/`.
2. Giữ trạng thái mặc định, không mở search dropdown.
3. Ảnh cần thấy navigation, tài khoản Admin, KPI, chart/tóm tắt điều hành và nút xuất báo cáo.

Mục tiêu: ảnh hero đầu tiên trong GitHub README.

### B. `pipeline.png`

1. Mở `Track Record` → chọn chế độ `Pipeline`.
2. Xóa nội dung search nếu có.
3. Cuộn ngang board về đầu và điều chỉnh zoom để thấy đủ năm cột: Mới, Đã liên hệ, Tiềm năng, Đã chốt, Thất bại.
4. Chụp trước khi thay đổi trạng thái card để số liệu seed còn cân bằng.

Mục tiêu: cho thấy tính năng khác biệt hơn CRUD table thông thường.

### C. `ai-insight.png`

1. Trong pipeline, chọn một card ở cột `Tiềm năng` và bấm biểu tượng sparkle.
2. Nhấn `Tạo insight`, chờ kết quả hoàn tất.
3. Cuộn modal về đầu để ảnh thấy source badge, priority, win probability, summary và phần đầu của risks/actions.
4. Có thể chụp `Phân tích cục bộ`; không cần API key thật. Badge này chứng minh fallback minh bạch.

Mục tiêu: ảnh nổi bật nhất cho phần AI trong CV/GitHub.

### D. `activity-history.png`

1. Chọn một card và chuyển trạng thái một lần.
2. Bấm biểu tượng lịch sử, thêm ghi chú: `Khách hẹn trao đổi lại vào chiều thứ Sáu.`
3. Chụp modal khi timeline thấy event vừa đổi trạng thái, business note, actor và timestamp.

Mục tiêu: chứng minh audit trail và business workflow.

### E. `export-modal.png`

1. Trong Track Record, bấm `Xuất`.
2. Chọn trạng thái `Tiềm năng`; để search và ngày trống.
3. Chụp modal thấy thông báo ownership scope, status/date filters và nút `Tải CSV`.

Mục tiêu: thể hiện reporting và security awareness.

### F. `sales-scope.png`

1. Đăng xuất Admin, đăng nhập `sales@saletrack.ai` với password demo.
2. Mở Dashboard hoặc Track Record pipeline.
3. Chụp khi account `Sales Demo`/role Sales và số liệu scope nhỏ hơn Admin đều nhìn thấy.

Mục tiêu: minh họa RBAC + ownership bằng giao diện, không chỉ bằng tài liệu.

## 4. Ảnh tùy chọn

- `sales-page.png`: danh sách Sales với search/pagination và action buttons của Admin.
- `agencies-page.png`: Agency list cho thấy quan hệ với Sale.
- `mobile-dashboard.png`: responsive check ở viewport khoảng 390 × 844.

Các ảnh tùy chọn hữu ích cho report dài, nhưng không nên đưa quá 4–6 ảnh vào README chính.

## 5. Checklist trước khi gửi lại

- [ ] Sáu filename bắt buộc tồn tại trong `screenshots/`.
- [ ] Không ảnh nào còn dòng “SQLite”.
- [ ] Không ảnh nào có loading/error/toast che nội dung chính.
- [ ] Số liệu giữa dashboard và pipeline hợp lý sau cùng một lần seed.
- [ ] Không lộ secret hoặc dữ liệu cá nhân thật.
- [ ] Text sắc nét khi xem ở 100%.

Sau khi chụp xong, gửi lại sáu file hoặc đặt chúng trực tiếp vào thư mục này. Bước cuối sẽ là kiểm tra từng ảnh, tối ưu README gallery và loại bỏ ảnh QA cũ.
