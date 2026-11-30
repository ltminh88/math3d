# Kiểm độ phủ Toán 3 KNTT (tập 1 + 2) so với game — audit độc lập

- Ngày: 2026-11-30. Chỉ đọc code, không sửa `src/`. Nền: main `cb31992`.
- Nguồn SGK: bản PDF scan (file `.txt` đi kèm rỗng, chỉ có chữ "SACHHOC.COM") → OCR lại từng trang (tesseract, máy local, không commit), đối chiếu ảnh mục lục. Có trang OCR thiếu chữ (trang nhiều hình) nên số dạng bài là **ước lượng (≈)**.
- Bản quyền: chỉ ghi số bài, tên bài, tên dạng bài chung chung và số đếm. Không chép đề, số liệu, câu chữ hay hình.
- Báo cáo cũ `plans/261121-0920-sgk-kntt-full-coverage/reports/muse-min-261123-lesson-coverage-audit.md` chỉ kiểm "bài có ≥ 1 skill sinh câu được", **không** kiểm dạng bài. Kết luận "80/81 bài" của nó đúng về kỹ thuật nhưng không nói gì về độ phủ nội dung.

## Định nghĩa

- **Đủ (Đ)**: mọi dạng bài làm được trên máy (bỏ qua vẽ, đo tay, trò chơi nhóm) đều có ít nhất một dạng câu tương ứng trong game.
- **Thiếu một phần (P)**: có skill, nhưng ≥ 1 dạng bài làm được trên máy không có dạng câu nào.
- **Không có (K)**: không skill nào. **n/a**: bài toàn vẽ/thực hành tay.
- Mục lục 81 bài trong game (`kntt-lessons-tap1.ts`, `kntt-lessons-tap2.ts`) khớp mục lục sách (đã đối chiếu ảnh mục lục tập 1 và OCR mục lục tập 2).

## 1. Bảng từng bài

Cột "Dạng SGK" ghi số dạng ≈ và các dạng tiêu biểu. "Skill" ghi skill gắn trực tiếp; bài ôn ghi "mix Bx…".

