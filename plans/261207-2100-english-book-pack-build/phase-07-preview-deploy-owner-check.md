# Phase 07 — Deploy preview có gói + anh thử

## Context links
- `docs/deployment-guide.md` (mục gói) · `plan.md`

## Overview
- Ưu tiên: P2 · Trạng thái: done (anh duyệt, Telegram Q43) · Công: 0,5 ngày · Phụ thuộc: 01 (đã merge), 06

## Key Insights
- Hàm đọc mật khẩu từ biến môi trường của Vercel lúc chạy; không có biến → 503. Preview dùng biến môi trường phạm vi Preview (anh tự đặt; không ai khác thấy giá trị).
- `pack:emit` chạy cổng trùng câu + emit + quét rò rỉ; build mới (`--emptyOutDir`) xóa `api/` cũ.

## Requirements
1. Build từ `main` đã có PR 01: `npx vite build --outDir .preview/deploy --emptyOutDir`.
2. `npm run pack:emit` (đủ ba gói trong `.english-pack/`) → mã thoát 0; ghi kích thước hàm.
3. `npx vercel@65.9.0 deploy .preview/deploy --yes --project mathgame` (KHÔNG `--prod`).
4. Gọi thử hàm trên preview với mật khẩu sai → 401; không có body → 400; GET → 405.
5. Nhắn anh (Telegram) đường dẫn preview + danh sách cần thử: mở khóa trên máy tính bảng và điện thoại; mỗi cuốn chơi một chặng có câu gói; thấy hình của sách; tắt mạng vẫn chơi được với gói đã lưu.

## Architecture
build → emit (cổng) → deploy preview → anh thử → chờ "deploy đi".

## Related code files
Không sửa tệp được theo dõi.

## Implementation Steps
1–5 như trên. Ghi `reports/preview-check.md` (mã thoát, kích thước, URL preview, kết quả anh thử).

## Todo list
- [ ] Build + emit xanh
- [ ] Deploy preview
- [ ] Kiểm 401/400/405
- [ ] Anh thử trên máy thật

## Success Criteria
- Anh xác nhận ba cuốn mở được, hình hiện, không lỗi.

## Risk Assessment
- Preview có bảo vệ truy cập của Vercel: dùng đường chia sẻ của dự án.

## Security Considerations
- Không in, không hỏi mật khẩu; anh tự đặt biến môi trường.

## Next steps
- Phase 08 chỉ khi anh nói "deploy đi".
