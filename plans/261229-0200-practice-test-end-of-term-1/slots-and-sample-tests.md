# Bảng ô câu, mã kỹ năng thật và hai đề mẫu

Đo trên `main` ngày 29/12/2026 (`df1a8bc0`), riêng bốn mã hình/vị trí lớp 1 đo trên nhánh
`muse-sun/grade1-shapes-and-places` (`2be349d2`) vì khối 5 chưa gộp. Mỗi ô rút ngẫu nhiên 1 kỹ
năng trong bể; kỹ năng đã rút ở ô trước bị loại khỏi các ô sau, nên một đề không lặp kỹ năng.
Bậc là bậc của ô (5 câu bậc 1, 3 câu bậc 2, 2 câu bậc 3), không theo hộp Leitner.

**Ôn lại mở đâu:** không có bài/chặng đại diện của ô. Nút ôn lại mở bài (lớp 3) / chặng (lớp 1)
của **kỹ năng thật bé làm sai**, nhãn nút ghi số thật sẽ mở. Ánh xạ và ngoại lệ ở hai mục
"Ánh xạ ôn lại" dưới mỗi bảng ô. Chặng lớp 1 còn khoá thì lùi về chặng mở gần nhất phía trước
trong cùng khối, nhãn ghi chặng lùi đó.

**Loại kỹ năng bể hẹp:** kỹ năng × bậc có dưới 60 câu khác nhau trong 2 000 lần rút (sàn đa dạng
sẵn có của game, `tools/practice/variety-floor-lists.ts`) không vào bể. Số đo ghi ở mục loại trừ.

## Lớp 3 — bài 1–44
| Ô | Vùng (bài) | Bậc | Bể mã kỹ năng |
|---|---|---|---|
| 1 | Số đến 1 000 (1) | 1 | `num-read-write-1000` `num-place-value-1000` `num-compare-1000` `num-order-1000` `num-neighbors-1000` `num-sequence-1000` |
| 2 | Cộng, trừ trong 1 000 (2–3) | 1 | `add-sub-1000` `add-sub-mental-round` `add-sub-1000-wp` `unknown-add-sub` `unknown-add-sub-wp` |
| 3 | Bảng nhân, bảng chia (4–6, 8–13) | 1 | `table-facts-compare` `pattern-skip-count` `unknown-mul-div` `unknown-mul-div-wp` `mul-div-zero-one` |
| 4 | Một phần mấy (14) | 1 | `fraction-pick-picture` `fraction-of-set-number` `fraction-wp` |
| 5 | Hình học (16–21) | 1 | `geo-shape-classify` `geo-shape-count` `geo-right-angle` `geo-count-right-angles` `geo-solid-identify` `geo-collinear` `geo-polyline-length` `geo-circle-parts` |
| 6 | Nhân, chia trong 100 (23, 25–27) | 2 | `mul-2d-1d` `mul-2d-1d-wp` `div-2d-1d` `div-2d-1d-wp` `div-2d-1d-remainder` `div-rem-floor` `div-rem-ceil` |
| 7 | Đo lường (30–33) | 2 | `meas-len-convert` `meas-len-compare` `meas-len-order` `meas-len-choose-unit` `meas-len-mixed` `meas-len-add-sub` `meas-ruler-read` `meas-mm-convert` `meas-gram-calc` `meas-ml-calc` `meas-temperature-compare` |
| 8 | Nhân, chia trong 1 000 (36–37) | 2 | `mul-3d-1d` `mul-3d-1d-wp` `div-3d-1d` `div-3d-1d-remainder` `div-reduce-times` |
| 9 | Biểu thức, gấp mấy lần (38–39) | 3 | `expr-order` `expr-brackets` `expr-from-story` `wp-times-compare` `wp-difference-compare` |
| 10 | Bài toán hai bước (24, 27–28) | 3 | `wp-times-then-add` `wp-times-then-sub` `wp-divide-then-add` `wp-divide-then-sub` `wp-more-less-then-total` `wp-unit-then-times` `times-more-vs-times` |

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

