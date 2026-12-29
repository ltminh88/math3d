# Đọc độc lập bài thi thử cuối học kì 1 (lớp 1 và lớp 3)

Đọc trên mã `f442c8ac` bằng tệp in đề tạm (đã xoá, không commit): 20 đề lớp 3
tiếng Việt, 20 đề lớp 1 tiếng Việt, 5 đề mỗi lớp tiếng Anh — mỗi đề 10 câu,
tổng 500 câu, tự làm từng câu rồi so đáp án in ra. Số đề là số seed 1–20
(tiếng Anh 1–5), số câu là vị trí 1–10 trong đề.

**Không có đáp án sai nào** trong phần kiểm được bằng chữ, cả hai lớp, cả hai
thứ tiếng; không câu nào hai đáp án cùng đúng. Khoảng 29 câu lớp 3 và 60 câu
lớp 1 mỗi bộ 20 đề phụ thuộc hình vẽ nên bản in chữ không kiểm chứng được đáp
án — các ca đó chỉ ghi khi chữ tự mâu thuẫn hoặc thiếu mốc. Bốn dòng lớp 3 bị
cắt ở 330 ký tự khi in (đề 2, 10, 13, 16 câu 10): biểu thức đúng đọc đủ, đáp
án bước cuối tự tính khớp câu chuyện.

## 1. Lớp 3 — 20 đề tiếng Việt

### Phải đoán ý / mẹo đáp án

- Câu đúng/sai không có bước tính lại: đề 17 câu 2 `add-sub-mental-round`,
  đề 13 câu 9 `expr-order` — cả hai đáp án "đúng", đoán được 50%, làm nhiều đề
  bé học mẹo "không hỏi tiếp thì là đúng".
- Mẹo lặp xuyên đề: bán kính đúng là OE ở 3/4 câu `geo-circle-parts`
  (đề 3, 4, 9 câu 5); hình phân số đúng là hình C ở 5/9 câu
  `fraction-pick-picture`.
- Câu 9/10 luôn cho chọn biểu thức trước rồi mới tính: bé chỉ cần nhận diện
  biểu thức chứa đúng các số trong đề, không phải tự lập phép tính — nhẹ hơn
  bài toán hai bước trong đề thật (tự luận, tự viết lời giải).

### Vượt chương trình học kì 1 (bài 1–44)

Không chủ đề nào ngoài chương trình, nhưng có ca vượt về kỹ thuật tính:

- Đề 3 câu 9 `wp-difference-compare`: 77 : 11 — chia cho số hai chữ số, ngoài
  học kì 1. Đề 18 câu 9 `wp-times-compare`: 80 : 20, tương tự.
- Đề 1 và 15 câu 4 `fraction-wp` (trùng nguyên văn): 1/3 của 39 → 39 : 3, phép
  chia hai chữ số đặt ở bậc 1, trước vùng nhân–chia trong 100.
- Đề 19 câu 6 `mul-2d-1d`: 12 × □ = 84 — thừa số 12 ngoài bảng nhân 2–9.
- Biểu thức ba phép tính ở bậc 3 (đề 9, 12, 13, 20 câu 9); chọn nhiều biểu
  thức cùng lúc, tính 4 biểu thức cho một câu (đề 7, 11, 16 câu 9);
  "tính bằng cách thuận tiện" gộp cặp tròn chục (đề 15 câu 9
  `expr-brackets`) — đều nặng hơn dạng tính giá trị biểu thức hai phép tính
  của học kì 1.
- Đố chữ số trong phép tính (đề 4 câu 8 `div-3d-1d` "244 : 4 = ?1", đề 5
  câu 8 `mul-3d-1d` "315 × 3 = 94?") khó hơn tính thẳng.
- Đổi đơn vị ra số ba chữ số: 91 m = 910 dm (đề 1 câu 7), 42 m = 420 dm
  (đề 16 câu 7) `meas-len-convert`, nặng cho câu đo lường bậc 2.

