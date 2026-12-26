# Cửa sổ chia đôi trên iPad — đo trên `d723a964`

Cách đo: `isMobile + hasTouch` (project tablet-portrait), `level-states-sweep`:
mười màn toán, mọi kỹ năng × bậc 1–3 × hạt 1–3 (màn thường đi đủ 6 chặng con,
chặng 6 là vòng thử thách), trạng thái đang hỏi / chọn sai / gợi ý 1–3 / làm xong,
tiếng Việt và tiếng Anh. Tổng 198 752 trạng thái ở mười khung.
Không sửa mã. Dòng `#toast` che câu hỏi ở khung ngang 701–1000 không ghi (reviewer đang chữa).

## Bảng theo khung (mười màn toán)

| khung | trạng thái | cuộn >1px | cuộn nặng nhất | nút <44 | cắt | che | đè nhau | gợi ý ngoài tầm | tiếp ngoài tầm |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 507×694 | 19 865 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 507×768 | 19 868 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 590×760 | 19 875 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 590×834 | 19 855 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 639×950 | 19 867 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 678×950 | 19 886 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 694×694 | 19 880 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 438×950 | 19 889 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 795×760 | 19 880 | 239 | 63 | 0 | 0 | 0 | 570 | 70 | 0 |
| 981×950 | 19 887 | 104 | 75 | 0 | 404 | 357 | 19 211 | 0 | 12 |

Tám khung hẹp (rộng ≤694) sạch hoàn toàn ở mười màn toán, cả hai tiếng.
Hai khung rộng hơn có lỗi, xếp nặng trước ở dưới. Phần màn tiếng Anh, hộp luyện tập,
ôn theo bài, chọn bé, màn đầu, bản đồ, cửa hàng, sổ hình dán, cài đặt và thử kéo
cửa sổ giữa câu đang đo tiếp, sẽ bổ sung vào tệp này.

## Lỗi, nặng trước

| khung | màn | kỹ năng · bậc · hạt | trạng thái | số px / đếm | thấy gì |
|---|---|---|---|---|---|
| 981×950 | chợ | clock-read-5min · t2 · s1 (và clock-read-minute) | sai bước 1 | cuộn 75 | đồng hồ to, đáp án dài; sai thì phải cuộn mới thấy hết nhận xét/gợi ý. Ảnh `split-shots/market-981x950.jpg` (đang hỏi: đáp án thấy đủ) |
| 981×950 | mọi màn thẻ | — | mọi trạng thái | đè 92×41 | nút phóng +/− đè lên thẻ tiến trình góc phải trên (thấy trong ảnh chợ: dấu chấm tiến trình bị nút che). Đếm đè nhau 19 211/19 887 trạng thái |
| 981×950 | xưởng | meas-area-equal · t3 · s1 | sai bước 2 | cắt 21, che 4 | ô lưới diện tích (`ws-cell`) bị cắt/che; cùng họ meas-area-count, meas-area-rect, meas-area-square |
| 795×760 | xưởng | meas-perimeter-rect · t1 · s1 | gợi ý bước 2 | cuộn 63, gợi ý ngoài tầm | bảng hàng rào + bàn phím số cao; mở gợi ý thì nút gợi ý trôi khỏi tầm nhìn. Ảnh `split-shots/workshop-795x760.jpg` |
| 795×760 | xưởng | meas-area-equal · t3 · s2 | đang hỏi bước 1 | cuộn 58 | phải cuộn mới thấy hết đáp án |
| 795×760 | pháo đài số | num-sequence-1000 · t3 · s1 | sai bước 2 | cuộn 57 | ảnh `split-shots/numberfort-795x760.jpg` |
| 981×950 | ruộng | equations (mọi chặng con) | đã trả lời | cuộn 47 | trạng thái sau trả lời cao hơn khung |
| 981×950 | hang | choose-all-correct · t1 · s3 (en) | sai bước 1 | cuộn 45 | |
| 795×760 | xưởng | meas-perimeter-polygon/square, meas-wp-fence | sai bước 1 | cuộn 34, gợi ý ngoài tầm | |

Chữ nhỏ nhất ở mọi khung: 13 px (0 trạng thái dưới 13). Nút <44 px: 0 ở mọi khung.

## Màn còn lại (bổ sung)

