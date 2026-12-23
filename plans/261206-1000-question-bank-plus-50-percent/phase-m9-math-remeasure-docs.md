# Phase M9 — Đo lại toán + tài liệu (1 PR)

## Context links
- `plan.md` (Q36) · `phase-m0-variety-floor-test.md` · `reports/math-variety-before.md` (sinh ở M0)
- `tools/practice/repeat-report.test.ts:703-751` (khối ghi báo cáo, `REPEAT_REPORT=1`)
- `plans/261127-1620-question-variety-anti-repeat/reports/repeat-after.md` (số đo lần trước)

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 0,5 ngày · Phụ thuộc: M5 (nếu dừng ở vạch cắt) hoặc M8
- Đo lại độ lặp và độ đa dạng của toán, so với trước, kiểm ảnh chuẩn, cập nhật tài liệu. Chạy được ở bất kỳ điểm dừng nào của luồng toán.

## Key Insights
- Khối báo cáo đang ghi vào thư mục của kế hoạch cũ; M0 đã thêm `REPEAT_REPORT_DIR` (T23) → đặt biến này trỏ về thư mục kế hoạch hiện tại, báo cáo cũ không bị ghi đè.
- Ảnh chuẩn parity chỉ chụp phần hỏi bảng nhân chia ở chỗ Milo; các dạng trong M1–M8 không nằm trong cảnh chụp, trừ khi `table-facts-compare` (M7) xuất hiện ở đó → chạy `npm run test:parity` để biết chắc, chỉ chụp lại khi có khác biệt.
- `docs/project-changelog.md` do E8 và M9 cùng sửa → hai PR không mở cùng lúc.

## Requirements
1. `reports/repeat-after-variety.md|.json` (đo bằng `REPEAT_REPORT=1`) và `reports/math-variety-after.md` (số tình huống, số câu khác nhau mỗi dạng × bậc), kèm cột chênh lệch.
2. Kết luận theo đích: (a) 0 câu trùng trong lượt ở mọi bài; (b) chơi lại 5 lần gặp lại ≤ 10% — liệt kê bài chưa đạt và lý do (dự kiến B16, B52, B68 đều thuộc danh sách miễn); (c) `VARIETY_TODO` còn bao nhiêu dạng (0 nếu làm hết; 29 nếu dừng ở vạch cắt).
3. Nếu dừng ở vạch cắt: ghi rõ 29 dạng còn nợ vào `plan.md` và danh sách nợ giữ nguyên trong bài kiểm (bài kiểm vẫn xanh).
4. `docs/code-standards.md` mục toán: thêm luật "mỗi dạng ≥ 2 tình huống, ≥ 60 câu, trừ danh sách miễn", nơi đặt danh sách miễn, luật "hợp lý ngoài đời + tiếng Việt tự nhiên" (hiện chưa có trong tài liệu), bảng mẫu bắt buộc trong PR toán, không sửa `GENERIC_NOUNS`/`NAMES`.
5. `docs/project-changelog.md`: một mục cho luồng toán.

## Architecture
- Không đổi mã game.

## Related code files
Sửa: `docs/code-standards.md` (chỉ mục toán), `docs/project-changelog.md`; `tests/parity/baselines/**` chỉ khi parity báo khác (chụp trên `main`).
Tạo: ba tệp báo cáo ở trên. Xoá: không.

## Implementation Steps
1. `REPEAT_REPORT=1 REPEAT_REPORT_DIR=plans/261206-1000-question-bank-plus-50-percent/reports npx vitest run tools/practice/repeat-report.test.ts` (khoảng 45 giây); chạy hai lần, kết quả phải giống nhau.
2. Ghi `math-variety-after.md` bằng cùng lệnh đã dùng ở M0.
3. Lập bảng trước/sau; kết luận theo ba đích.
4. `npm run test:parity`; có khác biệt thì chụp lại trên `main` theo quy trình hiện có (`npm run parity:baselines`), commit riêng.
5. Sửa tài liệu, ghi nhật ký thay đổi.
6. `npm test`, `npm run lint`.

## Todo list
- [ ] Đo lại (2 lần giống nhau)
- [ ] `math-variety-after.md`
- [ ] Bảng trước/sau + kết luận
- [ ] Parity: kiểm, chụp lại nếu cần
- [ ] Tài liệu + nhật ký thay đổi
- [ ] Subagent soát độc lập

## Success Criteria
- Có số trước/sau cho cả ba đích; mọi bài chưa đạt đều có lý do nằm trong danh sách miễn hoặc có việc tiếp theo.
- Scope Contract — **Changed**: 2 tệp tài liệu, báo cáo, có thể cả ảnh chuẩn. **Impacted**: không có mã game. **Will verify**: `npm test`; `npm run test:parity`; người soát đối chiếu tài liệu với mã. **Deliberately skipped**: e2e trình duyệt.

## Risk Assessment
- Số đo cho thấy bài nào đó **tăng** lặp → không che: ghi vào báo cáo, mở việc sửa trước khi đóng kế hoạch.

## Security Considerations
- Không có.

## Next steps
- Deploy khi anh nói "deploy đi". Nếu dừng ở vạch cắt: M6–M8 chờ quyết định của anh sau khi xem số đo.