### Ánh xạ ôn lại lớp 3 (kỹ năng → bài mở)
Luật chung: bài gắn thẻ sớm nhất trong 1–44 không phải bài luyện tập chung (`kind: 'mix'`) chứa
kỹ năng. Theo luật đó: ô 1 mọi mã → Bài 1; `add-sub-1000`, `add-sub-mental-round`,
`add-sub-1000-wp` → Bài 2, `unknown-add-sub`, `unknown-add-sub-wp` → Bài 3;
`unknown-mul-div`, `unknown-mul-div-wp` → Bài 13; ô 4 mọi mã → Bài 14; `geo-collinear` → Bài 16,
`geo-circle-parts` → Bài 17, `geo-right-angle`, `geo-count-right-angles` → Bài 18,
`geo-shape-classify`, `geo-shape-count` → Bài 19, `geo-solid-identify` → Bài 21;
`mul-2d-1d`, `mul-2d-1d-wp` → Bài 23, `div-rem-floor`, `div-rem-ceil` → Bài 25, `div-2d-1d`,
`div-2d-1d-wp`, `div-2d-1d-remainder` → Bài 26; đo độ dài (kể cả `meas-ruler-read`) → Bài 30,
`meas-gram-calc` → Bài 31, `meas-ml-calc` → Bài 32, `meas-temperature-compare` → Bài 33;
`mul-3d-1d`, `mul-3d-1d-wp` → Bài 36, `div-3d-1d`, `div-3d-1d-remainder`, `div-reduce-times`
→ Bài 37; `expr-order`, `expr-brackets`, `expr-from-story` → Bài 38, `wp-times-compare`,
`wp-difference-compare` → Bài 39; `wp-times-then-add`, `wp-times-then-sub`, `times-more-vs-times`
→ Bài 24, `wp-divide-then-add`, `wp-divide-then-sub` → Bài 27, `wp-more-less-then-total`,
`wp-unit-then-times` → Bài 28.
Ngoại lệ (không bài riêng nào chứa kỹ năng): `table-facts-compare`, `pattern-skip-count` trải các
bài bảng nhân 4–6, 9–12 → mở Bài 15 (luyện tập chung của chủ đề bảng nhân, chứa cả hai mã); `mul-div-zero-one` chỉ gắn Bài 8 (luyện tập chung) → mở
Bài 8; `geo-polyline-length` chỉ gắn bài ôn 7 và 43 → mở Bài 43. Mọi bài mở đều chứa kỹ năng
trong `skillsOfLesson(n)`.

## Lớp 1 — số, cộng trừ trong 10, hình và vị trí
| Ô | Vùng (khối, chặng) | Bậc | Bể mã kỹ năng |
|---|---|---|---|
| 1 | Đếm (khối 1, chặng 1–2) | 1 | `g1-count-to-10` `g1-count-to-5` |
| 2 | Nhiều hơn, ít hơn, dấu (khối 1, chặng 3–4) | 1 | `g1-more-less` `g1-signs` |
| 3 | Mấy và mấy, dãy số (khối 1, chặng 5–6) | 1 | `g1-how-many-and` `g1-number-sequence` |
| 4 | Gộp lại, cộng trong 10 (khối 2, chặng 7–8) | 1 | `g1-join-groups` `g1-add-within-10` |
| 5 | Bớt đi, trừ trong 10 (khối 2, chặng 9–10) | 1 | `g1-take-some-away` `g1-take-within-10` |
| 6 | So sánh, nối phép tính (khối 2, chặng 11) | 2 | `g1-compare-sums` `g1-match-sums` |
| 7 | Hình phẳng (khối 5, chặng 22–23) | 2 | `g1-flat-shapes` `g1-count-shapes` |
| 8 | Khối và vị trí (khối 5, chặng 24–25) | 2 | `g1-box-and-cube` `g1-where-is-it` |
| 9 | Bài toán bằng tranh (khối 2, chặng 12) | 3 | `g1-picture-story` `g1-join-groups` `g1-take-some-away` |
| 10 | Thử thách (khối 1–2) | 3 | `g1-how-many-and` `g1-number-sequence` `g1-compare-sums` `g1-match-sums` `g1-add-within-10` `g1-take-within-10` |

Bể ô 9–10 chồng lên ô trước; luật rút loại kỹ năng đã dùng nên đề vẫn không lặp kỹ năng.
`g1-signs` chỉ dùng bậc 1 (bậc 2–3 chỉ 48 câu khác nhau, bể hẹp). `g1-count-to-5` (85),
`g1-number-sequence` bậc 1 (64), `g1-add-within-10` bậc 1 (66), `g1-take-within-10` bậc 1 (66),
`g1-box-and-cube` bậc 2 (70) là bể hữu hạn của phạm vi 10/hình khối, vẫn trên sàn 60 và đi cùng
kỹ năng bể rộng trong cùng ô. Không mã nào của khối 3–4 (số đến 100, cộng trừ trong 100) và
khối 6 (độ dài, thời gian) vào bảng.