| Bài | Dạng SGK (≈ số, tiêu biểu) | Skill game | Phủ | Còn thiếu (dạng chung) |
|---|---|---|---|---|
| B1 Ôn số đến 1 000 | ≈7: đọc/viết theo hàng, viết thành tổng, liền trước/sau, ba số liên tiếp, so sánh, sắp xếp, suy luận thứ tự | 6 skill `num-*-1000` | Đ | (suy luận xếp thứ tự từ lời — nhỏ) |
| B2 Ôn cộng trừ 1 000 | ≈7: nhẩm tròn chục/trăm, đặt tính, bảng số hạng–tổng, toán lời 1 bước, sơ đồ chuỗi phép tính, lọc phép tính theo kết quả, toán 2 phần | 13 skill `add-sub-*` | Đ | — |
| B3 Tìm thành phần cộng trừ | ≈5: tìm số hạng / số bị trừ / số trừ, bảng thành phần, chọn đáp án, toán lời | `unknown-add-sub`, `-wp` | Đ | — |
| B4 Bảng 2, 5 | ≈5: hoàn thành bảng, đếm thêm, so sánh hai phép tính, toán lời nhân/chia | bảng 2,5 + `pattern-skip-count` | P | so sánh hai phép tính (<, >, =) |
| B5 Bảng 3 | ≈4: lập bảng, số còn thiếu, cặp phép tính cùng kết quả, toán lời | bảng 3 + skip | Đ | — |
| B6 Bảng 4 | ≈4: như B5 | bảng 4 + skip | Đ | — |
| B7 Ôn hình học, đo lường | ≈11: gọi tên khối (cả khối trụ, khối cầu), ba điểm thẳng hàng, độ dài đường gấp khúc, đếm tứ giác, đọc cân kg, đọc giờ, xem lịch, toán lời, ghép đồng hồ chiều/tối, đố đong nước, vẽ | `meas-len-*` (8), `geo-shape-*`, `geo-solid-identify`, `meas-ruler-read` | P | khối trụ/cầu, thẳng hàng, **đường gấp khúc**, cân kg, giờ/lịch (có skill ở B66 nhưng không gắn B7). Ghi chú: 8 skill đổi đơn vị độ dài gắn B7 nhưng B7 không có bài đổi đơn vị |
| B8 Luyện tập chung | ≈9: xếp thứ tự, viết tổng, đặt tính, bảng thành phần, **nhân/chia với 1, nhân với 0, 0 chia**, cặp phép tính, toán lời, đường gấp khúc | mix B1–B7 + `pattern-add/sub` | P | quy tắc ×1, :1, ×0, 0: (bảng chỉ drill thừa số 2–10), đường gấp khúc |
| B9 Bảng 6 | ≈6: nhẩm, cặp cùng kết quả, số còn thiếu, bảng thừa số–tích, bảng SBC–SC–thương, toán lời | bảng 6 + skip | Đ | — |
| B10 Bảng 7 | ≈6: + lọc phép tính theo ngưỡng, so sánh hai phép tính | bảng 7 + skip | P | so sánh hai phép tính, lọc theo ngưỡng |
| B11 Bảng 8 | ≈5 | bảng 8 + skip | Đ | — |
| B12 Bảng 9 | ≈7: + tra bảng nhân–chia (lưới), tìm hai số có tích cho trước | bảng 9 + skip | P | tra lưới bảng nhân, tìm cặp thừa số |
| B13 Tìm thành phần nhân chia | ≈6: tìm thừa số / SBC / số chia, bảng, toán lời | `unknown-mul-div`, `-wp` | Đ | — |
| B14 Một phần mấy | ≈5: phần đã tô, đọc, chọn hình, khoanh 1/n nhóm, 1/n của số | 6 skill `fraction-*` | Đ | — |
| B15 Luyện tập chung | ≈6 | mix B9–B14 | Đ | (lọc theo ngưỡng — nhỏ) |
| B16 Trung điểm | ≈6: ba điểm thẳng hàng, điểm ở giữa, trung điểm Đ/S, tìm trung điểm trên hình, cắt dây | `geo-midpoint`, `-length` | P | ba điểm thẳng hàng |
| B17 Hình tròn | ≈4: tâm, bán kính, đường kính, độ dài qua nhiều bán kính, vẽ | `geo-circle-parts`, `geo-radius-diameter` | Đ | (vẽ compa) |
| B18 Góc | ≈3: góc vuông/không vuông, hình nhiều góc vuông nhất, vẽ | `geo-right-angle`, `geo-count-right-angles` | Đ | (vẽ) |
| B19 Tam giác, tứ giác, HCN, HV | ≈7: gọi tên đỉnh/cạnh, đếm hình, nhận HV/HCN, đo cạnh, cạnh đối bằng nhau → tính quãng đường | `geo-shape-classify`, `geo-shape-count` | P | gọi tên đỉnh, cạnh; dùng tính chất cạnh HCN để tính |
| B20 Thực hành vẽ | vẽ góc vuông, đường tròn, HV, HCN | mix B17–B19 | n/a | — |
| B21 Khối lập phương, hộp CN | ≈5: đếm đỉnh/cạnh/mặt, mặt là hình gì, nhân theo số cạnh/mặt | `geo-solid-identify`, `geo-solid-parts` | Đ | — |
| B22 Luyện tập chung | ≈6: trung điểm trên HV, bán kính ↔ cạnh HV, đường kính ↔ chiều dài HCN, đếm hình, khối sơn mặt | mix | P | kết hợp bán kính với cạnh hình |
| B23 Nhân 2 cs × 1 cs | ≈5 | `mul-2d-1d`, `mul-tens-mental`, `-wp` | Đ | — |
| B24 Gấp lên nhiều lần | ≈5: bảng "thêm n đơn vị" đối chiếu "gấp n lần", sơ đồ chuỗi, toán lời gấp | `wp-times-then-add/sub` (2 bước) | P | **gấp 1 bước; phân biệt thêm/gấp; sơ đồ chuỗi** |
| B25 Chia hết, có dư | ≈4 | `div-rem-floor/ceil`, logic | Đ | — |
| B26 Chia 2 cs : 1 cs | ≈6 | 5 skill `div-2d-*` | Đ | — |
| B27 Giảm đi nhiều lần | ≈5: bảng gấp/giảm, sơ đồ, toán lời giảm, tìm số chia | `wp-divide-then-add/sub` | P | giảm 1 bước (`div-reduce-times` chỉ gắn B37), bảng gấp/giảm |
| B28 Toán hai bước | ≈5 | 4 skill `wp-*` | Đ | (đặt đề theo tóm tắt) |
| B29 Luyện tập chung | ≈5: + chuỗi gấp/giảm/thêm/bớt | mix B23–B28 | P | chuỗi gấp/giảm/thêm/bớt |
| B30 Mi-li-mét | ≈5: đổi cm↔mm, m↔mm, so sánh độ dài, tính với mm, sơ đồ gấp/giảm có đơn vị, toán lời | `meas-ruler-read`, `meas-mm-convert`, `meas-len-*` (8) | Đ | — |
| B31 Gam | ≈5: đổi kg↔g, đọc cân đĩa, nặng hơn/tổng, tính với g, ước lượng khối lượng | `meas-gram`, `-calc` | P | đổi kg↔g, ước lượng cân nặng hợp lý |
| B32 Mi-li-lít | ≈4: đọc lượng nước, 1 l ↔ ml, tính với ml, toán lời | `meas-ml`, `-calc` | P | đổi l ↔ ml |
| B33 Nhiệt độ | ≈4 | `meas-temperature`, `-compare` | Đ | — |
| B34 Thực hành đơn vị đo | ≈6: đo mm, chọn số đo hợp lý, chọn quả cân ghép, ghép ca nước | mix B30–B33 | P | ước lượng đơn vị/số đo, ghép quả cân/ca |
| B35 Luyện tập chung | ≈6: biểu thức có đơn vị, đọc cân, toán lời mm, đố đong nước | mix | P | biểu thức 2 phép có đơn vị |
| B36 Nhân 3 cs × 1 cs | ≈6 | `mul-3d-1d`, `mul-hundreds-mental`, `-wp` | Đ | — |
| B37 Chia 3 cs : 1 cs | ≈6 | 5 skill | Đ | — |
| B38 Biểu thức số | ≈6: giá trị biểu thức, thứ tự phép tính, ngoặc, chọn giá trị, biểu thức lớn/bé nhất, tính thuận tiện | `expr-*`, logic | P | so sánh biểu thức; tính thuận tiện (kết hợp) |
| B39 Gấp mấy lần | ≈5 | `wp-times-compare`, `wp-difference-compare` | Đ | — |
| B40 Luyện tập chung | ≈6: + nhân 3 số thuận tiện | mix | P | tính thuận tiện |
| B41 Ôn nhân chia | ≈9: + chữ số thiếu trong phép nhân/chia, chọn đáp án | mix | P | chữ số thiếu trong nhân/chia |
| B42 Ôn biểu thức | ≈7: + chọn dấu phép tính, biểu thức lớn hơn số | mix B38 | P | **chọn dấu + − × :**, lọc biểu thức theo ngưỡng |
| B43 Ôn hình học, đo lường | ≈9: góc vuông, trung điểm, bán kính, đếm khối (cả khối trụ), đường gấp khúc mm, cân, ước lượng đơn vị, tính với đơn vị | mix | P | khối trụ, đường gấp khúc, ước lượng đơn vị |
| B44 Ôn chung | ≈6 | mix | Đ | — |
| B45 Số có 4 chữ số | ≈9: đọc/viết, tia số, bảng hàng, liền trước/sau, chữ số hàng, viết tổng, dãy tròn trăm/chục, lập số từ thẻ | `num-read-write-10000`, `num-place-value-10000` | P | **liền trước/sau, dãy/tia số 4 chữ số** (chỉ có ở phạm vi 1 000) |
| B46 So sánh trong 10 000 | ≈6: + so sánh với tổng các hàng, lập số từ thẻ | `num-compare-10000`, `num-order-10000` | P | so sánh với tổng (chỉ có ở 1 000 và 100 000), lập số từ thẻ |
| B47 Số La Mã | ≈7 | 4 skill `roman-*` | Đ | (xếp que tính) |
| B48 Làm tròn chục, trăm | ≈4 | `round-tens`, `round-hundreds` | Đ | — |
| B49 Luyện tập chung | ≈9 | mix | P | dãy số 4 chữ số |
| B50 Chu vi | ≈7 | 4 skill `meas-perimeter-*`, `meas-wp-fence` | Đ | — |
| B51 Diện tích, cm² | ≈5: so sánh diện tích, đếm ô, đọc/viết cm², tính với cm², toán lời | `meas-area-count`, `-equal` | P | đọc/viết cm², phép tính với cm² |
| B52 Diện tích HCN, HV | ≈6 | `meas-area-rect/square` | Đ | — |
| B53 Luyện tập chung | ≈9: + chu vi có đổi dm/m → cm, chu vi bằng nhau diện tích khác | mix | P | đổi đơn vị trong bài chu vi |
| B54 Cộng trong 10 000 | ≈6: đặt tính, toán lời, nhẩm tròn nghìn, nhẩm tròn trăm, chọn kết quả lớn nhất, toán 2 bước | `add-4digit`, `add-sub-10000-wp`, find-error, missing-digit, bug-choice | P | **nhẩm tròn nghìn/trăm; đặt tính từng hàng (chỉ có ≤ 1 000); so sánh kết quả** |
| B55 Trừ trong 10 000 | ≈5 | `sub-4digit` + như B54 | P | như B54 |
| B56 Nhân 4 cs | ≈7 | 4 skill | Đ | — |
| B57 Chia 4 cs | ≈7 | 5 skill | Đ | — |
| B58 Luyện tập chung | ≈8: + tìm thành phần số lớn, đường gấp khúc | mix | P | đường gấp khúc |
| B59 Số có 5 chữ số | ≈9 | `num-read-write-100000`, `num-expand-100000` | P | **liền trước/sau, dãy số 5 chữ số** |
| B60 So sánh trong 100 000 | ≈6: + tìm chữ số cho phép so sánh đúng | `num-compare/order-100000` | P | chữ số thiếu trong so sánh |
| B61 Làm tròn nghìn, chục nghìn | ≈4 | 3 skill `round-*` | Đ | — |
| B62 Luyện tập chung | ≈9 | mix | P | dãy số, đố số theo chữ số |
| B63 Cộng trong 100 000 | ≈5: đặt tính, nhẩm tròn nghìn/chục nghìn, cộng 3 số, toán 2 bước | `add-5digit`, `-wp`, bug-choice… | P | **nhẩm tròn nghìn/chục nghìn; cộng 3 số lớn** |
| B64 Trừ trong 100 000 | ≈6 | `sub-5digit` + như B63 | P | như B63; so sánh biểu thức |
| B65 Luyện tập chung | ≈6 | mix | P | nhẩm 3 số tròn nghìn, biểu thức ngoặc số lớn |
| B66 Đồng hồ, tháng – năm | ≈6: đọc giờ phút, đồng hồ số ↔ kim, **tính với giờ/phút**, số ngày tháng, lịch | 9 skill `clock-*`, `calendar-*` | P | phép tính với đơn vị thời gian |
| B67 Thực hành đồng hồ, lịch | ≈6: quay kim, giờ bắt đầu + thời lượng → giờ kết thúc, thời lượng, thứ tự việc, chọn ngày | mix B66 | P | **giờ kết thúc sau N phút** |
| B68 Tiền Việt Nam | ≈5 | 6 skill `money-*` | Đ | — |
| B69 Luyện tập chung | ≈10: **giờ kém**, lịch, đổi tiền, **đổi giờ↔phút, năm↔tháng, tuần↔ngày, ngày↔giờ**, trước/sau N phút, tuổi theo tháng | mix | P | giờ kém, đổi đơn vị thời gian, trước/sau N phút |
| B70 Nhân 5 cs | ≈7 | 3 skill | Đ | — |
| B71 Chia 5 cs | ≈7 | 4 skill | Đ | — |
| B72 Luyện tập chung | ≈7 | mix | P | chữ số thiếu trong nhân/chia |
| B73 Thu thập, bảng số liệu | ≈7 | 5 skill `tally/table-*` | Đ | — |
| B74 Khả năng xảy ra | ≈3 | `chance-bag`, `chance-dice` | Đ | — |
| B75 Thực hành số liệu | khảo sát, bảng, xúc xắc | mix | Đ | — |
| B76 Ôn số đến 100 000 | ≈9 | mix | P | dãy số, đố số theo chữ số |
| B77 Ôn cộng trừ 100 000 | ≈8: + lọc kết quả theo ngưỡng, so sánh quãng đường, toán năm | mix | P | lọc theo ngưỡng; nhẩm số lớn |
| B78 Ôn nhân chia 100 000 | ≈10: + rút về đơn vị (giá), chọn dấu phép tính | mix | P | chọn dấu phép tính |
| B79 Ôn hình học, đo lường | ≈9: thẳng hàng, trung điểm, chu vi, diện tích hình ghép, đổi m–dm–cm–mm, l↔ml, tính có đơn vị, đồng hồ, lịch | mix (không gồm B66) | P | thẳng hàng, l↔ml, giờ/lịch không vào mix |
| B80 Ôn số liệu, khả năng | ≈4: bảng 2 chiều, bảng tiền tiết kiệm | mix | P | bảng kết hợp tiền |
| B81 Ôn chung | ≈7: + diện tích HV từ chu vi | mix | P | diện tích từ chu vi |

