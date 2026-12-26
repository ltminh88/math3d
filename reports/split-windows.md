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