Đo bằng `reports/split-other.mjs` + `reports/split-targeted.mjs` (chạm thật,
`isMobile + hasTouch`). Hộp luyện tập đo qua câu thật trong hộp luyện tập
(`openPracticeItem`, đặt tính 456 + 271) vì nút luyện tập hôm nay khoá theo sao
màn ruộng mà hạt giống không mở được; danh sách ôn theo bài chạm thật ở
507×694, 590×760, 590×834, 639×950, 694×694 (các khung còn lại nút bị hộp thoại
che lúc chạm tự động — số cuộn danh sách lấy từ lượt đo hộp, cùng một danh sách).

| màn | kết quả ở mười khung |
|---|---|
| tiếng Anh, mỗi dạng 1 câu (hộp thử toàn khung, không phải bảng đảo thật) | `listen-pick-picture` cuộn 200 (694×694), 134 (795×760), 132 (590×760), 115 (507×694), 58 (590×834), 41 (507×768); nút gợi ý dưới mép ở bốn khung đầu. Ảnh `split-shots/english-listen-pick-694x694.jpg`: thẻ đáp án thứ ba bị cắt ở mép dưới, phải cuộn. `trace-letter` cuộn 45 ở 507×694 và 694×694; `word-search` cuộn 14 ở hai khung đó. Các dạng còn lại (gồm same-initial-sound, place-sticker, color-by-text) cuộn 0, không cắt/che, nút ≥44, chữ ≥16 |
| luyện tập hôm nay (câu đặt tính) | cuộn 0 cả mười khung, nút <44: 0, cắt 0. 981×950 hộp hai cột 943×456, ảnh `split-shots/daily-question-981x950.jpg` |
| ôn theo bài (danh sách 81 bài) | danh sách cuộn trong hộp 497–743 px tuỳ khung (497 ở 639×950, 743 ở 507×694), bài dưới mép là chuyện danh sách; không cắt ngang, nút ≥44, chữ nhỏ nhất 12 |
| chọn bé | sạch cả mười khung, chữ ≥13 |
| màn đầu bé 1 | sạch; nhãn bạn đồng hành 12 px ở khung hẹp |
| màn đầu bé 2 (trang tiếng Anh lớp 1) | danh sách khối cuộn 290–568 px (568 ở 507×694, 290 ở 639/678×950); chữ nhỏ nhất 11 px (8 chỗ) |
| bản đồ | cuộn trong 110 (639/678/438×950) tới 230 (795×760); thẻ vùng dưới mép 1 ở khung thấp; vài thẻ vùng bị thẻ khác đè góc khi chưa cuộn (2 ở 507×694, 590×760, 694×694; 3 ở 795×760) — cuộn lên là chạm được. Ảnh `split-shots/map-590x834.jpg` |
| cửa hàng | danh sách cuộn 527 (795×760) tới 1058 (507×694); 9–14 nút Mua dưới mép, cuộn là thấy; không cắt/che, nút ≥44 |
| sổ hình dán | cuộn 0 trừ 507×694 cuộn 36; sạch còn lại |
| cài đặt | cuộn 52 ở 507×694 và 694×694, còn lại 0; hai công tắc vẽ 48×28 ở mọi khung (vùng chạm cao hơn hình vẽ, chưa đo vùng chạm tay) |
| vào đảo tiếng Anh / đảo Look | chữ hướng dẫn 11 px (đảo tiếng Anh) và 12 px (Look) ở khung hẹp; không cuộn/cắt |
| vòng thử thách | chặng 6 mọi màn trong lượt quét toán ở trên; vào vườn thử thách cuộn 0 |

## Kéo cửa sổ giữa câu

Vườn, đang hỏi (13 − (3 + 8)): 1194×834 → 590×834 → 981×950 → 1194×834.
Câu hỏi giữ nguyên từng chữ cả ba lần đổi, bảng cuộn 0, đáp án chạm được;
ở 590×834 bảng 566×202 nằm dưới, cảnh 3D trên. Ảnh
`split-shots/resize-mid-590x834.jpg`. Không thấy khung hỏng mới ngoài hai khung
981×950 và 795×760 đã báo.

## Ảnh mười chỗ nặng nhất

`split-shots/market-981x950.jpg`, `workshop-795x760.jpg`,
`numberfort-795x760.jpg`, `english-listen-pick-694x694.jpg`,
`workshop-area-equal-981x950.jpg`, `market-clock-981x950.jpg`,
`daily-question-981x950.jpg`, `resize-mid-590x834.jpg`,
`lesson-picker-507x694.jpg`, `map-590x834.jpg`.
Mỗi chỗ nặng đã chạm tay lại một lần khi đo (chạm thật qua Playwright touch).
