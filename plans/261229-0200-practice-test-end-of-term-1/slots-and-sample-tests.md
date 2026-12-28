# Bảng ô câu, mã kỹ năng thật và hai đề mẫu

Đo trên `main` ngày 29/12/2026 (`df1a8bc0`), riêng bốn mã hình/vị trí lớp 1 đo trên nhánh
`muse-sun/grade1-shapes-and-places` (`2be349d2`) vì khối 5 chưa gộp. Mỗi ô rút ngẫu nhiên 1 kỹ
năng trong bể; kỹ năng đã rút ở ô trước bị loại khỏi các ô sau, nên một đề không lặp kỹ năng.
Bậc là bậc của ô (5 câu bậc 1, 3 câu bậc 2, 2 câu bậc 3), không theo hộp Leitner.

**Loại kỹ năng bể hẹp:** kỹ năng × bậc có dưới 60 câu khác nhau trong 2 000 lần rút (sàn đa dạng
sẵn có của game, `tools/practice/variety-floor-lists.ts`) không vào bể. Số đo ghi ở mục loại trừ.

## Lớp 3 — bài 1–44
| Ô | Vùng (bài) | Bậc | Bể mã kỹ năng | Ôn lại mở |
|---|---|---|---|---|
| 1 | Số đến 1 000 (1) | 1 | `num-read-write-1000` `num-place-value-1000` `num-compare-1000` `num-order-1000` `num-neighbors-1000` `num-sequence-1000` | Bài 1 |
| 2 | Cộng, trừ trong 1 000 (2–3) | 1 | `add-sub-1000` `add-sub-mental-round` `add-sub-1000-wp` `unknown-add-sub` `unknown-add-sub-wp` | Bài 2 |
| 3 | Bảng nhân, bảng chia (4–6, 8–13) | 1 | `table-facts-compare` `pattern-skip-count` `unknown-mul-div` `unknown-mul-div-wp` `mul-div-zero-one` | Bài 9 |
| 4 | Một phần mấy (14) | 1 | `fraction-pick-picture` `fraction-of-set-number` `fraction-wp` | Bài 14 |
| 5 | Hình học (16–21) | 1 | `geo-shape-classify` `geo-shape-count` `geo-right-angle` `geo-count-right-angles` `geo-solid-identify` `geo-collinear` `geo-polyline-length` `geo-circle-parts` | Bài 19 |
| 6 | Nhân, chia trong 100 (23, 25–27) | 2 | `mul-2d-1d` `mul-2d-1d-wp` `div-2d-1d` `div-2d-1d-wp` `div-2d-1d-remainder` `div-rem-floor` `div-rem-ceil` | Bài 23 |
| 7 | Đo lường (30–33) | 2 | `meas-len-convert` `meas-len-compare` `meas-len-order` `meas-len-choose-unit` `meas-len-mixed` `meas-len-add-sub` `meas-ruler-read` `meas-mm-convert` `meas-gram-calc` `meas-ml-calc` `meas-temperature-compare` | Bài 30 |
| 8 | Nhân, chia trong 1 000 (36–37) | 2 | `mul-3d-1d` `mul-3d-1d-wp` `div-3d-1d` `div-3d-1d-remainder` `div-reduce-times` | Bài 36 |
| 9 | Biểu thức, gấp mấy lần (38–39) | 3 | `expr-order` `expr-brackets` `expr-from-story` `wp-times-compare` `wp-difference-compare` | Bài 38 |
| 10 | Bài toán hai bước (24, 27–28) | 3 | `wp-times-then-add` `wp-times-then-sub` `wp-divide-then-add` `wp-divide-then-sub` `wp-more-less-then-total` `wp-unit-then-times` `times-more-vs-times` | Bài 28 |

Loại vì bể hẹp ở bậc của ô (câu khác nhau / 2 000 lần rút): `fraction-read` bậc 1: 3,
`fraction-shaded` bậc 1: 6, `fraction-of-set-circle` bậc 1: 27, `geo-midpoint` bậc 1: 12,
`geo-radius-diameter` bậc 1: 12, `geo-solid-parts` bậc 1: 27, `mul-tens-mental` bậc 2: 42,
`div-tens-mental` bậc 2: 42, `mul-hundreds-mental` bậc 2: 42, `div-hundreds-mental` bậc 2: 42,
`meas-ml` bậc 2: 51. `geo-midpoint-length` cũng loại (nằm trong danh sách bể hẹp được chấp nhận
của game ở mọi bậc). Mọi mã trong bể trên đều ≥ 95 câu khác nhau ở bậc của ô và vẽ được trong
hộp luyện (2 000/2 000 lần rút).

