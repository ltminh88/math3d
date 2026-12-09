# Toán: đo lại sau M1–M8 (M9)

**Tóm tắt:** cả 161 dạng toán đã đạt luật "ít nhất 2 tình huống và 60 câu khác nhau" ở mọi bậc không được miễn:
131 dạng đạt cả 3 bậc (trước M1 là 61, sau M5 là 104), 30 dạng còn lại nằm trong danh sách miễn như cũ. Danh sách
nợ `VARIETY_TODO` về **0** (70 → 27 → 0). Trong một lượt chơi không còn câu lặp.

Đo ngày 2026-12-09 trên `main` `a7d0cad9` (đã có M8 #204, M7 #205, M6 #207). Lần đo M9 trước (#202, 2026-12-07,
`ab0e1858`) chỉ phủ M1–M5; lần này đo lại đủ M1–M8 bằng đúng cách cũ. Số chi tiết: `math-variety-after.md` (từng
dạng × bậc, M0 → nay) và `repeat-after-variety.md|.json` (máy đo lặp). Số trước: `math-variety-before.md` (M0).

## Kết luận theo ba đích

| Đích | Trước (M0) | Sau M1–M5 | Sau M1–M8 | Kết quả |
|---|---|---|---|---|
| 1. Không câu trùng trong một lượt | 0 | 0 | 0 | đạt |
| 2. Chơi lại 5 lần, gặp lại ≤ 10% | 15/81 bài vượt | 15/81 | 20/81 (lượt dài 10 câu) | chưa đạt — chỉ phép bảng và dạng miễn, bảng dưới |
| 3. Mỗi dạng × bậc ≥ 2 tình huống và ≥ 60 câu (trừ miễn) | 61/161 dạng | 104/161 | **131/161 + 30 miễn** | **đạt hết** |

## Đích 3: đa dạng tình huống

| Chỉ số | Trước (M0) | Sau M1–M5 | Sau M1–M8 |
|---|---|---|---|
| Dạng đạt cả 3 bậc (không cần miễn) | 61 | 104 | **131** |
| Ô dạng × bậc đạt luật (trên 483; 70 ô miễn) | 248 | 356 | **413** (mọi ô không miễn) |
| Dạng chỉ có 1 tình huống ở cả 3 bậc | 61 | 29 | 15 (đều trong danh sách miễn) |
| Dạng có ít nhất 1 bậc chỉ 1 tình huống | 89 | 46 | 19 (đều là bậc miễn) |
| `VARIETY_TODO` (dạng nợ) | 70 | 27 | **0** |
| `VARIETY_ALLOW` (dạng / ô bậc miễn) | 30 / 70 | 30 / 70 | 30 / 70 |

Mỗi phase rút khỏi danh sách nợ:

| Phase | PR | Số dạng | Dạng |
|---|---|---|---|
| M1 Suy luận | #183 | 8 | `div-rem-floor`, `pattern-add`, `pattern-sub`, `pattern-skip-count`, `expr-order`, `expr-brackets`, `choose-all-correct`, `expr-choose-sign` |
| M2 Toán có lời, tiền, bảng số liệu | #184 | 11 | `mul-2d-1d-wp`, `div-2d-1d-wp`, `unknown-add-sub-wp`, `unknown-mul-div-wp`, `money-change-back`, `money-pick-notes`, `money-wp`, `tally-count`, `table-max-min`, `table-fill-missing`, `chance-bag` |
| M3 Hình học, chu vi, diện tích | #198 | 10 | `geo-circle-parts`, `geo-right-angle`, `geo-count-right-angles`, `geo-collinear`, `meas-perimeter-polygon`, `meas-perimeter-rect`, `meas-wp-fence`, `meas-temperature-compare`, `meas-area-equal`, `meas-area-rect` |
| M4 Đo độ dài | #186 | 9 | `meas-ruler-read`, `meas-mm-convert`, 7 dạng `meas-len-*` |
| M5 Thời gian, phân số | #187 | 5 | `fraction-of-set-number`, `clock-read-minute`, `times-order-digital`, `calendar-weekday`, `calendar-days-between` |
| M6 Số, làm tròn | #207 | 8 | `num-compare-1000`, `num-compare-10000`, `num-compare-100000`, `num-sequence-1000`, `num-expand-100000`, `round-which-place`, `num-order-100000`, `num-neighbors-1000` |
| M7 Cộng trừ, bảng nhân chia | #205 | 8 | `add-sub-mental-round`, `add-sub-1000-chain`, `add-missing-digit`, `add-sub-number-line`, `add-sub-match`, `mul-chain-operators`, `mul-div-zero-one`, `table-facts-compare` |
| M8 Nhân chia số lớn | #204 | 11 | `mul-3d-1d`, `mul-4d-1d`, `mul-5d-1d`, `div-3d-1d`, `div-4d-1d`, `div-5d-1d`, `div-2d-1d-remainder`, `div-3d-1d-remainder`, `div-4d-1d-remainder`, `div-5d-1d-remainder`, `div-reduce-times` |
| **Cộng** | | **70** | 70 → 0 |