### Ánh xạ ôn lại lớp 1 (kỹ năng → chặng mở)
`g1-count-to-5` → Chặng 1, `g1-count-to-10` → 2, `g1-more-less` → 3, `g1-signs` → 4,
`g1-how-many-and` → 5, `g1-number-sequence` → 6, `g1-join-groups` → 7, `g1-add-within-10` → 8,
`g1-take-some-away` → 9, `g1-take-within-10` → 10, `g1-compare-sums` và `g1-match-sums` → 11,
`g1-picture-story` → 12, `g1-flat-shapes` → 22, `g1-count-shapes` → 23, `g1-box-and-cube` → 24,
`g1-where-is-it` → 25. Ô 9–10 rút kỹ năng nào thì mở chặng của kỹ năng đó (ví dụ sai
`g1-join-groups` ở ô 9 mở Chặng 7, không mở Chặng 12). Chặng đích còn khoá: lùi về chặng mở gần
nhất phía trước **trong cùng khối** (khối 1: 1–6, khối 2: 7–12, khối 5: 22–25; chặng đầu khối
luôn mở), nhãn nút ghi chặng thật sẽ mở. Ví dụ không sao nào: đích 6 → mở 1, đích 12 → mở 7,
đích 25 → mở 22.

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
1. [Đếm · `g1-count-to-5` · bậc 1] Có mấy con ong? (Hình con ong để chạm đếm; chọn: 5 / 4 / 2)
   — Đáp: 4.
2. [Nhiều hơn, ít hơn, dấu · `g1-signs` · bậc 1] 6 … 2 (Hai nhóm hình dưới hai số; chọn: > / < / =)
   — Đáp: >.
3. [Mấy và mấy, dãy số · `g1-number-sequence` · bậc 1] Số nào đứng ngay trước 9? — Đáp: 8.
4. [Gộp lại, cộng trong 10 · `g1-join-groups` · bậc 1] Gộp 2 quả chuối và 1 quả chuối: có mấy
   quả? (Chọn: 2 / 4 / 3) — Đáp: 3.
5. [Bớt đi, trừ trong 10 · `g1-take-within-10` · bậc 1] 9 − 2 = ? — Đáp: 7.
6. [So sánh, nối phép tính · `g1-compare-sums` · bậc 2] 5 − 4 … 1 (Chọn: > / < / =) — Đáp: =.
7. [Hình phẳng · `g1-flat-shapes` · bậc 2] Hình nào là hình vuông? (Chọn: Hình vuông /
   Hình tam giác / Hình chữ nhật, hình nằm trên nút) — Đáp: Hình vuông.
8. [Khối và vị trí · `g1-box-and-cube` · bậc 2] Khối nào là khối lập phương? (Chọn: Khối cầu /
   Khối hộp chữ nhật / Khối lập phương, hình nằm trên nút) — Đáp: Khối lập phương.
9. [Bài toán bằng tranh · `g1-picture-story` · bậc 3] Phép tính nào đúng với hình? (Hình 10
   chiếc ô tô, 3 chiếc bị gạch đi; chọn: 9 − 3 / 10 − 2 / 10 − 3) — Đáp: 10 − 3.
10. [Thử thách · `g1-match-sums` · bậc 3] Nối hai phép tính có kết quả bằng nhau.
    — Đáp: 7 + 3 → 3 + 7; 1 + 1 → 6 − 4; 10 − 7 → 4 − 1.

Hai đề mẫu lớp 1 đã sinh lại ngày 29/12/2026 trên nhánh `muse-88/practice-test-grade1`
(khối 5 đã vào, tách từ đầu `muse-sun/open-all-grade1-blocks` `c034536a`) bằng đúng cách sinh
ghi ở đề mẫu thứ hai; câu đổi so với bản đo trên nhánh khối 5 chưa gộp.

## Đề mẫu thứ hai (seed 20261230)
Cách sinh, để sinh lại được: `mulberry32(seed)`; rút 10 kỹ năng trước theo thứ tự ô (loại kỹ
năng đã rút), rồi sinh câu từng ô bằng `drawRunItem(skill, rng, tier, [], [], [])` cùng dòng rng.
Lớp 3 đo trên `main` `df1a8bc0`; lớp 1 đã sinh lại trên nhánh `muse-88/practice-test-grade1`
như ghi ở đề mẫu lớp 1.

### Lớp 3, seed 20261230
1. [Số đến 1 000 · `num-order-1000` · bậc 1] Trong các số: 282, 911, 773. Số nào bé nhất?
   (Chọn: 282 / 911 / 773) — Đáp: 282.
2. [Cộng, trừ trong 1 000 · `add-sub-mental-round` · bậc 1] Tính nhẩm: 800 − 400. Kết quả là bao
   nhiêu? — Đáp: 400.