## 2. Độ đa dạng dạng câu

Đếm từ code generator (một tác tử phụ đọc riêng, tôi kiểm lại các chỗ chính bằng tay). "Dạng" = khung đề/kiểu việc trẻ làm; đổi ngữ cảnh, đổi khoảng số, đổi tier mà cùng khung thì vẫn là 1 dạng.

- **154 skill toán, 102 skill chỉ có 1 dạng.** Cả 154 đều sinh câu được ở T1–T3 (đã chạy thử 200 lần mỗi tier, không lỗi).
- Skill đa dạng nhất: `add-sub-*-wp` (7 dạng), nhóm đo lường cũ (2–3 dạng mỗi skill), `mul-div-large-wp` (4).
- Bảng nhân chia: khoảng 9 dạng rải ở các màn (tính ×, tính :, chọn biểu thức, thiếu thừa số, họ phép tính, Đúng/Sai, mảng/nhóm bằng nhau, chọn hai phép tính cho mảng, chia phần/xếp giỏ). **Không có** so sánh hai phép tính, lọc theo ngưỡng, ×0/×1, tra lưới bảng. `question-generator.ts` (6 dạng) không có chỗ gọi trong game, chỉ có test.

Skill 1 dạng đáng chú ý nhất so với SGK (SGK dùng nhiều dạng cho cùng chủ đề):

