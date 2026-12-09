# Trùng với lượt trước — đo lại sau phase 02–04 (no-repeat phase 05)

- Toán: trung bình 0.2% câu của một lượt đã có ở lượt liền trước (bắt buộc 0.2%); nặng nhất B14 Một phần mấy 10.0%.
- Tiếng Anh: trung bình 12.2% (bắt buộc 12.2%); nặng nhất cec 16 E 43.3%.
- 0/210 dòng có trùng vượt mức bắt buộc (tránh được); 41 dòng có ô kho nhỏ buộc phải trùng.

Đo trên commit `a7d0cad9f7eeaea2efdfe1adc8667b13ff5d9cb5`, hạt giống 20261113, rút mới (fresh draw) ở mọi đường. 10 lượt mỗi bài, 30 ngày hôm nay + chơi lại cùng ngày, 50 vòng mỗi màn (một câu mỗi vòng), 10 lượt mỗi chặng tiếng Anh. Trùng lượt trước = số câu khác nhau của lượt đã có ở lượt liền trước, chia cho số câu của lượt 2..N. Bắt buộc = max(0, 2 × phần − kho) theo từng nhóm (toán: kỹ năng + bậc, kho lấy mẫu 2000 lần, dừng ở 100; phép bảng: số câu khác nhau (phép, cách hỏi) đã hiện, ghi ở factPools trong json; tiếng Anh: tính đúng theo từng câu thay cho công thức — số câu khác nhau nhiều nhất của lượt trừ số câu nhiều nhất lấy được ngoài lượt trước, ghép mỗi ô với kho 400 mẫu của nó theo dấu vân tay, nên các bậc và kỹ năng anh em hỏi cùng câu dùng chung kho; gần đúng; kho lấy mẫu 400 lần có thể sót vài câu hiếm), phần và kho đều chặn ở kho.

## Top 15 trùng nhiều nhất — toán (bài, hôm nay, màn)

| phạm vi | bài / chặng | lượt | câu (lượt 2..N) | trùng | Trùng lượt trước | Bắt buộc |
|---|---|---|---|---|---|---|
| lesson | B14 Một phần mấy | 10 | 90 | 9 | 10.0% | 10.0% |
| lesson | B56 Nhân số bốn chữ số với số một chữ số | 10 | 90 | 9 | 10.0% | 10.0% |
| lesson | B1 Ôn các số đến 1 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B10 Bảng nhân 7, bảng chia 7 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B11 Bảng nhân 8, bảng chia 8 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B12 Bảng nhân 9, bảng chia 9 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B13 Tìm thành phần trong phép nhân, chia | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B15 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B16 Điểm ở giữa, trung điểm | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B17 Hình tròn, tâm, bán kính, đường kính | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B18 Góc vuông, góc không vuông | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B19 Các hình phẳng cơ bản | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B2 Cộng, trừ trong phạm vi 1 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B20 Thực hành vẽ hình | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B21 Khối lập phương, khối hộp chữ nhật | 10 | 90 | 0 | 0.0% | 0.0% |

## Top 15 trùng nhiều nhất — tiếng Anh (chặng)

| phạm vi | bài / chặng | lượt | câu (lượt 2..N) | trùng | Trùng lượt trước | Bắt buộc |
|---|---|---|---|---|---|---|
| english | cec 16 E | 10 | 90 | 39 | 43.3% | 43.3% |
| english | cec 43 X | 10 | 90 | 38 | 42.2% | 42.2% |
| english | cec 14 E–H nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 20 I–L nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 26 M–P nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 32 Q–T nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 38 U–X nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 48 A–Z · Xếp chữ 1 | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 49 A–Z · Xếp chữ 2 | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 9 A–D nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | look 49 U12 Từ mới | 10 | 72 | 27 | 37.5% | 37.5% |
| english | cec 10 A | 10 | 90 | 32 | 35.6% | 35.6% |
| english | cec 22 I | 10 | 90 | 32 | 35.6% | 35.6% |
| english | cec 40 U | 10 | 90 | 32 | 35.6% | 35.6% |
| english | cec 12 C | 10 | 90 | 31 | 34.4% | 34.4% |

## Ô kho nhỏ (buộc phải trùng)