### Trùng / lộ đáp án trong cùng đề

Không cặp nào trùng thật (10 vùng cố định). Chỉ trùng đáp số gây nhiễu:
đề 5 câu 9 hai bước cùng ra 2 ("nhiều hơn" = 2, "gấp mấy lần" = 2 — bé dễ
tưởng chép nhầm, hoặc chép mà vẫn đúng); đề 6 câu 9 và 10 cùng ra 18.
Trùng nguyên văn xuyên đề: đề 1 câu 4 = đề 15 câu 4; đề 18 câu 3 và đề 20
câu 3 cùng mẫu "ném 7 lượt, mỗi lượt 0 điểm".

### Văn gượng, dữ kiện phi thực

- Đề 5, 6, 19 câu 1 `num-place-value-1000`: "Viết số đó. Viết số đó." — lặp
  nguyên câu lệnh hai lần, lỗi chữ rõ nhất trong 200 câu.
- Cả 4 lần xuất hiện của `wp-divide-then-sub` (đề 2, 10, 13, 16 câu 10) đều
  gượng: nhân vật thứ hai chỉ là vật trung gian mượn số ("Số bánh của Long
  bằng số bánh của Hà giảm đi 2 lần. Số bánh Hà góp… bằng số bánh của Long.
  Hỏi Hà còn lại…?"), bé phải lần Hà → Long → Hà.
- Đề 2, 6 câu 5 `geo-shape-count`: "muốn có tất cả 7 hình chữ nhật, trong
  hình đã có một số, cần thêm mấy hình nữa?" — thêm hình vào hình vẽ không
  cộng tuyến tính số hình đếm được; phép trừ đội lốt hình học, hiểu nghĩa đen
  sẽ tắc.
- Đề 1 câu 3 `pattern-skip-count`: mỗi túi 3 quả cam nhưng dãy bắt đầu 12,
  "số thứ 5" là 24 không ứng với túi thứ 5. "Số thứ 5 là số nào?" cũng trừu
  tượng với lớp 3.
- Đề 3, 7 câu 4 `fraction-of-set-number` nói thừa hai lần cùng một điều
  ("chia đều cho 2 bạn. Mỗi bạn được 1/2 số đó.").
- Đề 16 câu 6, đề 19 câu 6 gọi ô trống là "chữ số còn thiếu" trong khi ô
  trống là một số; đề 2 câu 7 `meas-len-choose-unit` câu cụt thiếu chỗ đơn
  vị, và tất 25 cm là tất người lớn.
- Số lượng phi thực: cho thêm 28 cục tẩy (đề 13 câu 2), có 33 cây bút chì
  (đề 2 câu 2), mỗi hộp 46 quyển vở (đề 9 câu 6), 79 cục tẩy (đề 3 câu 6),
  "giảm 532 phút đi 7 lần" không câu chuyện (đề 8 câu 8), tấm vải dài 20 cm
  (đề 20 câu 7), cả vườn 80 quả táo (đề 18 câu 9).
- Câu chuyện đọc lại đáp án: xếp 5 bánh vào 1 hộp hỏi trong hộp mấy bánh
  (đề 4 câu 3 `mul-div-zero-one`); 7/20 câu vùng bảng nhân là nhân/chia với
  0 và 1 — bé không cần tính gì.

### Bậc không khớp độ khó

Bậc gắn theo vùng cố định (câu 1–5 bậc 1, 6–8 bậc 2, 9–10 bậc 3), không theo
độ khó thật của câu, nên đảo bậc thường xuyên:

- Bậc 3 quá nhẹ: đề 5 câu 9 (4 quả so với 2 quả); `wp-more-less-then-total`
  số nhỏ (đề 11, 18, 9, 19 câu 10) trong khi câu 9 cùng đề 11 là câu bốn
  biểu thức nặng nhất bộ đề; so sánh gấp/hơn số tròn (đề 1, 4, 10, 17, 18
  câu 9); "(10 + 10) : 5" (đề 2 câu 9).
- Bậc 1 làm bé tắc: đếm hình chồng nhau (đề 1, 2, 6 câu 5), ba điểm thẳng
  hàng (đề 13, 16 câu 5 `geo-collinear`), toán ngược `unknown-add-sub-wp`
  (6/20 đề câu 2), cộng/trừ ba chữ số (đề 6, 10, 12, 15 câu 2), hai phép
  nhân rồi so sánh (đề 14 câu 3 `table-facts-compare`), dãy số bước 3 từ số
  lớn (đề 2 câu 3).

### Độ phủ

Phân số chỉ hai dạng: chọn hình 9/20, một phần của một số 9/20, chỉ 1/2–1/3–
1/4. Hình học 17/20 câu phụ thuộc hình, 4/20 là bán kính. Đo lường thiên độ
dài: nhiệt độ 1 câu, gam 2 câu trong 20 đề.

## 2. Lớp 1 — 20 đề tiếng Việt

Không đáp án sai, không số nào vượt 10, không kết quả vượt 10, không độ
dài/thời gian. Câu chữ ngắn vừa sức đọc (trung vị 5 từ/câu, dài nhất 17 từ);
gánh nặng đọc nằm ở phương án dài ("Khối hộp chữ nhật") và từ "gồm/gộp/phép
tính".

### Phải đoán ý / nguy cơ khớp chữ

- 10 câu nguy cơ tự lộ đáp án nếu nút bấm chỉ là chữ: đề 2, 6, 10, 20 câu 7
  `g1-flat-shapes` ("Hình nào là hình tam giác? (Hình vuông | *Hình tam giác
  | Hình chữ nhật)") và đề 1, 2, 4, 10, 14, 20 câu 8 `g1-box-and-cube`
  ("Khối nào là khối lập phương? (… | *Khối lập phương)") — bé khớp từ là
  xong, không cần biết hình. Cần xác nhận nút bấm trong game là hình vẽ kèm
  nhãn (kiểm ở lượt chơi thử).
- Đề 13 câu 8 `g1-box-and-cube`: "viên đường" là vật ít gặp, không thẻ hình,
  bé đoán mò. Đề 18 câu 7 `g1-count-shapes` đếm hình chữ nhật: nếu tranh có
  hình vuông, bé giỏi đếm cả vuông sẽ ra số khác (quy ước lớp 1 tách riêng).
- Đề 6, 16 câu 2 `g1-more-less`: hỏi "Hàng nào nhiều hơn?" đáp án "Bằng
  nhau" — bẫy ở bậc 1. Trái/phải (đề 7, 12, 19 câu 8) không chốt theo người
  xem hay theo vật; "Ở giữa có gì?" (đề 6, 16 câu 8) hoàn toàn dựa hình.
- Mẹo xuyên đề: trái/phải luôn "Bên phải" 3/3; trên/dưới luôn "Ở trên" 2/2;
  "hàng nào nhiều hơn" là hàng dưới 7/10; dấu "=" là đáp án 5/10 câu
  `g1-signs`; đếm khung trống đáp án 0 luôn ở phương án cuối 3/3.

### Sát biên chương trình

- Tên khối cầu/trụ/nón chỉ ở phương án nhiễu (6 câu câu 8): từ chưa học nếu
  học kì 1 chỉ dạy khối hộp chữ nhật + khối lập phương.
- Tìm số chưa biết (`8 + ? = 10`, `6 − ? = 1`, 7 câu đều câu 10 bậc 3):
  nhiều chương trình để học kì 2; ở bậc thử thách thì hợp.
- Số 0 dày ở bậc 1: đếm khung trống ra 0 (đề 5, 17, 19 câu 1 — câu bẫy ngay
  câu 1, bé có thể tưởng hình lỗi), `6 − 0`, thẻ 0 xếp số.
- Kỹ năng đếm đến 5 nhưng phương án có 6 (đề 9, 12, 15 câu 1
  `g1-count-to-5`).

### Trùng / lộ đáp án trong cùng đề

- Đề 2: câu 4 "8 + 1" và câu 9 "Gộp 8 con mèo và 1 con mèo" — cùng phép
  tính. Đề 19: câu 5 "8 − 7" và câu 9 chuyện rổ dâu 8 lấy 7 — cùng phép
  tính. Đề 16: câu 3 "6 gồm 4 và mấy?" kề câu 4 "Gộp 4 và 2" — đề câu này
  cho sẵn đáp án câu kia. Đề 6: câu 4 "6 + 2 = 8", câu 6 nối có cặp "2 + 6"
  — một phần ba câu nối cho không. Đề 4 câu 10 hai bước "9 gồm 2 và mấy? →
  9 gồm 7 và mấy?" — đáp án bước hai nằm ngay trong đề bước một.

### Thiếu lời dẫn

24 câu không lời dẫn: toàn bộ `g1-signs` ("1 … 1") và `g1-compare-sums`
("7 … 10 − 3"). Quen format trong game thì ổn; làm đề độc lập lần đầu dễ tắc.

### Bậc không khớp độ khó

Bậc theo vị trí mọi đề. Bậc 3 dễ hơn bậc 1: "Số nào đứng ngay trước 2?"
(đề 15 câu 10), "ngay sau 1" (đề 20 câu 10), trong khi bậc 1 có đếm 9–10
vật, khung trống ra 0, `10 − 9`. Bậc 2 đôi khi nặng nhất đề: nối 3 cặp = 6
phép tính con chỉ tính 1 điểm (9 đề câu 6), so sánh hai vế đều phép tính,
đếm 6 hình vuông lẫn hình khác.

### Độ phủ

9/20 đề không có câu khối, 11/20 đề không có câu vị trí (câu 8 luân phiên
`g1-box-and-cube`/`g1-where-is-it`), hình phẳng có mặt mọi đề. Câu 10 thử
thách chỉ tái dùng kỹ năng cũ.

## 3. Bản tiếng Anh — 5 đề mỗi lớp

Đáp án toán sạch 100/100 phần kiểm được. Tiếng Anh nhất quán Anh-Anh (Mum,
sweets, centre, coloured, millilitres, cuboid) cả hai lớp — lựa chọn locale,
không phải lỗi. Ba việc phải sửa, theo thứ tự:

1. **Lớp 3 đề 4 câu 1 `num-read-write-1000` chưa dịch**: hỏi "How is 598
   written in words?" nhưng cả bốn lựa chọn là tiếng Việt. Câu này trong bản
   Anh không kiểm tra được gì; trẻ không đọc tiếng Việt phải đoán.
2. **Dấu `:` cho phép chia khắp lớp 3** (đề 1 câu 6, 10; đề 2 câu 9, 10;
   đề 3 câu 3, 10; đề 4 câu 8, 10, kể cả phương án nhiễu): trong toán tiếng
   Anh `:` là tỉ lệ, phép chia là `÷`.
3. **"Sum" dùng cho phép trừ lớp 1** (đề 1 câu 6, đề 2 câu 10, đề 3 câu 6,
   9, đề 4 câu 6 `g1-match-sums`/`g1-take-some-away`): "sum" chỉ là kết quả
   phép cộng; dùng "calculation"/"number sentence", "Match" thay "Join".

Khuôn dịch máy lặp theo kỹ năng, sửa một lần là hết hàng loạt: "What is
number 5?" (`pattern-skip-count`, 3/3 câu); "Long has Hà's number of cakes
divided by 2" (`wp-divide-then-sub`/`wp-divide-then-add`); "How many
millilitres apart" (`meas-ml-calc`); "Change: 1 l = …" (`meas-ml-calc`, và
"1 l" dễ lẫn số 1); "notebook labels" (`fraction-of-set-number`); hỏi trùng
hai lần do khuôn bước ("Find the missing number: ? + 11 = 20 What is the
missing number?", "Write it. Write that number."); "in all", "such boxes",
"equal boxes" lặp mọi đề; câu cụt "The length of the sock is about 25."
(`meas-len-choose-unit`); mảnh câu "one quarter" đứng riêng
(`fraction-pick-picture`). Lớp 1: "3 is 2 and how many?" (`g1-how-many-and`)
không tự nhiên; câu điện tín "3 balls, and you took 2."; "Split them two
ways" sai nghĩa; câu so sánh không lệnh; viết hoa phương án không nhất quán.
Dữ kiện: jug 40/60 ml phi thực (đề 3 câu 7), tất 25 cm, phương án nhiễu chứa
phép trừ ra số âm (đề 5 câu 10), hai bước cùng đáp số 2 (đề 5 câu 9), câu
nhân/chia 1 hiển nhiên (đề 4 câu 3). Tên riêng giữ dấu tiếng Việt và "Class
3A" là lựa chọn bối cảnh, cần nhất quán. `dm` đúng ký hiệu nhưng xa lạ với
chương trình tiếng Anh. Lớp 1 đề 5 câu 1 đếm khung ra 0 — cùng ca khung trống
ở bản Việt, cần soi hình thật.

## 4. So với đề thật cuối học kì 1

Đọc trọn 8 đề công khai: 4 đề lớp 3, 4 đề lớp 1 (đề trường chính thức và đề
tham khảo ghi theo Kết nối tri thức; PDF đề trường thường không ghi tên bộ
sách trên mặt đề, nội dung khớp phạm vi học kì 1 của bộ này). Chỉ ghi tên
dạng và đếm, không chép câu/số/hình của đề người khác. Nguồn:

Lớp 3: https://lib.vn/upload/library/778471/preview/de-thi-hoc-ki-1-mon-toan-lop-3-nam-2023-2024-co-dap-an-truong-tieu-hoc-ttnc-bo-dong-co-778471.pdf ·
https://cdn.tailieu.vn/files/samples/2024/20240228/gaupanda015/de_thi_hoc_ki_1_mon_toan_lop_3_nam_2023_2024_co_dap_an_truong_tieu_hoc_minh_chau_ba_vi_411.pdf ·
https://tailieu.duytan.edu.vn/tailieu/2024/20240222/gaupanda013/de_thi_hoc_ki_1_mon_toan_lop_3_nam_2023_2024_truong_tieu_hoc_nguyen_thanh_dang_de_tham_khao__1854.pdf ·
https://Loigiaihay.com/20-de-thi-hoc-ki-1-toan-3-ket-noi-tri-thuc-co-dap-an-va-loi-giai-chi-tiet-a131899.html

Lớp 1: https://lib.vn/upload/library/1118809/preview/de-thi-hoc-ki-1-mon-toan-lop-1-nam-2023-2024-co-dap-an-truong-tieu-hoc-tien-phong-ba-vi-1118809.pdf ·
https://thuvienso.com.vn/upload/library/695273/preview/de-thi-hoc-ki-1-mon-toan-lop-1-nam-2023-2024-truong-tieu-hoc-co-do-695273.pdf ·
https://tailieu.duytan.edu.vn/tailieu/2025/20250429/gaupanda090/de_thi_hoc_ki_1_mon_toan_lop_1_nam_2024_2025_co_dap_an_truong_th_xa_thanh_an_dien_bien_4644.pdf ·
https://vietjack.com/de-kiem-tra-lop-1/de-thi-hoc-ki-1-mon-toan-lop-1.jsp

Đề thật lớp 3: 10–12 câu chính, đề trường 8 trắc nghiệm + 4 tự luận, 40 phút.
Đề thật lớp 1: 10–13 câu, 35–40 phút, tỉ lệ trắc nghiệm/tự luận thay đổi
nhiều theo trường. Đề của ta 10 câu đều đặn nằm trong khung đó; khác biệt lớn
nhất là đề thật có phần tự luận (đặt tính, viết lời giải) còn ta toàn chọn/gõ
đáp án — đúng giới hạn hộp luyện tập, nhưng điểm số không nói được bé có biết
trình bày hay không.

### Lớp 3

| Dạng câu | Có trong mấy đề thật | Ô của ta | Thiếu? |
|---|---|---|---|
| Đặt tính rồi tính (thường 4 phép tính) | 4/4 | nhân–chia 100/1000, cộng–trừ 1000 hỏi kết quả | Thiếu dạng đặt tính; kỹ năng sẵn `add-sub-column` lấp được phần cộng–trừ |
| Tính giá trị biểu thức | 4/4 | expressions | Có, nhưng ta nặng hơn (ba phép tính, chọn nhiều biểu thức) |
| Bài toán hai bước | 4/4 | two-step | Có, nhưng ta cho chọn biểu thức trước nên nhẹ hơn tự luận |
| Một phần mấy của số/hình | 4/4 | unit-fractions | Có; thiếu dạng phần tô màu của hình (`fraction-shaded` sẵn) |
| Đơn vị đo: đổi, đọc cân/tranh, so sánh | 4/4 | measurement | Có đổi/so sánh; đọc gam/ml từ cân/tranh mỏng (`meas-gram`, `meas-ml` sẵn) |
| Hình phẳng/khối, góc vuông, đường gấp khúc | 4/4 | geometry | Có; thiếu trung điểm (`geo-midpoint`, `geo-midpoint-length` sẵn), đỉnh/cạnh/mặt khối (`geo-solid-parts` sẵn) |
| Gấp/giảm một số lần, gấp mấy lần | 4/4 | expressions, mul-div-100/1000 | Có |
| Đọc số, số liền trước/sau đến 1000 | 3/4 | numbers-1000 | Có |
| Điền số / điền dấu phép tính | 3/4 | tables, add-sub-1000 (tìm số thiếu) | Thiếu điền dấu phép tính (`expr-choose-sign` sẵn) |
| Số dư phép chia, vận dụng chia có dư | 2/4 | mul-div-100 | Có |
| Chu vi hình chữ nhật/hình vuông | 2/4 | — | Thiếu; chu vi thuộc học kì 2 theo tiến độ sách (bài 50) nhưng 2/4 đề thật vẫn hỏi — cần quyết theo tiến độ lớp của bé, kỹ năng sẵn `meas-perimeter-rect`/`meas-perimeter-square` |
| So sánh biểu thức kèm đơn vị đo | 1/4 | — | Thiếu, dạng phụ |
| Nhiệt độ tình huống thực tế | 1/4 | measurement (`meas-temperature-compare`) | Có nhưng hiếm gặp trong đề của ta (1/20) |
| Tìm x độc lập; đếm hình tam giác | 0/4 | add-sub-1000/tables (tìm số thiếu); geometry (đếm hình) | Ta có, đề thật mẫu này không hỏi — không phải thiếu, là ta thừa so với mẫu |

### Lớp 1

| Dạng câu | Có trong mấy đề thật | Ô của ta | Thiếu? |
|---|---|---|---|
| Cộng/trừ trực tiếp trong 10 | 4/4 | add-10, take-10 | Có |
| Biểu thức hai dấu phép tính | 4/4 | — | **Thiếu dạng lõi**; không thấy kỹ năng lớp 1 sẵn cho biểu thức hai dấu trong phạm vi 10 |
| So sánh số/biểu thức, điền dấu | 4/4 | more-less, compare-sums | Có, nhưng thiếu lời dẫn |
| Số lớn nhất/bé nhất, sắp xếp số | 4/4 | parts-and-sequence (dãy số) | Thiếu sắp xếp/lớn nhất–bé nhất; kỹ năng sẵn gần nhất `g1-number-sequence`, chưa đúng dạng |
| Điền số còn thiếu trong phép tính | 4/4 | challenge (tìm số chưa biết) | Có, nhưng chỉ ở bậc 3 |
| Hình học: đếm/nhận biết hình, khối | 4/4 | flat-shapes, solids-and-places | Có; khối/vị trí luân phiên nên mỗi đề thiếu một nửa |
| Viết phép tính theo tranh | 3/4 | picture-stories | Có dạng chọn phép tính theo hình |
| Đọc/viết số | 1/4 | counting | Có đếm, đọc/viết số mỏng (`g1-read-write-numbers` sẵn) |
| Bài toán lời văn tìm số ban đầu | 1/4 | picture-stories | Một phần |
| Viết các phép cộng có kết quả cho trước | 1/4 | parts-and-sequence (`g1-how-many-and`) | Gần dạng tách số |
| Quy luật hình | 1/4 | — | Thiếu, dạng phụ |

## 5. Kết luận (xếp theo mức quan trọng)

1. **Phải sửa trước khi đưa bé làm:** bản tiếng Anh lớp 3 câu đọc số còn
   nguyên tiếng Việt (đề 4 câu 1 mẫu, `num-read-write-1000`) và dấu `:` phép
   chia khắp lớp 3; "sum" cho phép trừ lớp 1. Tiếng Việt: lặp "Viết số đó.
   Viết số đó." (`num-place-value-1000`), mẫu `wp-divide-then-sub` gượng cả
   4 lần, 77 : 11 vượt chương trình (đề 3 câu 9), 39 : 3 ở bậc 1. Lớp 1: gỡ
   5 ca trùng/lộ đáp án trong cùng đề (đề 2, 4, 6, 16, 19) và xác nhận nút
   hình/khối là hình vẽ chứ không phải chữ khớp từ (10 câu).
2. **Bậc không phản ánh độ khó thật ở cả hai lớp** vì bậc cố định theo vùng:
   câu bậc 3 so sánh gấp/hơn và "nhiều hơn rồi tính tổng" thường dễ nhất đề,
   bậc 1 chứa đếm hình chồng, toán ngược, đếm khung trống. Nếu điểm thi thử
   dùng để kết luận vùng yếu, kết luận theo vùng vẫn đúng, nhưng đừng đọc bậc
   là độ khó.
3. **Dạng đề thật hay hỏi mà ta thiếu:** lớp 1 biểu thức hai dấu phép tính
   (4/4 đề thật, chưa có kỹ năng sẵn) và sắp xếp số/số lớn nhất–bé nhất
   (4/4); lớp 3 đặt tính rồi tính (4/4, `add-sub-column` lấp một phần),
   trung điểm (`geo-midpoint`), đỉnh/cạnh/mặt khối (`geo-solid-parts`), phần
   tô màu (`fraction-shaded`), điền dấu phép tính (`expr-choose-sign`), đọc
   gam/ml từ cân (`meas-gram`, `meas-ml`). Chu vi có trong 2/4 đề thật lớp 3
   dù sách xếp học kì 2 — quyết theo tiến độ lớp của bé trước khi thêm
   `meas-perimeter-rect`.
4. **Mẹo đáp án xuyên đề** (bán kính OE, hình phân số C, hàng dưới nhiều hơn,
   trái/phải luôn phải, đúng/sai không hỏi tiếp là đúng) làm điểm tăng giả
   khi bé làm nhiều đề liên tiếp; xáo vị trí đáp án đúng theo seed là hết.
5. Phần còn lại lành: không đáp án sai, không vượt phạm vi số, câu chữ lớp 1
   vừa sức đọc, cấu trúc 10 câu khớp khung đề thật. Bảng ô giữ nguyên theo
   kế hoạch đã duyệt; các mục trên là đề xuất sửa kỹ năng/khuôn câu và bổ sung
   bể kỹ năng, không đổi ô.