| Skill (1 dạng) | Dạng duy nhất | SGK dùng cho chủ đề này (≈) |
|---|---|---|
| `add-4digit`, `sub-4digit`, `add-5digit`, `sub-5digit` | "Tính a ± b" (bàn phím số) | ≈6 dạng/bài: đặt tính, nhẩm tròn nghìn/trăm, toán lời 1–2 bước, so sánh kết quả, biểu thức 3 số, chữ số thiếu |
| `add-sub-column` | đặt tính từng hàng, có nhớ/vay | dạng này **chỉ tới 1 000**; B54–B64 không có bước đặt tính |
| `add-sub-1000`, `add-sub-1000-chain` | tính; tính chuỗi 3 số | B2 có ≈7 dạng (bù bằng 11 skill khác ở B2) |
| `mul-3d/4d/5d-1d`, `div-3d/4d/5d-1d` | "Tính a × b", "a : b" | ≈6–7 dạng/bài (bảng thừa số–tích, chữ số thiếu, so sánh kết quả, toán lời) |
| `mul-thousands-mental`, `div-thousands-mental` | tính nhẩm | B56–B57 có thêm nhẩm thiếu số, Đúng/Sai (đã có ở mức trăm) |
| `meas-len-*` (7/8 skill) | mỗi skill 1 khung: thang đổi, đổi kề, đổi xa, so sánh, xếp, chọn đơn vị, cộng trừ | cả nhóm 8 skill phủ đủ dạng SGK về độ dài; riêng lẻ thì đơn điệu |
| `round-tens/hundreds/thousands/ten-thousands` | làm tròn n | ≈4 dạng: làm tròn, ai nói đúng, làm tròn đến hàng nào, đoán số theo làm tròn |
| 10/11 skill giờ, 5/6 skill tiền, 7 skill số liệu | 1 khung MCQ mỗi skill | B66–B69 ≈6–10 dạng; tiền ≈5 (đủ nhờ 6 skill) |
| 22 skill suy luận (`wp-*`, `unknown-*`, `expr-*`, `pattern-*`) | 1 khung mỗi skill | biểu thức ≈7 dạng ở B38/B42 (thiếu so sánh, chọn dấu, thuận tiện) |

