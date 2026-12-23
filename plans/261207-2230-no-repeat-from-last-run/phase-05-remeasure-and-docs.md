# Phase 05 — Đo lại + tài liệu

## Context links
- `reports/last-run-overlap-before.md|json` (phase 01)
- `docs/code-standards.md` (mục "Item variety (anti-repeat)", dòng 70-84), `docs/system-architecture.md`, `docs/project-changelog.md`

## Overview
- Priority: P2 · Status: completed · Effort: 1 ngày
- Chạy lại máy đo trên main sau 02–04, so với số nền, ghi tài liệu. Không đổi mã game.

## Key Insights
- Máy đo đã có cột "trùng lượt trước" và "bắt buộc" (phase 01) và giả lập dùng cùng `mergeAvoid` (phase 02, 03) → số đo phản ánh đúng game.
- Các ô kho nhỏ phải hiện rõ là ô miễn với lý do, giống danh sách miễn cũ.

## Requirements
- Báo cáo `reports/last-run-overlap-after.md|json` + `reports/last-run-overlap-final.md` (tóm tắt tiếng Việt cho anh: đích nào đạt, ô nào miễn, vì sao).
- Test chốt trong máy đo: mọi bài/chặng/hôm nay có trùng ≤ bắt buộc (đỏ nếu vượt) — để lần thêm nội dung sau không làm lùi.
- Tài liệu: `docs/code-standards.md` thêm luật "mọi nơi rút câu nối `previous` của lượt gần nhất qua `mergeAvoid`; khoá `math3d.lastRunItems` chỉ trên máy, không vào mã lưu"; `docs/system-architecture.md` thêm bộ nhớ lượt gần nhất cạnh `math3d.runStarts`; changelog một dòng (bé thấy được).

## Architecture
Không có thay đổi kiến trúc; chỉ chạy công cụ và ghi tài liệu.

## Related code files
- Sửa: `tools/practice/last-run-overlap.test.ts` (thêm test chốt), `docs/code-standards.md`, `docs/system-architecture.md`, `docs/project-changelog.md`
- Tạo: ba báo cáo trong `reports/`

## Implementation Steps
1. `REPEAT_REPORT=1 REPEAT_REPORT_DIR=<plan>/reports npx vitest run tools/practice` trên main mới nhất; ghi sha.
2. So từng dòng với số nền; liệt kê ô còn > 0 và chứng minh mỗi ô = bắt buộc (kho nhỏ).
3. Thêm test chốt "trùng ≤ bắt buộc".
4. Sửa tài liệu; kiểm liên kết và tên khoá.
5. `npx vitest run tools/practice`, `npm run lint`.

## Todo list
- [ ] Đo lại, ghi sha
- [ ] Báo cáo after + final (tiếng Việt)
- [ ] Test chốt
- [ ] Docs + changelog

## Success Criteria
- Trùng với lượt trước = 0% ở mọi kỹ năng có kho ≥ 2 × phần, trên bài, hôm nay, màn toán, chặng tiếng Anh; còn lại = mức bắt buộc, có tên trong báo cáo.
- Bài một bảng (B5, B6, B9–B12) hộp ≥ 2: (phép, cách hỏi) trùng = 0%.
- Trong lượt vẫn 0 câu trùng.
- **Scope Contract**
  - Changed: test chốt, docs, báo cáo.
  - Impacted: không có mã game.
  - Will verify: `tools/practice` một lần ở cổng cuối; `npm test` toàn bộ một lần trước khi đóng kế hoạch.
  - Deliberately skipped: e2e, parity (không đổi mã game).

## Risk Assessment
- Số đo phụ thuộc hạt giống → giữ `REPEAT_SEED`; ghi sha.
- Docs chỉnh song song với kế hoạch khác → chỉ một PR sửa `docs/` lúc một thời điểm.

## Security Considerations
- Không có.

## Next steps
- Báo anh kết quả; ô miễn nào anh muốn thêm câu thì mở kế hoạch nội dung riêng.