| phạm vi | bài / chặng | ô (kho) |
|---|---|---|
| lesson | B14 Một phần mấy | fraction-read\|t1 (pool 3) |
| lesson | B56 Nhân số bốn chữ số với số một chữ số | mul-thousands-mental\|t1 (pool 5) |
| english | cec 9 A–D nhận biết | en-letters-a-d\|letter-pick\|unit-9\|false\| (pool 4); en-sounds-a-d\|letter-pick\|unit-9\|false\| (pool 4) |
| english | cec 10 A | en-initial-sound-match\|same-initial-sound\|unit-10\|false\| (pool 3); en-letters-a-d\|letter-pick\|unit-10\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-10\|false\| (pool 1); en-sounds-a-d\|letter-pick\|unit-10\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-10\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-10\|false\| (pool 1) |
| english | cec 11 B | en-listen-sentence\|listen-choose-sentence\|unit-11\|false\| (pool 1); en-trace-lower\|trace-letter\|unit-11\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-11\|false\| (pool 1) |
| english | cec 12 C | en-letters-a-d\|letter-pick\|unit-12\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-12\|false\| (pool 1); en-sounds-a-d\|letter-pick\|unit-12\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-12\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-12\|false\| (pool 1) |
| english | cec 13 D | en-letters-a-d\|letter-pick\|unit-13\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-13\|false\| (pool 1); en-sounds-a-d\|letter-pick\|unit-13\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-13\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-13\|false\| (pool 1) |
| english | cec 14 E–H nhận biết | en-letters-e-h\|letter-pick\|unit-14\|false\| (pool 4); en-sounds-e-h\|letter-pick\|unit-14\|false\| (pool 4) |
| english | cec 16 E | en-initial-sound-match\|same-initial-sound\|unit-16\|false\| (pool 1); en-letters-e-h\|letter-pick\|unit-16\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-16\|false\| (pool 1); en-sounds-e-h\|letter-pick\|unit-16\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-16\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-16\|false\| (pool 1) |
| english | cec 17 F | en-listen-sentence\|listen-choose-sentence\|unit-17\|false\| (pool 1); en-sounds-e-h\|letter-pick\|unit-17\|false\| (pool 5); en-trace-lower\|trace-letter\|unit-17\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-17\|false\| (pool 1) |
| english | cec 18 G | en-letters-e-h\|letter-pick\|unit-18\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-18\|false\| (pool 1); en-sounds-e-h\|letter-pick\|unit-18\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-18\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-18\|false\| (pool 1) |
| english | cec 19 H | en-letters-e-h\|letter-pick\|unit-19\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-19\|false\| (pool 1); en-sounds-e-h\|letter-pick\|unit-19\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-19\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-19\|false\| (pool 1) |
| english | cec 20 I–L nhận biết | en-letters-i-l\|letter-pick\|unit-20\|false\| (pool 4); en-sounds-i-l\|letter-pick\|unit-20\|false\| (pool 4) |
| english | cec 22 I | en-initial-sound-match\|same-initial-sound\|unit-22\|false\| (pool 3); en-letters-i-l\|letter-pick\|unit-22\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-22\|false\| (pool 1); en-sounds-i-l\|letter-pick\|unit-22\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-22\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-22\|false\| (pool 1) |
| english | cec 23 J | en-listen-sentence\|listen-choose-sentence\|unit-23\|false\| (pool 1); en-sounds-i-l\|letter-pick\|unit-23\|false\| (pool 5); en-trace-lower\|trace-letter\|unit-23\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-23\|false\| (pool 1) |
| english | cec 24 K | en-letters-i-l\|letter-pick\|unit-24\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-24\|false\| (pool 1); en-sounds-i-l\|letter-pick\|unit-24\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-24\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-24\|false\| (pool 1) |
| english | cec 25 L | en-letters-i-l\|letter-pick\|unit-25\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-25\|false\| (pool 1); en-sounds-i-l\|letter-pick\|unit-25\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-25\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-25\|false\| (pool 1) |
| english | cec 26 M–P nhận biết | en-letters-m-p\|letter-pick\|unit-26\|false\| (pool 4); en-sounds-m-p\|letter-pick\|unit-26\|false\| (pool 4) |
| english | cec 28 M | en-listen-sentence\|listen-choose-sentence\|unit-28\|false\| (pool 1); en-trace-lower\|trace-letter\|unit-28\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-28\|false\| (pool 1) |
| english | cec 29 N | en-letters-m-p\|letter-pick\|unit-29\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-29\|false\| (pool 1); en-sounds-m-p\|letter-pick\|unit-29\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-29\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-29\|false\| (pool 1) |
| english | cec 30 O | en-letters-m-p\|letter-pick\|unit-30\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-30\|false\| (pool 1); en-sounds-m-p\|letter-pick\|unit-30\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-30\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-30\|false\| (pool 1) |
| english | cec 31 P | en-listen-sentence\|listen-choose-sentence\|unit-31\|false\| (pool 1); en-trace-lower\|trace-letter\|unit-31\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-31\|false\| (pool 1) |
| english | cec 32 Q–T nhận biết | en-letters-q-t\|letter-pick\|unit-32\|false\| (pool 4); en-sounds-q-t\|letter-pick\|unit-32\|false\| (pool 4) |
| english | cec 34 Q | en-letters-q-t\|letter-pick\|unit-34\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-34\|false\| (pool 1); en-sounds-q-t\|letter-pick\|unit-34\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-34\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-34\|false\| (pool 1) |
| english | cec 35 R | en-listen-sentence\|listen-choose-sentence\|unit-35\|false\| (pool 1); en-sounds-q-t\|letter-pick\|unit-35\|false\| (pool 5); en-trace-lower\|trace-letter\|unit-35\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-35\|false\| (pool 1) |
| english | cec 36 S | en-listen-sentence\|listen-choose-sentence\|unit-36\|false\| (pool 1); en-sounds-q-t\|letter-pick\|unit-36\|false\| (pool 5); en-trace-lower\|trace-letter\|unit-36\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-36\|false\| (pool 1) |
| english | cec 37 T | en-listen-sentence\|listen-choose-sentence\|unit-37\|false\| (pool 1); en-sounds-q-t\|letter-pick\|unit-37\|false\| (pool 5); en-trace-lower\|trace-letter\|unit-37\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-37\|false\| (pool 1) |
| english | cec 38 U–X nhận biết | en-letters-u-x\|letter-pick\|unit-38\|false\| (pool 4); en-sounds-u-x\|letter-pick\|unit-38\|false\| (pool 4) |
| english | cec 40 U | en-initial-sound-match\|same-initial-sound\|unit-40\|false\| (pool 3); en-letters-u-x\|letter-pick\|unit-40\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-40\|false\| (pool 1); en-sounds-u-x\|letter-pick\|unit-40\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-40\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-40\|false\| (pool 1) |
| english | cec 41 V | en-letters-u-x\|letter-pick\|unit-41\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-41\|false\| (pool 1); en-sounds-u-x\|letter-pick\|unit-41\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-41\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-41\|false\| (pool 1) |
| english | cec 42 W | en-letters-u-x\|letter-pick\|unit-42\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-42\|false\| (pool 1); en-sounds-u-x\|letter-pick\|unit-42\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-42\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-42\|false\| (pool 1) |
| english | cec 43 X | en-initial-sound-match\|same-initial-sound\|unit-43\|false\| (pool 2); en-letters-u-x\|letter-pick\|unit-43\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-43\|false\| (pool 1); en-sounds-u-x\|letter-pick\|unit-43\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-43\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-43\|false\| (pool 1) |
| english | cec 44 W–Z nhận biết | en-letters-u-x\|letter-pick\|unit-44\|false\| (pool 4); en-letters-y-z\|letter-pick\|unit-44\|false\| (pool 4); en-sounds-u-x\|letter-pick\|unit-44\|false\| (pool 4); en-sounds-y-z\|letter-pick\|unit-44\|false\| (pool 4); en-words-y-z\|listen-pick-picture\|unit-44\|false\| (pool 4) |
| english | cec 46 Y | en-letters-y-z\|letter-pick\|unit-46\|false\| (pool 4); en-listen-sentence\|listen-choose-sentence\|unit-46\|false\| (pool 1); en-sounds-y-z\|letter-pick\|unit-46\|false\| (pool 4); en-trace-lower\|trace-letter\|unit-46\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-46\|false\| (pool 1) |
| english | cec 47 Z | en-listen-sentence\|listen-choose-sentence\|unit-47\|false\| (pool 1); en-sounds-y-z\|letter-pick\|unit-47\|false\| (pool 5); en-trace-lower\|trace-letter\|unit-47\|false\| (pool 1); en-trace-upper\|trace-letter\|unit-47\|false\| (pool 1) |
| english | cec 48 A–Z · Xếp chữ 1 | en-letters-y-z\|letter-pick\|unit-48\|false\| (pool 4); en-sounds-y-z\|letter-pick\|unit-48\|false\| (pool 4) |
| english | cec 49 A–Z · Xếp chữ 2 | en-letters-y-z\|letter-pick\|unit-49\|false\| (pool 4); en-sounds-y-z\|letter-pick\|unit-49\|false\| (pool 4) |
| english | look 49 U12 Từ mới | en-look-listen-sentence\|listen-choose-sentence\|look-unit-49\|false\| (pool 3) |
| english | look-wb 6 U4 | en-lwb-picture-order\|number-pictures\|look-wb-unit-6\|false\| (pool 1) |
| english | look-wb 7 Ôn tập 2 | en-lwb-picture-order\|number-pictures\|look-wb-unit-7\|false\| (pool 1) |
| english | look-wb 8 U5 | en-lwb-picture-order\|number-pictures\|look-wb-unit-8\|false\| (pool 1) |

