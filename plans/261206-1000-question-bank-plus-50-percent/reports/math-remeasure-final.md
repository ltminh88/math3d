# Toán: đo lại sau M1–M5 (M9)

**Tóm tắt:** 104/161 dạng toán đã có ít nhất 2 tình huống và 60 câu khác nhau ở cả 3 bậc (trước là 61). Còn 27 dạng chưa đạt, đúng là phần M6–M8 đang chờ anh quyết. Trong một lượt chơi không còn câu lặp.

Đo ngày 2026-12-07 trên `main` `ab0e1858` (đã có M3, PR #198). Luồng toán dừng ở vạch cắt M5 (Q36); M6–M8 chờ anh
quyết. Số chi tiết: `math-variety-after.md` (từng dạng × bậc, trước → sau) và `repeat-after-variety.md|.json`
(máy đo lặp). Số trước: `math-variety-before.md` (M0).

## Kết luận theo ba đích

| Đích | Trước (M0) | Sau M1–M5 | Kết quả |
|---|---|---|---|
| 1. Không câu trùng trong một lượt | 0 ở mọi bài, hôm nay, màn | 0 ở mọi bài, hôm nay, màn | đạt |
| 2. Chơi lại 5 lần, gặp lại ≤ 10% | 15/81 bài vượt | 15/81 bài vượt (B16 10,0 → 8,3%) | chưa đạt — bảng dưới |
| 3. Mỗi dạng × bậc ≥ 2 tình huống và ≥ 60 câu (trừ miễn) | 61/161 dạng đạt cả 3 bậc | **104/161** | đạt cho M1–M5; còn 27 dạng nợ M6–M8 |

## Đích 3: đa dạng tình huống

| Chỉ số | Trước | Sau |
|---|---|---|
| Dạng đạt cả 3 bậc (không cần miễn) | 61 | **104** |
| Ô dạng × bậc đạt luật (trên 483) | 248 | **356** |
| Dạng chỉ có 1 tình huống ở cả 3 bậc | 61 | 29 |
| Dạng có ít nhất 1 bậc chỉ 1 tình huống | 89 | 46 |
| `VARIETY_TODO` (dạng nợ) | 70 | **27** |
| `VARIETY_ALLOW` (dạng / ô bậc miễn) | 30 / 70 | 30 / 70 |

Mỗi phase rút khỏi danh sách nợ:

| Phase | PR | Số dạng | Dạng |
|---|---|---|---|
| M1 Suy luận | #183 | 8 | `div-rem-floor`, `pattern-add`, `pattern-sub`, `pattern-skip-count`, `expr-order`, `expr-brackets`, `choose-all-correct`, `expr-choose-sign` |
| M2 Toán có lời, tiền, bảng số liệu | #184 | 11 | `mul-2d-1d-wp`, `div-2d-1d-wp`, `unknown-add-sub-wp`, `unknown-mul-div-wp`, `money-change-back`, `money-pick-notes`, `money-wp`, `tally-count`, `table-max-min`, `table-fill-missing`, `chance-bag` |
| M3 Hình học, chu vi, diện tích | #198 | 10 | `geo-circle-parts`, `geo-right-angle`, `geo-count-right-angles`, `geo-collinear`, `meas-perimeter-polygon`, `meas-perimeter-rect`, `meas-wp-fence`, `meas-temperature-compare`, `meas-area-equal`, `meas-area-rect` |
| M4 Đo độ dài | #186 | 9 | `meas-ruler-read`, `meas-mm-convert`, 7 dạng `meas-len-*` |
| M5 Thời gian, phân số | #187 | 5 | `fraction-of-set-number`, `clock-read-minute`, `times-order-digital`, `calendar-weekday`, `calendar-days-between` |
| **Cộng** | | **43** | 70 → 27 |

Kế hoạch ghi 41 dạng cho M1–M5; thực tế 43 vì M0 thêm 3 dạng "chưa có phase" vào M2 (`unknown-*-wp`,
`table-max-min`) và review M0 chuyển `meas-area-rect` từ miễn sang nợ (M3). Ngoài danh sách, M3 thêm tình huống
cho `geo-shape-count` (đã đạt sẵn, 2 → 4 tình huống).

Mọi dạng M1–M5 giờ có ≥ 2 tình huống và ≥ 60 câu ở cả 3 bậc. Ô mỏng nhất: `meas-mm-convert` bậc 1 (2 / 60, sát
ngưỡng, không đổi so với trước — bậc 1 chỉ có 20 cặp mm–cm), `geo-right-angle` bậc 1 (2 / 192), `meas-wp-fence`
(2 / 176). Vài dạng có số câu khác nhau giảm (vd. `money-change-back` bậc 1 1009 → 652, `mul-2d-1d-wp` bậc 3
1719 → 938) vì lượt rút chia cho 2 tình huống; vẫn xa ngưỡng 60.

Bài kiểm `tools/practice/variety-floor.test.ts` xanh: không dạng nào ngoài hai danh sách bị trượt, không dạng nợ
nào đã đạt mà còn nằm trong danh sách, không ô miễn nào đã đạt.

## Còn nợ: 27 dạng (M6–M8, chờ anh quyết)

| Phase | Dạng (tình huống / câu ở bậc 1, 2, 3) |
|---|---|
| M6 Số, làm tròn (8) | `num-compare-1000` (1/1999, 1/1974, 1/1775), `num-compare-10000` (1/≥2000 ở bậc 1), `num-compare-100000` (1 ở bậc 1, 2), `num-sequence-1000` (1/807, 1/794, 1/1222), `num-expand-100000` (1 ở bậc 1, 2), `round-which-place` (1 ở cả 3 bậc), `num-order-100000` (1 ở bậc 3), `num-neighbors-1000` (1/591, **1/27**, 1/1171) |
| M7 Cộng trừ, bảng nhân chia (8) | `add-sub-mental-round` (**1/90** bậc 1), `add-sub-1000-chain`, `add-missing-digit`, `add-sub-number-line`, `add-sub-match`, `mul-chain-operators` (1 ở cả 3 bậc), `mul-div-zero-one` (**1/54** bậc 1), `table-facts-compare` (1/305 bậc 1) |
| M8 Nhân chia số lớn (11) | `mul-3d-1d`, `mul-4d-1d`, `mul-5d-1d`, `div-3d-1d`, `div-4d-1d`, `div-5d-1d` (1 ở bậc 1), `div-2d-1d-remainder` (1/92, 1/256, 1/139), `div-3d-1d-remainder`, `div-4d-1d-remainder`, `div-5d-1d-remainder` (1 ở cả 3 bậc), `div-reduce-times` (1/**48**, 1/1336, 1/801) |

Đều là dạng tính trần: số câu đã nhiều (đa số > 500), chỉ thiếu tình huống thứ hai. Ba ô dưới 60 câu
(`num-neighbors-1000` bậc 2, `mul-div-zero-one` bậc 1, `div-reduce-times` bậc 1) cần thêm cả bộ số.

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

Danh sách ở `tools/practice/variety-floor-lists.ts`. Không ô miễn nào đã đạt luật (bài kiểm sẽ đỏ nếu có).

## Đích 2: 15 bài còn gặp lại > 10%

| Bài | Gặp lại | Lý do | Việc tiếp |
|---|---|---|---|
| B4, B5, B6, B9, B10, B11, B12 (bảng nhân chia 2–9) | 38–62% | Câu là phép trong bảng (mỗi bảng khoảng 20 phép); luật "2 tình huống" đo theo dạng, không theo phép bảng | Ngoài phạm vi đợt này; đợt chống lặp trước đo riêng có "lên hộp" thì các bài này về 0% (`plans/261127-1620-.../reports/repeat-after.md`), máy đo này không bật lên hộp |
| B41 Ôn nhân chia, B15 Luyện tập chung, B8 Luyện tập chung | 33%, 28%, 15% | Phần lớn khoá là phép bảng (B15 66/76, B8 66/101) | Như trên; B8 còn `mul-div-zero-one` (M7) |
| B17 Hình tròn | 30% | `geo-radius-diameter` miễn bậc 1, 3 | Miễn |
| B47 Số La Mã | 25% | 3 dạng La Mã miễn | Miễn |
| B56 Nhân số bốn chữ số | 25% | `mul-thousands-mental` miễn; `mul-4d-1d` nợ M8, `mul-chain-operators` nợ M7 | M7, M8 |
| B68 Tiền Việt Nam | 20% | 3 dạng tờ tiền miễn | Miễn |
| B14 Một phần mấy | 17% | 3 dạng đọc phân số miễn | Miễn |

B4 tăng 58,3 → 61,7% và B15 26,7 → 28,3%: dạng mới thêm tình huống trong bài làm xáo thứ tự rút phép bảng; câu lặp
vẫn là phép bảng, không phải câu của dạng mới. Anh đã cho trần B4 ≤ 37/60 (Q40). Không bài nào khác tăng.

## Kiểm tra đã chạy (mã thoát thật)

| Lệnh | Kết quả |
|---|---|
| `REPEAT_REPORT=1 REPEAT_REPORT_DIR=… npx vitest run tools/practice/repeat-report.test.ts` | 27/27 xanh, 0 (bảng dựng 2 lần, giống hệt) |
| Cùng lệnh trên `aca28b02` (số "trước") | 1 xanh, 26 bỏ qua theo `-t`, 0 |
| `npx vitest run tools/practice/` (gồm `variety-floor.test.ts`) | 58 xanh, 4 bỏ qua, 0 |
| `npx tsc --noEmit` | 0 |
| `npm run lint` | 0 (10 cảnh báo có sẵn) |
| `npm run test:parity` | **1** — 19/20 xanh; `language-en` desktop lệch 1 878 điểm ảnh (0,2%) ở `language-en--play.dom.png` |

Parity: cảnh lệch là bản đồ làng ở chế độ tiếng Anh, không có câu toán; nhìn bằng mắt giống hệt ảnh chuẩn. Ảnh
chuẩn chụp lần cuối ở `a435fd76` (2026-12-06), trước các PR #178–#199, nên chỗ lệch có từ trước M9 (M9 chỉ đổi
tài liệu). Chưa chụp lại: theo quy trình, chụp lại trên `main` bằng `npm run parity:baselines`, commit riêng.

Không đổi mã game hay mã test; bảng số liệu sinh bằng một tệp test tạm (gọi `countShapes`, `countSkill` như M0),
đã xoá trước khi commit.