Kết luận: số skill nhiều, nhưng với phạm vi 10 000 và 100 000, cộng trừ chỉ có dạng "tính" + toán lời + chọn đáp án bẫy. Trẻ yếu cộng trừ sẽ gặp lặp một khung.

## 3. Chủ đề SGK chưa có skill nào

1. Độ dài **đường gấp khúc** (B7, B8, B28, B43, B58) — không có generator nào.
2. **Ba điểm thẳng hàng** (B7, B16, B79).
3. **Khối trụ, khối cầu** (B7, B43) — chỉ có lập phương và hộp chữ nhật.
4. Nhân/chia với **1 và 0** (B8).
5. **Gấp 1 bước và đối chiếu thêm/gấp, bớt/giảm** (B24, B27, B29): chỉ có toán lời 2 bước; `div-reduce-times` gắn B37.
6. **Đổi đơn vị thời gian** (giờ↔phút, tuần↔ngày, năm↔tháng, ngày↔giờ), **giờ kém**, **thời điểm sau/trước N phút** (B66, B67, B69).
7. Đổi **kg↔g** và **l↔ml** (B31, B32, B79). (Đổi độ dài thì đủ.)
8. **Ước lượng số đo hợp lý** cho khối lượng, dung tích, nhiệt độ (B31, B34, B43); độ dài thì có.
9. **Chọn dấu phép tính** cho biểu thức (B42, B78) và **so sánh biểu thức** (B38, B42, B77).
10. **Tính thuận tiện** (kết hợp, nhóm số tròn) (B38, B40, B42).
11. **Nhẩm tròn nghìn/chục nghìn** cho cộng trừ (B54, B55, B63, B64, B65).
12. **Liền trước/sau, dãy số, tia số** ở phạm vi 10 000 và 100 000 (B45, B49, B59, B62, B76).
13. **Chữ số thiếu trong phép nhân/chia** (B41, B72, B78); có cho cộng trừ.
14. Đọc/viết **cm²** và phép tính với cm² (B51).
15. So sánh hai phép tính trong bảng (B4, B10), tra lưới bảng nhân (B12).

