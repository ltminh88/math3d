# Phase 1: Luật chọn câu, nhớ 72 câu, máy đo có gói sách

## Context links
[plan.md](plan.md) · [bảng đo](reports/measure-per-stage-2026-12-24.md) · [test cũ phải sửa](tests-to-edit.md)

## Overview
Ưu tiên cao nhất. Trạng thái: done (24/12). Chỉ đổi mã, chưa viết câu nào, mà bé đã gặp nhiều câu khác nhau gấp 1,6 lần.

## Key Insights
- `src/ui/english/english-run-round.ts` hỏi `pickPackItem` trước; có câu sách vừa ô là dùng, dù bé đã gặp. Câu tự viết
  chỉ hiện khi không câu sách nào vừa ô.
- `RECENT_ITEMS_KEPT = 24` dùng chung cho toán và tiếng Anh. Ô có nhiều câu hơn 24 vẫn chỉ quay vòng khoảng 28 câu.
- Nhớ 72 câu là đủ: Extra đi từ ×1,25 lên ×1,99. Chọn ngẫu nhiên thay cho chọn câu đầu tiên không khác gì (đã thử).

## Requirements
- Thứ tự mới: câu sách của chặng này chưa gặp → câu tự viết hoặc sinh ra chưa gặp → câu sách của chặng trước chưa gặp →
  câu gặp lâu nhất. `value-check` luôn lấy câu sách, vì tranh của nó vẽ mới mỗi lần.
- Tiếng Anh nhớ 72 câu mỗi kỹ năng; toán giữ 24.
- Không có gói sách thì thứ tự chọn câu y như cũ, chỉ nhớ lâu hơn.

## Architecture
- Tệp mới `src/english/engine/book-or-own-item.ts`: nhận câu sách mà `pickPackItem` đưa và hàm rút câu tự viết, trả về
  câu nào được chơi. `pickPackItem` không đổi nên test cũ của nó giữ nguyên.
- `rememberSeen(stat, fp, kept = RECENT_ITEMS_KEPT)`; `session-recorder.ts` đưa 72 cho kỹ năng tiếng Anh.
- Dữ liệu này chỉ nằm trên máy, không vào mã lưu. Nhiều nhất khoảng 100 KB cho một hồ sơ.

## Related code files
- Sửa: `src/ui/english/english-run-round.ts` (gần 200 dòng, tách phần chọn câu ra tệp riêng), `src/learning/recent-items.ts`,
  `src/learning/session-recorder.ts`, `vite.config.ts` (bộ nhớ đệm tiếng đọc 500 → 4 000 clip, khoảng 28 MB nếu bé nghe hết).
- Tạo: `src/english/engine/book-or-own-item.ts` và test; `tools/practice/english-pack-repeat-report.test.ts` (đọc gói
  trên máy, chỉ in số đếm; máy không có gói thì tự bỏ qua).

## Implementation Steps
1. Test đỏ trước: câu tự viết phải hiện ra khi câu sách của ô đã gặp hết; tiếng Anh nhớ 72 câu, toán vẫn 24.
2. Viết `book-or-own-item.ts`, nối vào vòng chơi, tách tệp cho dưới 200 dòng.
3. Chuyển script đo tạm thành máy đo có gói; ghi lại bảng.
4. Bộ test đầy đủ, e2e tiếng Anh, soát độc lập.

## Todo list
- [x] Test đỏ
- [x] Luật chọn câu
- [x] Nhớ 72 câu
- [x] Máy đo có gói: [kết quả](reports/phase-01-measure-with-packs.md)
- [x] Bộ nhớ đệm tiếng đọc
- [x] Soát độc lập, CI, gộp

## Success Criteria
Bảng đo trùng cột "Luật + nhớ" (sai số ≤ 3%). Extra: câu tự viết hiện ra trên 0% ở mọi chặng có câu tự viết.

## Risk Assessment
- Bé gặp câu sách ít đi: câu sách của chặng vẫn đi trước, nên trong 24–72 câu đầu bé vẫn gặp đủ câu sách.
- Test chạy theo hạt giống có thể đổi câu: chỉ khi có gói; test không gói phải xanh nguyên vẹn.

## Security Considerations
Máy đo không ghi chữ nào của sách ra tệp hay ra màn hình.

## Next steps
Phase 2–5 dùng máy đo này để biết chặng nào còn thiếu.
