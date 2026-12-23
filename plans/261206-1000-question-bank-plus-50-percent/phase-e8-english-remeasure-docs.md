# Phase E8 — Đo lại tiếng Anh + sửa tài liệu (1 PR)

## Context links
- `plan.md` · `phase-e1-english-repeat-meter.md` · `reports/english-repeat-before.md` (sinh ở E1)
- `docs/code-standards.md:46-55` · `research/researcher-01-english-draw-and-content.md` mục 7

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 0,5 ngày · Phụ thuộc: E3, và E4–E7 nếu đã xong
- Đo lại bằng máy đo E1, so với số "trước", sửa mục English trong tài liệu (đang sai nhiều chỗ), ghi nhật ký thay đổi.

## Key Insights
- Mục English của `docs/code-standards.md` lệch với mã: số chặng (8 → CEC 49, LOOK 52), số kỹ năng (41/29 → 52/46 và nhóm `en-lwb-*`), số clip, và câu "chưa có build-pack.mjs…" (đã có cả ba, đã có sách thứ ba `look-wb`).
- Hai ý ở dòng 50 và 52 (cổng LOOK, bài hằng ngày) researcher chưa kiểm → kiểm với mã trước khi sửa.
- `docs/project-changelog.md` do E8 và M9 cùng sửa → hai PR này không mở cùng lúc.

## Requirements
1. `reports/english-repeat-after.md|.json`: cùng bảng như bản "trước", thêm cột chênh lệch.
2. Kết luận theo đích: (a) 0 câu trùng trong lượt ở mọi chặng có kho ≥ số vòng; (b) chơi lại 5 lần, gặp lại ≤ 10% — liệt kê chặng chưa đạt kèm lý do (kho bị giới hạn bởi từ vựng) hoặc việc cần làm tiếp.
3. Tài liệu: sửa các số sai; thêm đoạn về `LOOK_WB_READY_STAGES`, sách `look-wb`, bộ xếp vòng theo kịch bản, luật không lặp và `seen` của tiếng Anh, xoay câu trong gói, cách thêm câu mới (trỏ tới quy trình clip).
4. Nhật ký thay đổi: một mục cho luồng tiếng Anh.

## Architecture
- Không đổi mã game. Máy đo thêm chế độ ghi bản "after" (cùng tệp test E1).

## Related code files
Sửa: `docs/code-standards.md` (chỉ mục English, dòng 46–55), `docs/project-changelog.md`, `tools/practice/english-repeat-report.test.ts` (tên tệp ra).
Tạo: `reports/english-repeat-after.md|.json`. Xoá: không.

## Implementation Steps
1. Chạy máy đo, ghi bản "after"; thêm assertion khoá kết quả: tổng câu trùng trong lượt = 0 cho các chặng đủ kho.
2. Lập bảng trước/sau trong PR; đánh dấu chặng chưa đạt 10%.
3. Đối chiếu từng câu của mục English với mã (`english-books.ts`, `english-skill-entries.test.ts`, `tools/english-pack/`, `look-wb-stage-table.ts`), sửa.
4. Ghi `docs/project-changelog.md`.
5. `npm test`, `npm run lint`.

## Todo list
- [ ] Đo lại, ghi báo cáo
- [ ] Bảng trước/sau
- [ ] Sửa mục English của `code-standards.md`
- [ ] Nhật ký thay đổi
- [ ] Subagent soát độc lập (đối chiếu tài liệu với mã)

## Success Criteria
- Đích 1 đạt ở mọi chặng đủ kho; đích 2 có số cho từng chặng và danh sách chặng chưa đạt.
- Mục English không còn câu nào sai so với mã (người soát kiểm từng câu).
- Scope Contract — **Changed**: 2 tệp tài liệu, 1 tệp test của máy đo, báo cáo. **Impacted**: không có mã game. **Will verify**: `npm test` một lần; người soát đối chiếu tài liệu. **Deliberately skipped**: e2e, parity.

## Risk Assessment
- Vài chặng không thể đạt 10% vì kho bị từ vựng của sách giới hạn (chủ đề 4–8 từ). Không ép: ghi rõ là giới hạn của sách.

## Security Considerations
- Tài liệu không ghi mật khẩu gói, không trích câu của sách.

## Next steps
- Tuỳ số đo: đợt sau cho bài tiếng Anh trong Luyện tập hôm nay, hoặc cho các chặng look-wb khi anh mở thêm.