## Tất cả

| phạm vi | bài / chặng | lượt | câu (lượt 2..N) | trùng | Trùng lượt trước | Bắt buộc |
|---|---|---|---|---|---|---|
| lesson | B1 Ôn các số đến 1 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B2 Cộng, trừ trong phạm vi 1 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B3 Tìm thành phần trong phép cộng, trừ | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B4 Bảng nhân 2, 5 và bảng chia 2, 5 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B5 Bảng nhân 3, bảng chia 3 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B6 Bảng nhân 4, bảng chia 4 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B7 Ôn tập hình học và đo lường | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B8 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B9 Bảng nhân 6, bảng chia 6 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B10 Bảng nhân 7, bảng chia 7 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B11 Bảng nhân 8, bảng chia 8 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B12 Bảng nhân 9, bảng chia 9 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B13 Tìm thành phần trong phép nhân, chia | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B14 Một phần mấy | 10 | 90 | 9 | 10.0% | 10.0% |
| lesson | B15 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B16 Điểm ở giữa, trung điểm | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B17 Hình tròn, tâm, bán kính, đường kính | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B18 Góc vuông, góc không vuông | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B19 Các hình phẳng cơ bản | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B20 Thực hành vẽ hình | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B21 Khối lập phương, khối hộp chữ nhật | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B22 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B23 Nhân số hai chữ số với số một chữ số | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B24 Gấp một số lên một số lần | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B25 Phép chia hết, phép chia có dư | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B26 Chia số hai chữ số cho số một chữ số | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B27 Giảm một số đi một số lần | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B28 Bài toán giải bằng hai bước tính | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B29 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B30 Mi-li-mét | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B31 Gam | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B32 Mi-li-lít | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B33 Nhiệt độ | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B34 Thực hành với các đơn vị đo | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B35 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B36 Nhân số ba chữ số với số một chữ số | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B37 Chia số ba chữ số cho số một chữ số | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B38 Biểu thức số | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B39 Số lớn gấp mấy lần số bé | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B40 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B41 Ôn tập nhân, chia phạm vi 100, 1 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B42 Ôn tập biểu thức số | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B43 Ôn tập hình học và đo lường | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B44 Ôn tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B45 Các số có bốn chữ số, số 10 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B46 So sánh các số trong phạm vi 10 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B47 Số La Mã | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B48 Làm tròn số đến hàng chục, hàng trăm | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B49 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B50 Chu vi các hình phẳng | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B51 Diện tích, xăng-ti-mét vuông | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B52 Diện tích hình chữ nhật, hình vuông | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B53 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B54 Phép cộng trong phạm vi 10 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B55 Phép trừ trong phạm vi 10 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B56 Nhân số bốn chữ số với số một chữ số | 10 | 90 | 9 | 10.0% | 10.0% |
| lesson | B57 Chia số bốn chữ số cho số một chữ số | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B58 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B59 Các số có năm chữ số, số 100 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B60 So sánh các số trong phạm vi 100 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B61 Làm tròn đến hàng nghìn, chục nghìn | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B62 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B63 Phép cộng trong phạm vi 100 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B64 Phép trừ trong phạm vi 100 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B65 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B66 Xem đồng hồ, tháng – năm | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B67 Thực hành xem đồng hồ, xem lịch | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B68 Tiền Việt Nam | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B69 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B70 Nhân số năm chữ số với số một chữ số | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B71 Chia số năm chữ số cho số một chữ số | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B72 Luyện tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B73 Thu thập số liệu, bảng số liệu | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B74 Khả năng xảy ra của một sự kiện | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B75 Thực hành thu thập, đọc bảng số liệu | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B76 Ôn tập các số đến 100 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B77 Ôn tập cộng, trừ trong phạm vi 100 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B78 Ôn tập nhân, chia trong phạm vi 100 000 | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B79 Ôn tập hình học và đo lường | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B80 Ôn tập bảng số liệu, khả năng xảy ra | 10 | 90 | 0 | 0.0% | 0.0% |
| lesson | B81 Ôn tập chung | 10 | 90 | 0 | 0.0% | 0.0% |
| daily | hôm nay (30 ngày liền) | 30 | 435 | 0 | 0.0% | 0.0% |
| daily | hôm nay (chơi lại cùng ngày) | 2 | 15 | 0 | 0.0% | 0.0% |
| level | field | 50 | 49 | 0 | 0.0% | 0.0% |
| level | forest | 50 | 49 | 0 | 0.0% | 0.0% |
| level | city | 50 | 49 | 0 | 0.0% | 0.0% |
| level | tower | 50 | 49 | 0 | 0.0% | 0.0% |
| level | garden | 50 | 49 | 0 | 0.0% | 0.0% |
| english | cec 1 A–D | 10 | 72 | 0 | 0.0% | 0.0% |
| english | cec 2 E–H | 10 | 72 | 0 | 0.0% | 0.0% |
| english | cec 3 I–L | 10 | 72 | 0 | 0.0% | 0.0% |
| english | cec 4 M–P | 10 | 72 | 0 | 0.0% | 0.0% |
| english | cec 5 Q–T | 10 | 72 | 0 | 0.0% | 0.0% |
| english | cec 6 U–X | 10 | 72 | 0 | 0.0% | 0.0% |
| english | cec 7 Y–Z | 10 | 72 | 0 | 0.0% | 0.0% |
| english | cec 8 A–Z | 10 | 72 | 0 | 0.0% | 0.0% |
| english | cec 9 A–D nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 10 A | 10 | 90 | 32 | 35.6% | 35.6% |
| english | cec 11 B | 10 | 90 | 27 | 30.0% | 30.0% |
| english | cec 12 C | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 13 D | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 14 E–H nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 15 Ôn tập 1 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | cec 16 E | 10 | 90 | 39 | 43.3% | 43.3% |
| english | cec 17 F | 10 | 90 | 28 | 31.1% | 31.1% |
| english | cec 18 G | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 19 H | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 20 I–L nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 21 Ôn tập 2 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | cec 22 I | 10 | 90 | 32 | 35.6% | 35.6% |
| english | cec 23 J | 10 | 90 | 28 | 31.1% | 31.1% |
| english | cec 24 K | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 25 L | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 26 M–P nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 27 Ôn tập 3 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | cec 28 M | 10 | 90 | 27 | 30.0% | 30.0% |
| english | cec 29 N | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 30 O | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 31 P | 10 | 90 | 27 | 30.0% | 30.0% |
| english | cec 32 Q–T nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 33 Ôn tập 4 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | cec 34 Q | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 35 R | 10 | 90 | 28 | 31.1% | 31.1% |
| english | cec 36 S | 10 | 90 | 28 | 31.1% | 31.1% |
| english | cec 37 T | 10 | 90 | 28 | 31.1% | 31.1% |
| english | cec 38 U–X nhận biết | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 39 Ôn tập 5 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | cec 40 U | 10 | 90 | 32 | 35.6% | 35.6% |
| english | cec 41 V | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 42 W | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 43 X | 10 | 90 | 38 | 42.2% | 42.2% |
| english | cec 44 W–Z nhận biết | 10 | 90 | 22 | 24.4% | 24.4% |
| english | cec 45 Ôn tập 6 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | cec 46 Y | 10 | 90 | 31 | 34.4% | 34.4% |
| english | cec 47 Z | 10 | 90 | 28 | 31.1% | 31.1% |
| english | cec 48 A–Z · Xếp chữ 1 | 10 | 90 | 36 | 40.0% | 40.0% |
| english | cec 49 A–Z · Xếp chữ 2 | 10 | 90 | 36 | 40.0% | 40.0% |
| english | look 1 Starter | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 2 U1–2 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 3 U3–4 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 4 U5–6 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 5 U7–8 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 6 U9–10 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 7 U11–12 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 8 Review | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 9 Starter Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 10 Starter Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 11 U1 Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 12 U1 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 13 U1 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 14 U2 Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 15 U2 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 16 U2 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 17 Ôn tập 1 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | look 18 U3 Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 19 U3 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 20 U3 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 21 U4 Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 22 U4 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 23 U4 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 24 Ôn tập 2 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | look 25 U5 Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 26 U5 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 27 U5 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 28 U6 Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 29 U6 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 30 U6 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 31 Ôn tập 3 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | look 32 U7 Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 33 U7 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 34 U7 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 35 U8 Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 36 U8 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 37 U8 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 38 Ôn tập 4 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | look 39 U9 Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 40 U9 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 41 U9 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 42 U10 Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 43 U10 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 44 U10 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 45 Ôn tập 5 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | look 46 U11 Từ mới | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 47 U11 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 48 U11 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 49 U12 Từ mới | 10 | 72 | 27 | 37.5% | 37.5% |
| english | look 50 U12 Câu hỏi | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look 51 U12 Luyện từ | 10 | 54 | 0 | 0.0% | 0.0% |
| english | look 52 Ôn tập 6 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | look-wb 1 Starter | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 2 U1 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 3 U2 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 4 Ôn tập 1 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | look-wb 5 U3 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 6 U4 | 10 | 72 | 9 | 12.5% | 12.5% |
| english | look-wb 7 Ôn tập 2 | 10 | 90 | 9 | 10.0% | 10.0% |
| english | look-wb 8 U5 | 10 | 72 | 9 | 12.5% | 12.5% |
| english | look-wb 9 U6 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 10 Ôn tập 3 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | look-wb 11 U7 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 12 U8 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 13 Ôn tập 4 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | look-wb 14 U9 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 15 U10 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 16 Ôn tập 5 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | look-wb 17 U11 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 18 U12 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 19 Ôn tập 6 | 10 | 90 | 0 | 0.0% | 0.0% |
| english | look-wb 20 Starters 1 | 10 | 72 | 0 | 0.0% | 0.0% |
| english | look-wb 21 Starters 2 | 10 | 72 | 0 | 0.0% | 0.0% |

