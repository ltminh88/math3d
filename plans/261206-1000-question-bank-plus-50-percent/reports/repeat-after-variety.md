# Toán: độ lặp trước và sau M1–M8 (máy đo lặp, `REPEAT_REPORT=1`)

Cùng một máy đo, cùng tham số ở cả ba lần: hạt giống 20261113, cửa sổ 5 lượt trước, 10 lần chơi lại mỗi bài,
30 ngày "Luyện tập hôm nay", 50 vòng mỗi màn, luật không lặp bật, có vườn.

- **Trước** = `main` `aca28b02` (điểm bắt đầu của M0), đo ngày 2026-12-07 trên bản sao tạm, không commit.
- **Sau M1–M5** = `main` `ab0e1858` (lần đo M9 trước, PR #202).
- **Sau M1–M8** = `main` `a7d0cad9` (2026-12-09, đã có M6 #207, M7 #205, M8 #204) → `repeat-after-variety.json`
  (đổi tên từ `repeat-after.json` mà bài kiểm ghi ra; `REPEAT_REPORT_DIR` trỏ vào thư mục nháp nên báo cáo của kế
  hoạch cũ không bị ghi đè).
- Lệnh: `REPEAT_REPORT=1 REPEAT_REPORT_DIR=<thư mục nháp> npx vitest run tools/practice/repeat-report.test.ts -t "repeat baseline report"`
  → 1 test xanh, mã thoát 0. Bài kiểm tự dựng bảng hai lần và so: hai lần giống hệt nhau.

**Lưu ý khi so:** từ #210 (Q38) một lượt "Ôn theo bài" có 10 câu thay cho 6, nên 10 lần chơi lại là 100 câu thay
cho 60, và 5 lượt trước giờ chứa 50 câu thay cho 30. Kho nhỏ (danh sách miễn, phép bảng) bị "lượt trước" phủ kín
nhanh hơn, nên tỉ lệ gặp lại trong 5 lượt của các bài có kho nhỏ tăng dù cách rút tốt hơn. Đích "khác lượt liền
trước" của kế hoạch `261207-2230-no-repeat-from-last-run` đo riêng ở báo cáo `last-run-overlap-after.md`: 0 dòng
vượt mức bắt buộc.

## Tổng

| Chỉ số | Trước (M0) | Sau M1–M5 | Sau M1–M8 |
|---|---|---|---|
| Câu trùng trong một lượt (81 bài, hôm nay, 5 màn + vườn) | 0 | 0 | 0 |
| Bài có > 10% câu gặp lại trong 5 lượt trước | 15 / 81 | 15 / 81 | 20 / 81 |
| Bài có > 2% câu gặp lại | 16 / 81 | 16 / 81 | 23 / 81 |
| "Luyện tập hôm nay" 30 ngày | 0 / 300 gặp lại | 0 / 300 | 0 / 450 (15 câu một ngày) |
| Màn field / forest / city / tower / garden, 50 vòng | 0 / 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 / 0 |
| Ô dạng × bậc dưới 60 câu (bảng A) | 35 | 33 | 30 |

## Bài gặp lại > 2% sau M1–M8

| Bài | Sau M1–M5 (60 câu) | Sau M1–M8 (100 câu) | Câu gặp lại thuộc |
|---|---|---|---|
| B4 Bảng nhân 2, 5 và bảng chia 2, 5 | 61,7% | 48,0% | phép bảng (chia 28, nhân 20) |
| B15 Luyện tập chung | 28,3% | 42,0% | phép bảng 35, `fraction-read` 7 (miễn) |
| B68 Tiền Việt Nam | 20,0% | 42,0% | `money-recognize`, `money-exchange`, `money-total-notes` (miễn) |
| B47 Số La Mã | 25,0% | 41,0% | `roman-to-number`, `number-to-roman`, `roman-clock-hour` (miễn) |
| B17 Hình tròn | 30,0% | 38,0% | `geo-radius-diameter` bậc 1 (miễn, kho 12) |
| B14 Một phần mấy | 16,7% | 31,0% | `fraction-read`, `fraction-shaded` bậc 1 (miễn) |
| B5, B6, B9, B10, B11, B12 (bảng 3, 4, 6, 7, 8, 9) | 38–42% | 25–28% | chỉ phép bảng |
| B16 Điểm ở giữa, trung điểm | 8,3% | 28,0% | `geo-midpoint` bậc 1 (miễn, kho 12) |
| B56 Nhân số bốn chữ số | 25,0% | 25,0% | `mul-thousands-mental` (miễn) |
| B21 Khối lập phương, khối hộp | 0% | 15,0% | `geo-solid-parts` bậc 1 (miễn) |
| B52 Diện tích hình chữ nhật, hình vuông | 0% | 14,0% | `meas-area-square` (miễn) |
| B57 Chia số bốn chữ số | 0% | 14,0% | `div-thousands-mental` (miễn) |
| B41 Ôn tập nhân, chia | 33,3% | 12,0% | phép bảng |
| B8 Luyện tập chung | 15,0% | 11,0% | phép bảng |
| B32 Mi-li-lít | 0% | 11,0% | `meas-ml` bậc 1 (miễn) |
| B69 Luyện tập chung | 0% | 6,0% | `money-recognize` (miễn) |
| B20 Thực hành vẽ hình, B33 Nhiệt độ | 0% | 4,0% | `geo-radius-diameter`, `meas-temperature` bậc 1 (miễn) |

Mọi câu gặp lại là phép bảng nhân chia hoặc dạng trong danh sách miễn (đếm theo nhóm kỹ năng + bậc bằng một tệp
test tạm, cùng giả lập, cộng lại khớp đúng cột của máy đo). Không câu gặp lại nào thuộc 27 dạng M6–M8. Các bài
bảng nhân chia giảm mạnh (B4 61,7 → 48%, B41 33 → 12%) nhờ cách hỏi mới của phép bảng (#218) và luật tránh lượt
trước (#214).
