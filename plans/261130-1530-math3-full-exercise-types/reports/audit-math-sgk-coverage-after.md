# Kiểm lại độ phủ Toán 3 KNTT sau Math P1–P11 (Phase 12)

- Ngày: 2026-12-05. Nền: main `8f793686` (đã có P1–P11) + nhánh `reviewer/math3-p12-reaudit`.
- Nguồn: chỉ bảng gốc [research/audit-math-sgk-coverage.md](../research/audit-math-sgk-coverage.md)
  (tên dạng chung chung, số đếm ≈), các bảng `coverage-p01.md` … `coverage-p11.md` và code
  (`skillsOfLesson`, các bảng form `pickForm`, skill entries). **Không** mở sách, PDF hay ảnh.
- Bản quyền: chỉ số bài, tên bài và tên dạng chung. Không chép đề, số liệu hay hình.

## Cách đếm (giống bảng gốc)

- **Đ / P / K / n/a**: như bảng gốc. Vẽ tự do, đo bằng thước thật, trò chơi nhóm và đố đong nước
  không tính (M3).
- **Dạng-lượt**: cộng cột "≈ số dạng" của từng bài (81 bài, **≈ 501**; bảng gốc ghi ≈ 510 vì làm tròn).
  Bài B20 (vẽ, 4) và B75 (khảo sát, 3) không có số ≈ trong bảng gốc, tôi đếm theo các dạng nó liệt kê.
- **Ngoài phạm vi máy (11 lượt)**: B7 vẽ + đố đong nước (2), B17 vẽ compa (1), B18 vẽ góc (1),
  B20 vẽ (4), B28 tự đặt đề theo tóm tắt (1, câu trả lời tự do), B35 đố đong nước (1), B47 xếp que
  tính (1). Còn lại **490** dạng-lượt làm được trên máy.
- **Hở trước**: mỗi dạng ở cột "Còn thiếu" của bảng gốc là 1 lượt (kể cả dạng ghi "nhỏ" trong ngoặc
  nếu làm được trên máy). Dạng ghép như "ghép quả cân/ca" tách thành 2. Tổng **85**.
- Một dạng tính là phủ khi có ít nhất một form sinh được ở bài đó (gắn trực tiếp hoặc qua `mixOf`),
  ở bất kỳ tier nào. Form chỉ mở từ T2/T3 vẫn tính là phủ.

## Tổng

| | Trước (bảng gốc, main `cb31992`) | Sau (P1–P12) |
|---|---|---|
| Bài Đ / P / K / n/a | 36 / 44 / 0 / 1 | **75 / 5 / 0 / 1** |
| Dạng-lượt hở (trong 490 làm được trên máy) | 85 | **6** (P12: 9) |
| Phủ / dạng làm được trên máy | 405 / 490 = 82,7 % | **484 / 490 = 98,8 %** (P12: 98,2 %) |
| Phủ / mọi dạng-lượt (cả vẽ, đo tay) | 405 / 501 = 80,8 % | **484 / 501 = 96,6 %** (P12: 96,0 %) |

Cập nhật 2026-12-05: tác giả duyệt gắn đồng hồ/lịch lớp 2 vào B7 (đề xuất 1–4). Ba dạng đọc giờ,
giờ sáng/chiều, xem lịch đã phủ; "đọc cân kg" vẫn hở vì chưa có form, nên B7 vẫn là **P**.

