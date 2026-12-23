# Phase M0 — Bài kiểm "2 tình huống, 60 câu" + danh sách miễn (1 PR)

## Context links
- `plan.md` (Q34) · `tests-to-edit.md` (T20–T23) · `math-wording-pr-recipe.md`
- `research/researcher-02-math-thin-skills.md` mục 1, 4
- `plans/261127-1620-question-variety-anti-repeat/reports/repeat-after.md:199-221` (33 ô đã chấp nhận)
- `tools/practice/repeat-metrics.ts` (`countShapes`), `pool-counting.ts` (`countSkill`)

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 0,5 ngày · Không bị chặn · Làm đầu tiên của luồng toán
- Viết bài kiểm máy cho đích số 3, kèm danh sách miễn có lý do và danh sách "còn nợ". Mỗi PR M1–M8 rút dạng của mình khỏi danh sách nợ. Không đổi câu hỏi nào.

## Key Insights
- 99 dạng có một kiểu bài; 29 dạng trong số đó thuộc danh sách miễn → còn 70 dạng phải làm.
- Số trong brainstorm (3 000 lần rút) và trong `repeat-after.md` (2 000 lần rút) lệch nhau ở vài ô → M0 đo lại bằng một bộ tham số cố định và lấy đó làm chuẩn.
- Các ô dưới 60 nằm ngoài 33 ô cũ: `meas-ruler-read` bậc 1, `mul-div-zero-one` bậc 1 (sẽ lớn lên khi M4, M7 thêm tình huống) và `time-unit-convert` bậc 1 (bị luật nội dung giới hạn, Q34).
- Các số ghim độ lặp trong `repeat-report.test.ts` sẽ đổi mỗi lần kho lớn lên → đổi sang `≤` một lần ở đây để M1–M8 không phải đụng tệp đó (T20–T22).

## Danh sách miễn (29 dạng một kiểu bài + các ô nhiều kiểu bài)
| Nhóm | Dạng | Lý do |
|---|---|---|
| Tờ tiền | `money-recognize`, `money-exchange`, `money-total-notes` | Tiền Việt Nam chỉ có vài mệnh giá |
| Số La Mã | `roman-to-number`, `number-to-roman`, `roman-sequence`, `roman-clock-hour` | Lớp 3 chỉ học đến XX |
| Đọc phân số | `fraction-read`, `fraction-shaded`, `fraction-of-set-circle` (bậc 1) | Chỉ có 1/2 đến 1/9 |
| Đồng hồ, lịch | `clock-read-hour-half`, `clock-read-5min`, `months-days-count`, `time-set-clock` (bậc 1), `clock-sang-chieu-24h` (bậc 1) | Số giờ, số tháng có hạn |
| Hình nhỏ | `geo-midpoint`, `geo-midpoint-length`, `geo-radius-diameter`, `geo-solid-parts` (bậc 1), `meas-perimeter-square`, `meas-area-square`, `meas-area-rect` (bậc 1) | Số ≤ 100 nên ít bộ số |
| Nhẩm tròn chục, trăm, nghìn | 6 dạng `mul/div-tens|hundreds|thousands-mental` | Khoảng nhẩm có hạn |
| Khác | `num-neighbors-1000` (bậc 2), `div-reduce-times` (bậc 1), `chance-dice` (bậc 1), `meas-ml`, `meas-ml-calc`, `meas-temperature` (bậc 1) | Đã chấp nhận ở đợt trước |

Dạng miễn thì miễn cả hai luật trong đợt này.

## Requirements
1. Luật máy: với mỗi dạng × bậc 1–3 ngoài danh sách miễn: `countShapes ≥ 2` và `countSkill(...).distinct ≥ 60` (tham số cố định, ghi trong tệp).
2. `VARIETY_ALLOW`: mỗi mục có lý do bằng chữ. `VARIETY_TODO`: 70 dạng, chia theo phase M1–M8.
3. Bài kiểm xanh ngay từ đầu và chỉ siết dần: (a) dạng không miễn, không nợ → phải đạt; (b) dạng trong danh sách nợ mà đã đạt → đỏ, buộc rút khỏi danh sách; (c) không dạng nào vừa miễn vừa nợ; (d) mọi id trong hai danh sách là id thật.
4. Sửa T20–T23 theo bảng.
5. Ghi `reports/math-variety-before.md`: mỗi dạng × bậc số tình huống và số câu khác nhau.

## Architecture
- `tools/practice/variety-floor-lists.ts` (danh sách miễn, danh sách nợ) + `tools/practice/variety-floor.test.ts` (luật). Dùng lại `countShapes`, `countSkill`; không viết bộ đếm mới.

## Related code files
Tạo: `tools/practice/variety-floor-lists.ts`, `variety-floor.test.ts`, `reports/math-variety-before.md`.
Sửa: `tools/practice/repeat-report.test.ts:466-467,478,480,488-490,745`.
Xoá: không.

## Implementation Steps
1. Viết bài kiểm với hai danh sách rỗng → đỏ, in ra mọi ô chưa đạt (đây là bước "đỏ ở assertion").
2. Điền danh sách miễn theo bảng trên; phần còn lại vào `VARIETY_TODO` theo phase. Đối chiếu: đúng 70 dạng; lệch thì ghi rõ dạng nào và vì sao trong PR.
3. Sửa T20–T23; chạy `tools/practice/` → xanh.
4. Ghi `math-variety-before.md`.
5. `npm run typecheck`, `npm test`, `npm run lint`.

## Todo list
- [ ] Bài kiểm đỏ với danh sách rỗng
- [ ] Danh sách miễn + danh sách nợ
- [ ] T20–T23
- [ ] `math-variety-before.md`
- [ ] Subagent soát độc lập

## Success Criteria
- `VARIETY_TODO` có 70 dạng (hoặc con số đo được kèm giải thích); bài kiểm xanh; không câu hỏi nào đổi (seed pin xanh nguyên).
- Scope Contract — **Changed**: 2 tệp mới, 1 tệp test theo bảng. **Impacted**: không có mã game. **Will verify**: `tools/practice/*.test.ts`, seed pin. **Deliberately skipped**: e2e, parity, `REPEAT_REPORT=1`.

## Risk Assessment
- Bài kiểm chạy chậm (161 dạng × 3 bậc) → dùng 1 000 lần rút cho tình huống, giới hạn đếm 60 cho số câu (dừng sớm khi đủ).
- Số đo cho ra khác 70 → không ép cho khớp; báo anh con số thật.

## Security Considerations
- Không có.

## Next steps
- M1.