Loại vì ngoài phạm vi hoặc dạng câu không hợp đề: ôn lớp 2 ở bài 7 (`clock-read-hour-half`,
`clock-sang-chieu-24h`, `calendar-weekday`, `meas-kg-read`), dãy số cộng/trừ bài 8
(`pattern-add`, `pattern-sub` — ô 1 đã có dãy số), dạng tìm lỗi/điền chữ số/nối/đúng-sai ở bài 2
(`add-sub-find-error`, `add-missing-digit`, `add-sub-bug-choice`, `add-sub-true-false`,
`add-sub-match`, `add-sub-1000-chain`…), đặt tính cột dọc `add-sub-column` (5 bước, trọn câu đúng ngay
quá gắt cho 1 điểm), `choose-all-correct`, `tf-explain`, `expr-choose-sign` (bài 42). Các dạng
này vẫn ở nguyên trong "Ôn theo bài" và luyện tập hôm nay.

Không dùng fact key bảng nhân/chia (`mul:…`, `div:…`): nhánh đó trong hộp luyện tự hiện gợi ý
khi sai và cho chọn lại đến khi đúng trong 3 lựa chọn, trái luật không gợi ý. Ô 3 dùng kỹ năng
bảng nhân/chia qua thẻ bước như mọi ô khác.

## Lớp 1 — số, cộng trừ trong 10, hình và vị trí
| Ô | Vùng (khối, chặng) | Bậc | Bể mã kỹ năng | Ôn lại mở |
|---|---|---|---|---|
| 1 | Đếm (khối 1, chặng 1–2) | 1 | `g1-count-to-10` `g1-count-to-5` | Chặng 2 |
| 2 | Nhiều hơn, ít hơn, dấu (khối 1, chặng 3–4) | 1 | `g1-more-less` `g1-signs` | Chặng 4 |
| 3 | Mấy và mấy, dãy số (khối 1, chặng 5–6) | 1 | `g1-how-many-and` `g1-number-sequence` | Chặng 5 |
| 4 | Gộp lại, cộng trong 10 (khối 2, chặng 7–8) | 1 | `g1-join-groups` `g1-add-within-10` | Chặng 8 |
| 5 | Bớt đi, trừ trong 10 (khối 2, chặng 9–10) | 1 | `g1-take-some-away` `g1-take-within-10` | Chặng 10 |
| 6 | So sánh, nối phép tính (khối 2, chặng 11) | 2 | `g1-compare-sums` `g1-match-sums` | Chặng 11 |
| 7 | Hình phẳng (khối 5, chặng 22–23) | 2 | `g1-flat-shapes` `g1-count-shapes` | Chặng 22 |
| 8 | Khối và vị trí (khối 5, chặng 24–25) | 2 | `g1-box-and-cube` `g1-where-is-it` | Chặng 25 |
| 9 | Bài toán bằng tranh (khối 2, chặng 12) | 3 | `g1-picture-story` `g1-join-groups` `g1-take-some-away` | Chặng 12 |
| 10 | Thử thách (khối 1–2) | 3 | `g1-how-many-and` `g1-number-sequence` `g1-compare-sums` `g1-match-sums` `g1-add-within-10` `g1-take-within-10` | Chặng 11 |

Bể ô 9–10 chồng lên ô trước; luật rút loại kỹ năng đã dùng nên đề vẫn không lặp kỹ năng.
`g1-signs` chỉ dùng bậc 1 (bậc 2–3 chỉ 48 câu khác nhau, bể hẹp). `g1-count-to-5` (85),
`g1-number-sequence` bậc 1 (64), `g1-add-within-10` bậc 1 (66), `g1-take-within-10` bậc 1 (66),
`g1-box-and-cube` bậc 2 (70) là bể hữu hạn của phạm vi 10/hình khối, vẫn trên sàn 60 và đi cùng
kỹ năng bể rộng trong cùng ô. Không mã nào của khối 3–4 (số đến 100, cộng trừ trong 100) và
khối 6 (độ dài, thời gian) vào bảng.

## Đề mẫu lớp 3 (seed 20261229, rút đúng luật trên, câu thật của game)
1. [Số đến 1 000 · `num-order-1000` · bậc 1] Sắp xếp các số sau theo thứ tự tăng dần: 546, 523,
   819. Số thứ nhất (bé nhất) là? Số thứ hai (tiếp theo) là? Số cuối cùng (lớn nhất) là?
   (Chọn: 523 / 546 / 819, rồi 546 / 819) — Đáp: 523, 546, 819.
2. [Cộng, trừ trong 1 000 · `unknown-add-sub-wp` · bậc 1] Vy có 27 cục tẩy. Quân cho Vy thêm một
   số cục tẩy. Bây giờ Vy có tất cả 38 cục tẩy. Quân đã cho Vy thêm bao nhiêu cục tẩy?
   (Chọn: 11 / 12 / 65 / 10) — Đáp: 11.