## 4. Tổng kết

- **81 bài: 36 Đủ, 44 Thiếu một phần, 0 Không có, 1 n/a (B20 vẽ).** Báo cáo cũ ghi "80/81" là đếm bài có skill, không phải độ phủ.
- Theo dạng bài: SGK có ≈510 dạng-lượt (cộng cột ≈, có trùng giữa bài mới và bài ôn); tôi ước game phủ khoảng 70–75%. Phần hở dồn vào: ôn tập/luyện tập chung (gần như mọi bài mix đều P), số và phép tính phạm vi 10 000–100 000, thời gian.
- Khác với đảo tiếng Anh: không có bài bị nén mất hẳn; hở là **dạng câu** chứ không phải **nội dung**.

**Top 10 lỗ hổng** (ưu tiên trẻ yếu cộng trừ và đổi độ dài):

1. Cộng trừ 4–5 chữ số chỉ có "tính a ± b": thiếu **đặt tính từng hàng có nhớ/vay** ở 10 000/100 000 (B54, B55, B63, B64).
2. **Nhẩm tròn nghìn, tròn trăm, tròn chục nghìn** (B54, B55, B63–B65, B77).
3. **So sánh/lọc kết quả, biểu thức cộng trừ 3 số lớn, chữ số thiếu, tìm thành phần** ở số lớn (B54–B65, B77) — có ở 1 000, chưa có ở 10 000+.
4. **Đường gấp khúc** — bài cộng độ dài có đơn vị, xuất hiện 5 bài (vừa cộng vừa đo lường).
5. **Biểu thức có đơn vị đo** (cộng trừ mm/g/ml hai phép, B35, B43, B79) và đổi **kg↔g, l↔ml**.
6. **Thời gian**: đổi đơn vị, giờ kém, trước/sau N phút (B66–B69) — cũng là cộng trừ có đơn vị.
7. **Liền trước/sau, dãy, tia số** 4–5 chữ số (nền cho cộng trừ số lớn).
8. **Gấp/giảm 1 bước, thêm/gấp, bớt/giảm** (B24, B27, B29).
9. **Chọn dấu, so sánh biểu thức, tính thuận tiện** (B38, B40, B42, B78).
10. **×0, ×1, so sánh phép tính trong bảng** (B4, B8, B10).