## Màn — chơi lại từng chặng

Mỗi chặng 10 lượt theo kế hoạch chặng của chính màn đó, chỉ đếm câu kỹ năng rút mới (vòng suy luận, ô cộng trừ của vườn, vòng của thung lũng, xưởng, hang, chợ, pháo đài). `seen` giữ nguyên như lúc đầu, nên câu của lượt trước không nằm trong `seen` (bị câu nơi khác đẩy ra, hoặc lượt bỏ ngang chưa lưu). Không tính vào các số ở trên.

| phạm vi | bài / chặng | lượt | câu (lượt 2..N) | trùng | Trùng lượt trước | Bắt buộc |
|---|---|---|---|---|---|---|
| level | field chặng 1 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | field chặng 2 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | field chặng 3 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | field chặng 4 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | field chặng 5 | 10 | 0 | 0 | 0.0% | 0.0% |
| level | field chặng 6 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | forest chặng 1 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | forest chặng 2 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | forest chặng 3 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | forest chặng 4 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | forest chặng 5 | 10 | 0 | 0 | 0.0% | 0.0% |
| level | forest chặng 6 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | city chặng 1 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | city chặng 2 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | city chặng 3 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | city chặng 4 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | city chặng 5 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | city chặng 6 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | tower chặng 1 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | tower chặng 2 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | tower chặng 3 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | tower chặng 4 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | tower chặng 5 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | tower chặng 6 | 10 | 9 | 0 | 0.0% | 0.0% |
| level | garden chặng 1 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | garden chặng 2 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | garden chặng 3 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | garden chặng 4 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | garden chặng 5 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | valley chặng 1 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | valley chặng 2 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | valley chặng 3 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | valley chặng 4 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | valley chặng 5 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | workshop chặng 1 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | workshop chặng 2 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | workshop chặng 3 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | workshop chặng 4 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | workshop chặng 5 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | cave chặng 1 | 10 | 63 | 0 | 0.0% | 0.0% |
| level | cave chặng 2 | 10 | 63 | 0 | 0.0% | 0.0% |
| level | cave chặng 3 | 10 | 63 | 0 | 0.0% | 0.0% |
| level | cave chặng 4 | 10 | 63 | 0 | 0.0% | 0.0% |
| level | cave chặng 5 | 10 | 63 | 0 | 0.0% | 0.0% |
| level | market chặng 1 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | market chặng 2 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | market chặng 3 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | market chặng 4 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | market chặng 5 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | numberfort chặng 1 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | numberfort chặng 2 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | numberfort chặng 3 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | numberfort chặng 4 | 10 | 54 | 0 | 0.0% | 0.0% |
| level | numberfort chặng 5 | 10 | 54 | 0 | 0.0% | 0.0% |