3. [Bảng nhân, bảng chia · `unknown-mul-div` · bậc 1] Tìm số còn thiếu: ? : 4 = 4. Số còn thiếu
   là mấy? (Chọn: 17 / 16 / 8 / 15) — Đáp: 16.
4. [Một phần mấy · `fraction-pick-picture` · bậc 1] Chọn hình tô màu đúng phân số sau đây: một
   phần hai. (Chọn hình A / B / C, hình vẽ trong hộp) — Đáp: C.
5. [Hình học · `geo-circle-parts` · bậc 1] Mặt đồng hồ hình tròn, tâm O. Đoạn thẳng nào là bán
   kính? (Chọn: DA / EC / OB, hình vẽ trong hộp) — Đáp: OB.
6. [Nhân, chia trong 100 · `div-2d-1d-wp` · bậc 2] Trang có 38 cục tẩy. Trang xếp vào các túi,
   mỗi túi đựng được 7 cục tẩy. Hỏi cần ít nhất bao nhiêu túi để đựng hết? — Đáp: 6.
7. [Đo lường · `meas-len-choose-unit` · bậc 2] Chiều dài của kẹp giấy khoảng 4. Đơn vị đúng là:
   (Chọn: m / mm / cm / dm) — Đáp: cm.
8. [Nhân, chia trong 1 000 · `mul-3d-1d-wp` · bậc 2] Trường A có 140 học sinh. Trường B có gấp
   5 lần số học sinh của trường A. Hỏi trường B có bao nhiêu học sinh? — Đáp: 700.
9. [Biểu thức, gấp mấy lần · `expr-order` · bậc 3] Bạn Thu tính 19 + 6 × 2 − 1 được 30. Đúng hay
   sai? 19 + 6 × 2 − 1 = 30 — Đáp: Đúng.
10. [Bài toán hai bước · `wp-more-less-then-total` · bậc 3] Trang có 21 cục tẩy. Phong có nhiều
    hơn Trang 9 cục tẩy. Hỏi cả hai bạn có tất cả bao nhiêu cục tẩy? Bài này giải bằng phép tính
    nào? (Chọn: 21 + (21 + 9) / 21 + (21 − 9) / 21 + 9) Rồi tính kết quả. — Đáp: 21 + (21 + 9), 51.

## Đề mẫu lớp 1 (seed 20261229, rút đúng luật trên, câu thật của game)
1. [Đếm · `g1-count-to-5` · bậc 1] Có mấy quả cam? (Hình quả cam để chạm đếm; chọn: 5 / 1 / 3)
   — Đáp: 3.
2. [Nhiều hơn, ít hơn, dấu · `g1-signs` · bậc 1] 5 … 2 (Hai nhóm hình dưới hai số; chọn: > / < / =)
   — Đáp: >.
3. [Mấy và mấy, dãy số · `g1-number-sequence` · bậc 1] Số nào ở giữa 8 và 10? — Đáp: 9.
4. [Gộp lại, cộng trong 10 · `g1-join-groups` · bậc 1] Gộp 9 quả chuối và 1 quả chuối: có mấy
   quả? (Chọn: 10 / 9 / 8) — Đáp: 10.
5. [Bớt đi, trừ trong 10 · `g1-take-within-10` · bậc 1] 10 − 7 = ? — Đáp: 3.
6. [So sánh, nối phép tính · `g1-compare-sums` · bậc 2] 2 … 3 − 1 (Chọn: > / < / =) — Đáp: =.
7. [Hình phẳng · `g1-flat-shapes` · bậc 2] Đây là hình gì? (Hình tam giác vẽ to; chọn: Hình chữ
   nhật / Hình tam giác / Hình tròn) — Đáp: Hình tam giác.
8. [Khối và vị trí · `g1-box-and-cube` · bậc 2] Khối nào là khối hộp chữ nhật? (Chọn: Khối cầu /
   Khối nón / Khối hộp chữ nhật, hình nằm trên nút) — Đáp: Khối hộp chữ nhật.
9. [Bài toán bằng tranh · `g1-picture-story` · bậc 3] Trong rổ có 8 quả táo, mẹ bỏ thêm 2 quả
   vào. Có tất cả mấy quả? — Đáp: 10.
10. [Thử thách · `g1-match-sums` · bậc 3] Nối hai phép tính có kết quả bằng nhau.
    — Đáp: 6 − 4 → 1 + 1; 6 + 4 → 5 + 5; 9 − 8 → 7 − 6.

Câu mẫu 7–8 lớp 1 sinh từ nhánh khối 5 chưa gộp; khi khối 5 gộp, PR 3 sinh lại đề mẫu bằng
seed này và cập nhật nếu câu đổi.
