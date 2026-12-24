# Phase 5: LOOK Extra 6 chặng và Vở bài tập 4 chặng còn mỏng

## Context links
[plan.md](plan.md) · [bảng đo](reports/measure-per-stage-2026-12-24.md) ·
`plans/261217-1610-look1-extra-exercises-book-plus-30-percent/phase-06-own-items-plus-30-percent-and-clips.md`

## Overview
Ưu tiên vừa. Trạng thái: pending. Sau phase 1, 51 trên 57 chặng Extra đã đạt mà không cần viết gì. Còn 6 chặng.

## Requirements
147 câu tự viết, đúng ô đang thiếu:
| Chặng | Tên | Gặp lại sau phase 1 | Ô cần thêm |
|---|---|---|---|
| 4 | U1 · 3&4 | 52% | đọc và trả lời 33, điền từ 10 |
| 5 | U1 · 5&6 | 18% | điền từ 11 |
| 12 | U3 · 1&2 | 16% | xếp thẻ thành câu 7, điền từ 3 |
| 13 | U3 · 3&4 | 16% | xếp thẻ thành câu 28, trong đó 18 câu là điền từ có hình (xem bên dưới) |
| 17 | U4 · 3&4 | 33% | đọc và trả lời 26 |
| 28 | U6 · 7 & ôn | 34% | điền từ 29 |

Thêm sau khi đo lại phase 1 ([kết quả](reports/phase-01-measure-with-packs.md)): bốn chặng Vở bài tập 8 U5, 9 U6, 11 U7, 15 U10
thiếu một ít (39 → 77, 44 → 80, 44 → 77, 78 → 108 câu khác nhau). Đo từng ô rồi viết đúng số câu thiếu, khoảng 10 câu mỗi chặng.

Thêm sau khi soát phase 1: năm chặng dồn vào một dạng bài khi bé đã gặp hết câu của sách (tới 7 trên 10 câu xếp thẻ, xem cuối
[kết quả](reports/phase-01-measure-with-packs.md)). Viết câu điền từ có hình cho các ô ấy, từ và hình của mình, chọn tay để chỉ
một đáp án đúng, đủ cho 8 lượt đầu: chặng 1 cần 8 câu, chặng 12 cần 12, chặng 14 cần 19, chặng 43 cần 17 (thêm 56 câu); chặng 13
cần 18, nằm trong 28 câu đã có ở bảng vì đó chính là các ô đang phải thay bằng xếp thẻ.

Luật cũ của Extra giữ nguyên: Q153 (không trùng câu bộ sinh làm ra), Q155 (đúng/sai chỉ khác khung thì không tính), Q157
(đồ trong hình thuộc từ của phần đó).

## Related code files
- Tạo: `src/english/content/look-ex/look-ex-own-items-thin-stages.ts` và test; nối vào `look-ex-own-items.ts`.
- Sửa: dòng tổng trong `tools/english-audio/collect-items.test.ts`.

## Implementation Steps
1. Test đỏ: mỗi chặng trong bảng đủ số câu ở đúng ô; 8 lượt đầu của mỗi chặng Extra không lượt nào có một dạng quá 4 trên 10 câu.
2. Câu, tiếng đọc, đo lại, soát độc lập.

## Todo list
- [ ] 6 chặng Extra
- [ ] Điền từ có hình cho 5 chặng dồn một dạng
- [ ] 4 chặng Vở bài tập
- [ ] Đo lại, soát, gộp

## Success Criteria
Cả 6 chặng Extra gặp lại ≤ 10%; 4 chặng Vở bài tập gấp đôi hôm nay hoặc gặp lại ≤ 10%; trong 8 lượt đầu không lượt
Extra nào có một dạng quá 4 trên 10 câu.

## Risk Assessment
Câu trùng ý trong cùng một chặng: `look-ex-own-items-diversity-rules.ts` chặn.

## Security Considerations
Như phase 4.

## Next steps
Phase 6 đo lại.