Cập nhật 2026-12-23: thêm bốn dạng nữa đã phủ: ghép ca/bình (B34, #337), lọc biểu thức theo ngưỡng
(B42, #340), bảng số liệu có tiền (B80, #338) và đọc cân kg (B7, skill `meas-kg-read`). Còn hở hai
dạng: lập số từ thẻ ở B46 (tác giả không chọn làm) và suy luận xếp thứ tự ở B1 (nhỏ). Tổng thành
**488 / 490 = 99,6 %** dạng làm được trên máy, **488 / 501 = 97,4 %** mọi dạng-lượt, bài Đ / P / K / n/a
là 79 / 1 / 0 / 1. Các bảng bên dưới giữ nguyên trạng thái ngày 2026-12-05.

Mục tiêu M6 (≥ 95 %) đạt theo cả hai cách đếm. Bảng gốc ước "70–75 %" bằng tay, cao hơn cách đếm
ở đây vì nó gộp cả cảm giác lặp khung; con số 82,7 % là cùng cách đếm với cột "sau", để so cùng loại.

## Bảng từng bài

Chỉ ghi các bài có thay đổi hoặc còn hở. Các bài còn lại giữ **Đ** như bảng gốc (B2, B3, B5, B6,
B9, B11, B13, B14, B21, B23, B25, B26, B30, B33, B36, B37, B39, B44, B48, B50, B52, B56, B57, B61,
B68, B70, B71, B73, B74, B75) và B20 giữ **n/a**.

| Bài | ≈ dạng | Trước | Sau | Dạng hở trước → form phủ bây giờ (phase) | Còn hở |
|---|---|---|---|---|---|
| B1 Ôn số đến 1 000 | 7 | Đ | Đ | — | (suy luận xếp thứ tự từ lời — nhỏ) |
| B4 Bảng 2, 5 | 5 | P | Đ | so sánh hai phép tính → `table-facts-compare` compare-two (P8) | — |
| B7 Ôn hình học, đo lường | 11 | P | **P** | khối trụ/cầu → round-solids (P11); thẳng hàng → `geo-collinear` (P10); đường gấp khúc → `geo-polyline-length` (P10); đọc giờ, giờ sáng/chiều, xem lịch → `clock-read-hour-half`, `clock-sang-chieu-24h`, `calendar-weekday` gắn thêm B7 (2026-12-05, tác giả duyệt) | đọc cân kg (chưa có form đọc theo kg) |
| B8 Luyện tập chung | 9 | P | Đ | ×1, :1, ×0, 0 : n → `mul-div-zero-one` (P8); gấp khúc qua mix B7 (P10) | — |
| B10 Bảng 7 | 6 | P | Đ | so sánh, lọc theo ngưỡng → compare-two, filter-threshold (P8; bảng 7 từ T3) | — |
| B12 Bảng 9 | 7 | P | Đ | tra lưới, cặp thừa số → grid-read (T3), factor-pair (P8) | — |
| B15 Luyện tập chung | 6 | Đ | Đ | lọc theo ngưỡng (nhỏ) → qua mix B10/B12 (P8) | — |
| B16 Trung điểm | 6 | P | Đ | thẳng hàng → `geo-collinear` (P10) | — |
| B19 Hình phẳng | 7 | P | Đ | gọi tên đỉnh, cạnh; cạnh đối HCN → name-vertices, name-sides, rect-opposite (P11) | — |
| B22 Luyện tập chung | 6 | P | Đ | bán kính ↔ cạnh hình → circle-in-square (P11) | (khối sơn mặt cần cảnh 3D — nhỏ) |
| B24 Gấp lên nhiều lần | 5 | P | Đ | gấp 1 bước, thêm ↔ gấp, sơ đồ chuỗi → `times-more-vs-times` (P9) | — |
| B27 Giảm đi nhiều lần | 5 | P | Đ | giảm 1 bước, bảng gấp/giảm → `times-more-vs-times` (P9) | — |
| B29 Luyện tập chung | 5 | P | Đ | chuỗi gấp/giảm/thêm/bớt → chain qua mix (P9) | — |
| B31 Gam | 5 | P | Đ | kg↔g, ước lượng → convert, estimate (P4) | — |
| B32 Mi-li-lít | 4 | P | Đ | l↔ml → convert (P4) | — |
| B34 Thực hành đơn vị đo | 6 | P | **P** | ước lượng → estimate (P4); ghép quả cân → pick-weights (P4, T3) | ghép ca/bình nước để được một lượng cho trước |
| B35 Luyện tập chung | 6 | P | Đ | biểu thức 2 phép có đơn vị → unit-expr g/ml/mm (P4, P5) | — |
| B38 Biểu thức số | 6 | P | Đ | so sánh biểu thức, tính thuận tiện → compare-expr, convenient (P9) | — |
| B40 Luyện tập chung | 6 | P | Đ | thuận tiện → qua mix B38 (P9) | — |
| B41 Ôn nhân chia | 9 | P | Đ | chữ số thiếu × : → missing-digit (P9) | — |
| B42 Ôn biểu thức | 7 | P | **P** | chọn dấu → `expr-choose-sign` (P9) | lọc biểu thức (nhân/chia, ngoặc) theo ngưỡng |
| B43 Ôn hình học, đo lường | 9 | P | Đ | khối trụ, gấp khúc, ước lượng → round-solids, polyline, estimate (P4, P10, P11) | — |
| B45 Số có 4 chữ số | 9 | P | Đ | liền trước/sau, dãy, tia số → neighbours, consecutive, sequence, number line (P7) | — |
| B46 So sánh trong 10 000 | 6 | P | **P** | so sánh với tổng → compareSum (P7) | lập số từ thẻ: form có ở skill B45 (và mix B49/B76), không gắn B46 |
| B49 Luyện tập chung | 9 | P | Đ | dãy số 4 chữ số → qua mix B45 (P7) | — |
| B51 Diện tích, cm² | 5 | P | Đ | đọc/viết cm², tính với cm² → read-write-cm2, cm2-calc (P11) | — |
| B53 Luyện tập chung | 9 | P | Đ | đổi đơn vị trong chu vi → mixed-units (P5) | — |
| B54 Cộng trong 10 000 | 6 | P | Đ | đặt tính, nhẩm tròn nghìn/trăm, so sánh kết quả → column (P1), mental-round (P2; tròn trăm từ T2, P12), compare-results, pick-extreme (P2) | — |
| B55 Trừ trong 10 000 | 5 | P | Đ | như B54 | — |
| B58 Luyện tập chung | 8 | P | Đ | gấp khúc → `geo-polyline-length` (P10) | — |
| B59 Số có 5 chữ số | 9 | P | Đ | liền trước/sau, dãy → (P7) | — |
| B60 So sánh trong 100 000 | 6 | P | Đ | chữ số thiếu trong so sánh → missingDigitCompare (P7) | — |
| B62 Luyện tập chung | 9 | P | Đ | dãy số, đố số → qua mix, digitRiddle (P7) | — |
| B63 Cộng trong 100 000 | 5 | P | Đ | nhẩm tròn nghìn/chục nghìn, cộng 3 số → mental-round, three-sum (P2) | — |
| B64 Trừ trong 100 000 | 6 | P | Đ | như B63; so sánh biểu thức → compare-results (P2) | — |
| B65 Luyện tập chung | 6 | P | Đ | 3 số tròn nghìn, ngoặc số lớn → three-sum, bracket-expr (P2, P3) | — |
| B66 Đồng hồ, tháng – năm | 6 | P | Đ | tính với giờ/phút → end-after, start-before, time-unit-convert (P6) | — |
| B67 Thực hành đồng hồ | 6 | P | Đ | giờ kết thúc sau N phút → end-after (P6) | — |
| B69 Luyện tập chung | 10 | P | Đ | giờ kém, đổi đơn vị thời gian, trước/sau N phút → kem-reading/kem-set, time-unit-convert, end/start (P6) | — |
| B72 Luyện tập chung | 7 | P | Đ | chữ số thiếu × : → missing-digit 5 chữ số (P9) | — |
| B76 Ôn số đến 100 000 | 9 | P | Đ | dãy số, đố số → qua mix (P7) | — |
| B77 Ôn cộng trừ 100 000 | 8 | P | Đ | lọc theo ngưỡng, nhẩm số lớn → filter-threshold, mental-round (P2, P3) | — |
| B78 Ôn nhân chia 100 000 | 10 | P | Đ | chọn dấu → `expr-choose-sign` (P9) | — |
| B79 Ôn hình học, đo lường | 9 | P | Đ | thẳng hàng, l↔ml, giờ/lịch → mix B16, B32, B66 (P4, P6, P10) | — |
| B80 Ôn số liệu, khả năng | 4 | P | **P** | — | bảng số liệu kết hợp tiền (tiết kiệm) |
| B81 Ôn chung | 7 | P | Đ | diện tích từ chu vi → from-perimeter (P5, T3) | — |

## Sáu dạng-lượt còn hở (P12: chín)

| # | Bài | Dạng (chung) | Lý do / đề xuất |
|---|---|---|---|
| 1 | B7 | đọc cân kg | `meas-gram` đọc theo g (nội dung B31) nên kg lớp 2 cần một form "đọc cân kg" riêng. **Việc sau**, chưa làm. (Đọc giờ, xem lịch, giờ sáng/chiều đã gắn B7 ngày 2026-12-05.) |
| 2 | B34 | ghép ca/bình nước để được một lượng | **Đề xuất:** form `pick-jugs` cho `meas-ml-calc` (T3), soi gương `pick-weights` của P4. Khoảng 0,3 ngày. |
| 3 | B42 | lọc biểu thức nhân/chia, có ngoặc theo ngưỡng | **Đề xuất:** form filter-threshold cho `expr-order`/`expr-brackets` (T3), dùng lại khung multi-select của P3/P8. Khoảng 0,3 ngày. |
| 4 | B46 | lập số từ thẻ | Form `digitCards` có ở `num-place-value-10000` (B45), qua mix B49/B76 trẻ vẫn gặp. **Đề xuất:** gắn skill đó thêm vào B46 nếu tác giả muốn bài so sánh có dạng này. |
| 5 | B80 | bảng số liệu có tiền (tiết kiệm) | **Đề xuất:** thêm ngữ cảnh tiền cho `table-read`/`table-sums` (đơn vị nghìn đồng). Khoảng 0,3 ngày. |
| 6 | B1 | suy luận xếp thứ tự từ lời (nhỏ) | Đã ghi "nhỏ" từ bảng gốc. **Đề xuất:** để sau, gộp vào một kế hoạch "suy luận" nếu có. |

Ngoài phạm vi máy, giữ nguyên theo M3: vẽ (B7, B17, B18, B20), đo bằng thước thật, đố đong nước
(B7, B35), xếp que tính (B47), tự đặt đề (B28). Ghi chú nhỏ không tính là hở: khối sơn mặt và đếm
khối xếp chồng (B22, cần cảnh 3D mới); bảng 7, 9 ở B10/B12 chỉ mở từ T3 (cố ý, P8).

## Thay đổi code trong Phase 12

- `mental-round` của `add-4digit`/`sub-4digit`: T1 giữ tròn nghìn, từ T2 dùng **tròn trăm**
  (cùng nhịp với 5 chữ số: tròn chục nghìn ở T1, tròn nghìn từ T2). Đóng dạng "nhẩm tròn trăm"
  ở B54/B55. Test viết trước (đỏ: 0 lượt tròn trăm), sau đó xanh; pin `arithmetic-seed-equal`
  của hai skill đổi có chủ ý.
- `lesson-coverage.test.ts`: thêm kiểm "số form": mọi skill P1–P11 đụng tới phải sinh ≥ 2 khung
  (story key + prompt các bước) qua T1–T3; danh sách miễn trừ đang rỗng; một test chứng minh skill
  một form đếm ra 1.

## Câu hỏi còn mở

1. ~~B7: có gắn thêm đồng hồ/lịch lớp 2 vào B7 không?~~ Đã chốt 2026-12-05: có (ba skill đồng hồ/lịch). Còn form "đọc cân kg" lớp 2 cho B7 là việc sau.
2. Ba form nhỏ (pick-jugs, lọc biểu thức, bảng tiền) gộp thành một kế hoạch tiếp theo ≈ 1 ngày,
   hay để trong backlog?
