# Portfolio Pack — SaleTrack AI

Nội dung dưới đây có thể dùng cho CV, GitHub và phần giới thiệu khi phỏng vấn. Chỉ thêm deployment URL sau khi ứng dụng thực sự được deploy và kiểm tra.

## One-line description

SaleTrack AI is a full-stack sales pipeline application with role-based data ownership, audit history, secure CSV reporting, and explainable AI-assisted opportunity insights.

## Mô tả ngắn bằng tiếng Việt

Ứng dụng quản lý pipeline bán hàng theo luồng `Sale → Agency → TrackRecord`, hỗ trợ phân quyền theo vai trò và dữ liệu sở hữu, lịch sử hoạt động, xuất CSV an toàn và AI insight có cache/fallback minh bạch.

## CV entry — English

**SaleTrack AI — Full-stack Sales Pipeline & AI Opportunity Assistant**  
React 19, TypeScript, Node.js 24, Express 5, PostgreSQL 18, Prisma 7, Zod 4, OpenAI Responses API, GitHub Actions

- Built a role-based sales pipeline across 5 opportunity stages with server-enforced `ADMIN`/`MANAGER`/`SALES` policies and ownership-scoped queries.
- Implemented PostgreSQL-backed sessions, `HttpOnly` cookies, scrypt password hashing, activity audit trails, secure filtered CSV exports, and spreadsheet formula-injection protection.
- Integrated structured OpenAI opportunity insights with persisted cache invalidation, privacy-safe identifiers, rate limiting, and a deterministic no-key fallback for reliable demos.
- Added 15 unit tests and 87 PostgreSQL-backed API integration assertions; automated formatting, linting, type checks, builds, migrations, seeding, security audit, and tests in GitHub Actions.

## CV entry — Tiếng Việt

**SaleTrack AI — Hệ thống quản lý pipeline và trợ lý cơ hội bán hàng**  
React 19, TypeScript, Node.js 24, Express 5, PostgreSQL 18, Prisma 7, Zod 4, OpenAI Responses API, GitHub Actions

- Xây dựng pipeline 5 giai đoạn với phân quyền `ADMIN`/`MANAGER`/`SALES` và ownership filtering được thực thi tại backend.
- Triển khai session PostgreSQL, cookie `HttpOnly`, scrypt password hashing, activity audit, CSV có filter theo quyền và bảo vệ formula injection.
- Tích hợp AI insight theo Structured Outputs, cache invalidation, rate limit, privacy-safe identifier và local fallback để demo ổn định khi không có API key.
- Thiết lập 15 unit tests, 87 API integration assertions trên PostgreSQL thật và CI tự động cho format, lint, typecheck, build, migration, seed, audit và test.

## GitHub repository description

```text
Role-based sales pipeline with PostgreSQL audit history, secure CSV reporting, and structured AI opportunity insights — React, Express, Prisma, OpenAI, CI.
```

## 30-second interview pitch

> SaleTrack AI là dự án full-stack mình hiện đại hóa để mô phỏng một workflow sales thực tế. Điểm chính không chỉ là CRUD: tài khoản Sales chỉ thấy dữ liệu được giao, mọi thay đổi pipeline có audit history, báo cáo CSV dùng đúng ownership scope, và AI insight có schema, cache invalidation cùng fallback nên vẫn demo được khi không có API key. Mình cũng dựng CI với PostgreSQL thật và hơn 100 kiểm tra unit/integration để chứng minh các luồng này hoạt động.

## 3-minute technical walkthrough

1. **Domain:** `Sale` quản lý nhiều `Agency`; mỗi `Agency` có nhiều `TrackRecord` trong năm trạng thái pipeline.
2. **Security:** opaque session token nằm trong cookie `HttpOnly`; database chỉ giữ token hash. Middleware kiểm tra role, service query kiểm tra ownership.
3. **Consistency:** shared Zod contracts được frontend/backend dùng chung; status changes và audit event được ghi trong cùng PostgreSQL transaction.
4. **AI:** backend chỉ gửi context đã được authorize; output phải khớp schema, không lưu response ở provider, có cached result và deterministic fallback.
5. **Quality:** unit tests bao phủ contract/utility/rules; integration suite khởi tạo dữ liệu và gọi API thật; GitHub Actions lặp lại môi trường đó với PostgreSQL 18 service.

## Điểm nên nhấn mạnh khi phỏng vấn intern/fresher

- Có thể giải thích luồng request từ React service → Express route → validation → authorization → service → Prisma.
- Hiểu khác nhau giữa authentication, role authorization và ownership authorization.
- Biết lý do dùng shared contract thay vì lặp type/validation ở hai phía.
- Biết fallback và cache giúp tính năng AI đáng tin cậy hơn một API call trực tiếp như thế nào.
- Có bằng chứng test/CI thay vì chỉ nói ứng dụng “đã chạy”.

## Giới hạn nên nói thẳng

- Đây là portfolio/demo system, chưa phải SaaS multi-tenant production.
- Chưa có deployment automation, production observability, secret manager và email/password recovery.
- Seed data, demo password và local AI fallback chỉ phục vụ trình diễn.
- Win probability là gợi ý hỗ trợ quyết định, không phải mô hình dự báo đã được huấn luyện trên dữ liệu thực.

## Links checklist

Trước khi gửi CV, điền và kiểm tra:

- Repository: `https://github.com/bac2908/saletrack-ai`
- CI: `https://github.com/bac2908/saletrack-ai/actions/workflows/ci.yml`
- Live demo: chỉ thêm sau khi deploy thành công
- Demo video: tùy chọn, 60–90 giây theo [`docs/demo-script.md`](demo-script.md)
- Screenshots: làm theo [`screenshots/README.md`](../screenshots/README.md)
