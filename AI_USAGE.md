# AI Usage — SaleTrack AI

Tài liệu này mô tả trung thực cách AI được sử dụng để hiện đại hóa SaleTrack AI, cách các đề xuất được kiểm chứng và những giới hạn còn lại. AI đóng vai trò trợ lý phân tích và lập trình; quyết định phạm vi được chia thành từng bước nhỏ, sau mỗi bước đều có build, test hoặc kiểm tra giao diện phù hợp.

## 1. Công cụ và phạm vi sử dụng

- ChatGPT/Codex: đọc repository, phân tích khoảng cách kỹ thuật, đề xuất thứ tự nâng cấp, chỉnh sửa code và tài liệu.
- OpenAI Responses API: tính năng của chính sản phẩm, dùng Structured Outputs để tạo insight cơ hội bán hàng theo schema cố định.
- AI không được dùng để sinh dữ liệu khách hàng thật. Repository chỉ chứa dữ liệu demo do seed tạo ra.
- API key không xuất hiện ở frontend, source code, screenshot hoặc tài liệu; CI luôn chạy với `OPENAI_API_KEY` rỗng.

## 2. Những phần AI đã hỗ trợ

### Phân tích và hiện đại hóa kiến trúc

- Chuyển dự án thành TypeScript monorepo gồm `frontend`, `backend` và `packages/contracts`.
- Chuẩn hóa Node.js 24, React 19, Express 5, Zod 4, Prisma 7 và PostgreSQL 18.
- Tách route, controller, service, validation, database access và shared API contracts.

### Authentication, authorization và security

- Bổ sung session lưu trong PostgreSQL, cookie `HttpOnly`, scrypt password hashing và logout invalidation.
- Thiết kế ba role `ADMIN`, `MANAGER`, `SALES` và ownership filtering ở service layer.
- Bổ sung Helmet, login throttling, CORS allowlist và request/environment validation.

### Nghiệp vụ và UX

- Pipeline năm giai đoạn, chuyển trạng thái bằng drag-and-drop hoặc select có khả năng truy cập bằng bàn phím.
- Activity history có actor, timestamp, status transition và business note.
- CSV reporting theo quyền truy cập, có search/status/date filter và bảo vệ spreadsheet formula injection.
- Giao diện tiếng Việt, quick search và responsive layout.

### AI Opportunity Insight

- Dữ liệu cơ hội được kiểm tra quyền trước khi phân tích.
- OpenAI output phải đi qua shared Zod schema: summary, win probability, priority, risks và next actions.
- Request dùng `store: false`, privacy-safe hashed identifier, timeout và rate limit.
- Khi không có API key hoặc provider lỗi, local heuristic trả cùng contract và UI ghi rõ nguồn kết quả.
- Insight được cache trong PostgreSQL và tự mất hiệu lực khi dữ liệu cơ hội hoặc activity thay đổi.

### Testing, CI và documentation

- Node.js built-in test runner kiểm tra shared contracts, CSV security và AI fallback.
- Smoke suite kiểm tra API thật với PostgreSQL cho auth/RBAC, export, insight, pipeline và activity history.
- GitHub Actions chạy format, lint, typecheck, build, unit tests, migration, seed, integration tests và dependency audit.
- AI hỗ trợ soạn README, architecture, API, testing, demo và portfolio documentation; nội dung cũ không còn đúng đã được loại bỏ.

## 3. Chỉ dẫn đại diện đã sử dụng

Các câu dưới đây được sửa chính tả để dễ đọc nhưng giữ nguyên ý định của phiên làm việc:

```text
Hãy đọc lại dự án. Tôi muốn cập nhật dự án để phù hợp với công nghệ hiện nay
và đủ tốt để đưa vào CV intern/fresher. Hãy làm từng bước một.
```

```text
Hãy tiếp tục bước tiếp theo, nhưng chỉ hoàn thành một bước rồi báo lại những gì
đã thay đổi và cách kiểm chứng.
```

Khi triển khai từng phần, yêu cầu được cụ thể hóa thêm bằng các ràng buộc từ codebase: giữ backward compatibility của API khi hợp lý, không đưa secret vào client, kiểm tra quyền ở server và luôn có cách demo không tốn chi phí provider.

## 4. Ví dụ AI có thể sai và cách kiểm soát

### Email được `trim` quá muộn

Shared login schema ban đầu kiểm tra định dạng email trước khi loại bỏ khoảng trắng. Unit test mới đã phát hiện trường hợp `"  ADMIN@SALETRACK.AI  "` bị từ chối. Schema được sửa để preprocess khoảng trắng trước, sau đó mới validate và lowercase.

### Tài liệu cũ không còn khớp code

Một số nội dung cũ vẫn mô tả SQLite, không authentication và không automated tests dù code đã chuyển sang PostgreSQL/RBAC/CI. Cách xử lý là đối chiếu tài liệu với `package.json`, Prisma schema, routes và test scripts rồi viết lại thay vì tiếp tục vá từng đoạn.

### Không tin trực tiếp vào nội dung do model sinh

AI insight không được trả thẳng về UI. Backend yêu cầu Structured Output, parse lại bằng shared Zod schema, giới hạn số phần tử/độ dài và chuyển sang deterministic fallback nếu provider trả lỗi hoặc dữ liệu không hợp lệ.

### Authorization không chỉ nằm ở giao diện

Ẩn nút trên frontend không đủ bảo mật. Role middleware chặn hành động không hợp lệ, còn service query áp ownership scope để tài khoản `SALES` không thể đọc hoặc sửa dữ liệu của Sale khác bằng cách gọi API trực tiếp.

## 5. Bằng chứng kiểm chứng

Các lệnh chính chạy từ repository root:

```bash
npm run verify
npm run test:integration
npm audit --omit=dev
```

Trạng thái tại thời điểm hoàn thiện tài liệu:

- 15/15 unit tests đạt.
- 87/87 API integration assertions đạt trên PostgreSQL 18 sạch, đã migrate và seed.
- Prettier, ESLint, TypeScript và production builds đạt.
- Production dependency audit: 0 vulnerability.
- OpenAI provider contract được kiểm tra bằng local mock server; CI không gọi API trả phí.

Chi tiết nằm trong [`docs/testing.md`](docs/testing.md) và workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## 6. Trách nhiệm của ứng viên khi trình bày

Ứng viên nên tự giải thích được:

1. Quan hệ `Sale → Agency → TrackRecord` và lý do ownership đi qua các quan hệ này.
2. Vì sao session token chỉ lưu dạng hash và được đặt trong cookie `HttpOnly`.
3. Vì sao CSV formula injection là vấn đề bảo mật dù file chỉ dùng để báo cáo.
4. Cache key của insight thay đổi khi business evidence thay đổi như thế nào.
5. Sự khác nhau giữa OpenAI insight và deterministic local fallback.
6. Test nào là unit, test nào dùng API/PostgreSQL thật và GitHub Actions khởi tạo môi trường ra sao.

Không nên nhận là tự viết thủ công mọi dòng code. Cách trình bày chính xác là: AI hỗ trợ phân tích và triển khai, còn phạm vi được quyết định theo từng bước và kết quả được kiểm chứng bằng contracts, automated tests, integration tests và review tài liệu.

## 7. Giới hạn hiện tại

- Chưa có production deployment, managed secrets hay observability stack.
- Seed account dùng chung mật khẩu demo và tuyệt đối không phù hợp cho production.
- Insight là decision support, không phải cam kết kết quả bán hàng.
- Screenshot portfolio cần được chụp lại từ phiên bản hiện tại; xem [`screenshots/README.md`](screenshots/README.md).
