# Phase 08 — Deploy prod (chỉ khi anh nói "deploy đi")

## Context links
- `docs/deployment-guide.md` · `phase-07-preview-deploy-owner-check.md`

## Overview
- Ưu tiên: P2 · Trạng thái: done (còn sao lưu `.english-pack/` ra ngoài máy) · Công: 0,25 ngày · Phụ thuộc: 07 + lời "deploy đi"

## Key Insights
- Từ nay mọi lần deploy prod phải có `.english-pack/` trên máy deploy; thiếu là prod quay về 503. Ghi điều này vào bước kiểm trước deploy.

## Requirements
1. Cùng commit và cùng gói đã thử ở preview.
2. `npx vite build --outDir .preview/deploy --emptyOutDir` → `npm run pack:emit` (đọc dòng "packs: cec, look, look-wb", không phải "none") → `npx vercel@65.9.0 deploy .preview/deploy --prod --yes --project mathgame`.
3. Kiểm sau deploy: 401 với mật khẩu sai trên tên miền chính; anh thử mở khóa một lần.
4. Sao lưu `.english-pack/` (ngoài repo) để máy khác cũng deploy được.

## Architecture
Như phase 07, thêm `--prod`.

## Related code files
Không.

## Implementation Steps
1–4 như trên; ghi `reports/prod-deploy.md` (mã thoát, kích thước, giờ deploy).

## Todo list
- [ ] Chờ "deploy đi"
- [ ] Build + emit (packs khác none)
- [ ] Deploy prod + kiểm 401
- [ ] Sao lưu gói

## Success Criteria
- Prod trả gói cho mật khẩu đúng (anh xác nhận), 401 cho mật khẩu sai.

## Risk Assessment
- Deploy sau này từ máy không có gói sẽ âm thầm về 503: thêm bước đọc dòng "packs:" vào checklist deploy.

## Security Considerations
- Không đưa gói hay mật khẩu vào bất kỳ nơi nào được theo dõi.

## Next steps
- Đo lại độ lặp (E1) với gói thật; xử lý Q3 nếu gói lấn quá nhiều.