Ba ô từng dưới 60 câu ở M6–M8 nay đã qua ngưỡng: `num-neighbors-1000` bậc 2 27 → 635, `mul-div-zero-one` bậc 1
54 → 501, `div-reduce-times` bậc 1 48 → 96 (ô mỏng nhất, vẫn trên 60). Ô mỏng khác ngoài danh sách miễn:
`meas-mm-convert` bậc 1 (2 / 60, sát ngưỡng, không đổi từ M4 — bậc 1 chỉ có 20 cặp mm–cm). Bảng A của máy đo lặp:
ô dưới 60 câu 35 → 33 → 30.

Thước đo giữ nguyên: mọi dạng ngoài 27 dạng M6–M8 ra đúng từng con số như lần đo M9 trước.

Bài kiểm `tools/practice/variety-floor.test.ts` xanh với `TODO_CEILING = 0`: không dạng nào ngoài danh sách miễn
bị trượt, không ô miễn nào đã đạt.

## Danh sách miễn (không đổi: 30 dạng, 70 ô bậc)

| Nhóm | Dạng | Lý do |
|---|---|---|
| Tờ tiền | `money-recognize`, `money-exchange`, `money-total-notes` | Tiền Việt chỉ có vài mệnh giá |
| Số La Mã | `roman-to-number`, `number-to-roman`, `roman-clock-hour` | Lớp 3 chỉ đến XX |
| Đọc phân số | `fraction-read`, `fraction-shaded`, `fraction-of-set-circle` | Chỉ 1/2 đến 1/9 |
| Đồng hồ, lịch | `clock-read-hour-half`, `months-days-count`; bậc 1 của `clock-read-5min`, `time-set-clock`, `clock-sang-chieu-24h`, `time-unit-convert` (Q34) | Số giờ, số tháng có hạn |
| Hình nhỏ | `geo-midpoint`, `geo-midpoint-length`, `meas-perimeter-square`, `meas-area-square`; `geo-radius-diameter` bậc 1, 3; `geo-solid-parts` bậc 1 | Số ≤ 100 nên ít bộ số |
| Nhẩm tròn chục, trăm, nghìn | `mul/div-tens-mental`, `mul/div-hundreds-mental` bậc 1, 2; `mul/div-thousands-mental` cả 3 bậc | Khoảng nhẩm có hạn |
| Chấp nhận từ đợt trước | `chance-dice` bậc 1, `meas-ml` bậc 1, 2, `meas-temperature` bậc 1 | Ô mỏng đã duyệt ở kế hoạch chống lặp |

Danh sách ở `tools/practice/variety-floor-lists.ts`.

## Đích 2: 20 bài còn gặp lại > 10% trong 5 lượt trước

Từ #210 (Q38) một lượt "Ôn theo bài" có 10 câu thay cho 6: 10 lần chơi lại là 100 câu, 5 lượt trước chứa 50 câu.
Kho nhỏ bị phủ kín nhanh hơn, nên tỉ lệ của bài có kho nhỏ tăng; số không so thẳng được với lần đo trước (60 câu).

| Bài | Gặp lại | Lý do | Việc tiếp |
|---|---|---|---|
| B4, B5, B6, B9, B10, B11, B12 (bảng nhân chia 2–9) | 25–48% (trước 38–62%) | Câu là phép trong bảng (mỗi bảng khoảng 20 phép, 10 câu một lượt) | Giảm nhờ cách hỏi mới (#218); khác lượt liền trước đã 0% (`261207-2230-.../reports/last-run-overlap-final.md`) |
| B15, B41, B8 (luyện tập, ôn nhân chia) | 42%, 12%, 11% | Phép bảng; B15 thêm `fraction-read` (miễn) | Như trên |
| B68, B47, B14 | 42%, 41%, 31% | Tờ tiền, số La Mã, đọc phân số (miễn) | Miễn |
| B17, B16 | 38%, 28% | `geo-radius-diameter` bậc 1, `geo-midpoint` bậc 1 (miễn, kho 12) | Miễn |
| B56, B57 | 25%, 14% | `mul-thousands-mental`, `div-thousands-mental` (miễn) | Miễn |
| B21, B52, B32 | 15%, 14%, 11% | `geo-solid-parts` bậc 1, `meas-area-square`, `meas-ml` bậc 1 (miễn) | Miễn; mới vượt 10% vì lượt dài 10 câu |

Không câu gặp lại nào thuộc 70 dạng M1–M8. Năm bài mới vượt 10% (B16, B21, B32, B52, B57) đều do dạng miễn và lượt
dài hơn, không do dạng mới.

## Kiểm tra đã chạy (mã thoát thật, trên `a7d0cad9`)

| Lệnh | Kết quả |
|---|---|
| `REPEAT_REPORT=1 REPEAT_REPORT_DIR=… npx vitest run tools/practice/repeat-report.test.ts -t "repeat baseline report"` | 1 xanh, 0 (bảng dựng 2 lần, giống hệt) |
| Tệp test tạm đếm `countShapes` / `countSkill` (như M0) và nhóm câu gặp lại theo kỹ năng | 1 xanh, 0; đã xoá trước khi commit |
| `npx vitest run tools/practice` (gồm `variety-floor.test.ts` và test chốt mới `last-run-overlap-guard.test.ts`) | 101 xanh, 6 bỏ qua (chỉ chạy khi `REPEAT_REPORT=1`), 0 |
| `npx tsc --noEmit` | 0 |

Parity không chạy lại: M9 chỉ đổi báo cáo và tài liệu, không đổi mã game.