3. [Bảng nhân, bảng chia · `mul-div-zero-one` · bậc 1] Ngọc có 5 cái bánh, xếp hết vào 1 cái hộp.
   Hỏi trong hộp có bao nhiêu cái bánh? (Chọn: 1 / 5 / 4) — Đáp: 5.
4. [Một phần mấy · `fraction-wp` · bậc 1] Mẹ mua 8 quả táo. Lan ăn 1/4 số đó. Lan ăn mấy quả
   táo? — Đáp: 2.
5. [Hình học · `geo-shape-count` · bậc 1] Quan sát hình vẽ. Trong hình có tất cả bao nhiêu hình
   tam giác? (Chọn: 5 / 4 / 2 / 3, hình vẽ trong hộp) — Đáp: 3.
6. [Nhân, chia trong 100 · `div-2d-1d-wp` · bậc 2] Bình có 29 cái kẹo. Mỗi hộp đựng được 3 cái
   kẹo. Hỏi cần ít nhất bao nhiêu hộp để đựng hết? — Đáp: 10.
7. [Đo lường · `meas-len-mixed` · bậc 2] Bạn Mai đo được kẹp giấy dài 3 cm 5 mm. Hỏi kẹp giấy dài
   bao nhiêu mi-li-mét? (Chọn: 5 mm / 35 mm / 36 mm / 8 mm) — Đáp: 35 mm.
8. [Nhân, chia trong 1 000 · `div-3d-1d` · bậc 2] Tính: 164 : 4. Thương bằng bao nhiêu?
   — Đáp: 41.
9. [Biểu thức, gấp mấy lần · `expr-brackets` · bậc 3] Tính bằng cách thuận tiện: 19 + 3 + 57.
   Cách nào ra số tròn chục trước, để tính nhanh? (Chọn: (19 + 3) + 57 / 19 + (3 + 57) /
   (19 + 57) + 3) Kết quả cuối cùng là bao nhiêu? — Đáp: 19 + (3 + 57), 79.
10. [Bài toán hai bước · `wp-times-then-sub` · bậc 3] Hoa có 4 cây bút sáp. Tuấn có nhiều gấp
    4 lần Hoa. Tuấn đã dùng 4 cây bút sáp. Hỏi Tuấn còn lại bao nhiêu cây bút sáp? Bài này giải
    bằng phép tính nào? (Chọn: 4 × 4 + 4 / 4 × 4 / 4 − 4 / 4 × 4 − 4) — Đáp: 4 × 4 − 4, 12.

### Lớp 1, seed 20261230
1. [Đếm · `g1-count-to-5` · bậc 1] Có mấy quả bóng? (Hình quả bóng để chạm đếm; chọn: 3 / 2 / 1)
   — Đáp: 1.
2. [Nhiều hơn, ít hơn, dấu · `g1-more-less` · bậc 1] Hàng nào nhiều hơn? (Hai hàng chuối 1 và 4;
   chọn: Hàng trên / Hàng dưới / Bằng nhau) — Đáp: Hàng dưới.
3. [Mấy và mấy, dãy số · `g1-number-sequence` · bậc 1] Số nào đứng ngay trước 4? — Đáp: 3.
4. [Gộp lại, cộng trong 10 · `g1-add-within-10` · bậc 1] 4 + 1 = ? — Đáp: 5.
5. [Bớt đi, trừ trong 10 · `g1-take-some-away` · bậc 1] Có 9 quả cam, lấy đi 2 quả. Còn mấy quả?
   (Chọn: 7 / 8 / 2) — Đáp: 7.
6. [So sánh, nối phép tính · `g1-match-sums` · bậc 2] Nối phép tính với kết quả đúng.
   — Đáp: 10 − 2 → 8; 2 + 1 → 3; 6 − 5 → 1.
7. [Hình phẳng · `g1-flat-shapes` · bậc 2] Đây là hình gì? (Hình vuông vẽ to; chọn: Hình vuông /
   Hình tam giác / Hình tròn) — Đáp: Hình vuông.
8. [Khối và vị trí · `g1-where-is-it` · bậc 2] Chậu hoa ở bên trái hay bên phải cái giường?
   (Chọn: Bên trái / Bên phải) — Đáp: Bên phải.
9. [Bài toán bằng tranh · `g1-picture-story` · bậc 3] Phép tính nào đúng với hình? (Hình hai
   nhóm mèo 3 và 3 gộp lại; chọn: 4 + 3 / 3 + 3 / 2 + 2) — Đáp: 3 + 3.
10. [Thử thách · `g1-how-many-and` · bậc 3] Có 7 quả táo. Tách hai cách nhé. 7 gồm 2 và mấy?
    7 gồm 5 và mấy? — Đáp: 5, 2.