Các lỗ khác: thẳng hàng, khối trụ/cầu, gọi tên đỉnh–cạnh, ước lượng khối lượng/dung tích, cm², chữ số thiếu trong nhân chia, tra lưới bảng, kết hợp bán kính–cạnh hình. Ghi chú gắn bài: 8 skill `meas-len-*` gắn B7 nhưng SGK B7 không có bài đổi độ dài; B79 không gồm skill giờ/lịch dù sách có.

## 5. Ước lượng công sức và chia làn

Ước theo nhịp repo (một skill mới ≈ generator + chuỗi vi/en + test + gắn bài): 0,3–0,5 ngày mỗi dạng câu không cần hình mới, 1–1,5 ngày nếu cần scene mới.

| Nhóm | Việc | Ngày |
|---|---|---|
| A. Cộng trừ số lớn | đặt tính từng hàng tới 100 000 (mở rộng `add-sub-column`), nhẩm tròn nghìn/chục nghìn, so sánh/lọc kết quả, chuỗi 3 số, tìm thành phần & chữ số thiếu ở 10 000+ | 4–5 |
| B. Đo lường có đơn vị | đường gấp khúc (scene mới), kg↔g, l↔ml, biểu thức 2 phép có đơn vị, ước lượng khối lượng/dung tích | 3–4 |
| C. Thời gian | đổi đơn vị thời gian, giờ kém, giờ sau/trước N phút | 2–3 |
| D. Số 4–5 chữ số | liền trước/sau, dãy, tia số, so sánh với tổng ở 10 000 | 1–1,5 |
| E. Nhân chia, biểu thức | gấp/giảm 1 bước + thêm/bớt, ×0/×1, so sánh phép tính, chọn dấu, so sánh biểu thức, thuận tiện, chữ số thiếu nhân chia | 3–4 |
| F. Hình học | thẳng hàng, khối trụ/cầu, đỉnh–cạnh, cm² | 2–3 |
| Gắn bài + test độ phủ | sửa `lessons`/`mixOf`, thêm kiểm "dạng" vào test lesson-coverage | 1 |

**Tổng ≈ 16–21 ngày công.** Chia hai làn (không đụng chung thư mục):
- **Làn 1 (ưu tiên của phụ huynh):** A + B + C — `src/arithmetic`, `src/measurement`, `src/time`. ≈ 9–12 ngày.
- **Làn 2:** D + E + F — `src/numbers`, `src/reasoning`, `src/geometry`, tables. ≈ 6–8 ngày; làn này nhận luôn phần gắn bài cuối cùng (file `src/learning/*` dùng chung, chỉ một làn sửa).

## Câu hỏi còn mở

1. Có tính "đặt tính từng hàng" là bắt buộc ở 10 000/100 000 không, hay chỉ cần tính ra kết quả? (Ảnh hưởng 2 ngày của nhóm A.)
2. Đường gấp khúc cần scene vẽ mới — chấp nhận làm scene, hay chỉ ra đề bằng chữ?
3. Các bài vẽ/đo tay (B20, phần vẽ ở B17, B18, đố đong nước) có bỏ hẳn không?
4. Gắn lại 8 skill `meas-len-*` từ B7 sang B30/B79 cho đúng sách, hay giữ B7 vì phụ huynh muốn trẻ gặp đổi độ dài sớm?
5. Số dạng SGK là ước lượng từ OCR tiếng Anh trên bản scan; nếu cần con số chính xác thì phải soát tay các trang nhiều hình.
