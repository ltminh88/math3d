# Thiết kế: hai dấu phép tính và số lớn nhất, bé nhất (lớp 1)

Chỉ là tài liệu thiết kế, chưa viết mã, chờ chủ dự án duyệt. Chương trình lớp 1 có
"tính trong trường hợp có hai dấu phép tính cộng, trừ, từ trái sang phải", và đề thi
cuối kì thật hay hỏi cả hai dạng dưới đây; game hiện chưa có.

Luật chung, như mọi kỹ năng của khối: ≥ 48 câu khác nhau ở bậc 1 và ≥ 48 ở bậc 2, 3
gộp lại; câu ≤ 45 ký tự; gợi ý ≤ 79 ký tự, không bao giờ nói đáp án, kể cả khi nghe
loa; lời giải thích khi sai nói đúng lỗi bé vừa mắc. **Không thêm chặng, không đổi
số thứ tự chặng**: sao của bé lưu theo số chặng. Kỹ năng A ở chặng 11, kỹ năng B ở
chặng 4, đi cùng kỹ năng đang có ở hai chặng đó trong một lượt chơi.

## Kỹ năng A: hai dấu phép tính trong phạm vi 10 (`g1-two-signs`, chặng 11)

Mọi kết quả giữa chừng nằm trong 0–10 (không âm, không quá 10 ở bước đầu). Số 0
chiếm không quá một phần tám số câu (`rare` khi có số 0 hoặc kết quả 0).

- Bậc 1, hai dấu giống nhau: `a + b + c = ?` hoặc `a − b − c = ?`, gõ số.
  Mẫu: `2 + 3 + 4 = ?` → 9 · `9 − 4 − 2 = ?` → 3 · `1 + 5 + 3 = ?` → 9 ·
  `8 − 3 − 3 = ?` → 2 · `4 + 4 + 1 = ?` → 9.
- Bậc 2, hai dấu khác nhau: `a + b − c = ?` hoặc `a − b + c = ?`, gõ số.
  Mẫu: `6 + 3 − 4 = ?` → 5 · `9 − 5 + 2 = ?` → 6 · `3 + 6 − 7 = ?` → 2 ·
  `8 − 6 + 5 = ?` → 7 · `5 + 5 − 3 = ?` → 7.
- Bậc 3, thiếu một số hoặc so sánh: `a + b − ? = d` (gõ số) hoặc
  `a + b − c … d` (chọn `>`, `<`, `=`).
  Mẫu: `7 − 3 + ? = 6` → 2 · `4 + ? − 2 = 5` → 3 · `8 − 4 + 3 … 6` → `>` ·
  `2 + 7 − 5 … 4` → `=` · `9 − 6 + 2 … 8` → `<`.

Khuôn câu: chỉ phép tính, không chữ, như `g1-add-within-10` hôm nay; bản Anh giống
hệt. Hình: không cần; bậc 1 có thể hiện hai nhóm gộp dần khi gợi ý bậc 3 (hình gợi
ý, không hiện sẵn). Loa đọc: "2 cộng 3 cộng 4 bằng mấy?", "8 trừ 4 cộng 3 so với 6,
dấu nào?" — dấu đọc thành chữ, không đọc đáp án.

Ba nấc gợi ý (chỉ hai nấc đầu như luật khối: nhìn đâu, làm thế nào):
1. "Tính hai số đầu tiên trước nhé." / "Work out the first two numbers first."
2. "Tính từ trái sang phải: hai số đầu trước, rồi tính tiếp với số cuối." /
   "Go left to right: the first two numbers, then the last one."
Giải thích khi sai theo đúng lỗi: chỉ tính dấu đầu ("Bạn mới tính hai số đầu;
còn một phép tính nữa."), cộng hết bất kể dấu, tính từ phải sang ("Mình tính từ
trái sang phải nhé."). Nhận diện lỗi bằng cách so đáp án bé gõ với ba kết quả sai
đó; không khớp lỗi nào thì nói câu chung.

## Kỹ năng B: số lớn nhất, bé nhất trong phạm vi 10 (`g1-greatest-least`, chặng 4)

- Bậc 1, ba số khác nhau: "Số nào lớn nhất?" / "Which number is the greatest?"
  (và "bé nhất" / "the least"), chọn một trong ba số.
  Mẫu: 3, 8, 5 → 8 · 7, 2, 9 → 9 · bé nhất trong 6, 1, 4 → 1 ·
  10, 6, 8 → 10 · bé nhất trong 5, 9, 3 → 3.
- Bậc 2, bốn số, có số sát nhau (hai số cách nhau 1): chọn một trong bốn.
  Mẫu: 6, 9, 8, 3 → 9 · bé nhất trong 7, 5, 6, 9 → 5 · 4, 10, 9, 7 → 10 ·
  bé nhất trong 8, 3, 4, 6 → 3 · 5, 6, 2, 4 → 6.
- Bậc 3, chọn phép tính có kết quả lớn nhất hoặc bé nhất, bốn phép tính cộng/trừ
  trong 10, **không có hai kết quả bằng nhau ở vị trí cần chọn** (kết quả lớn nhất
  là duy nhất; các kết quả còn lại được phép bằng nhau).
  Mẫu: lớn nhất trong `3 + 4`, `9 − 2`, `5 + 1`, `8 − 3` → `9 − 2` (7, duy nhất) ·
  bé nhất trong `6 − 4`, `2 + 3`, `9 − 8`, `4 + 4` → `9 − 8` ·
  lớn nhất trong `7 + 2`, `10 − 3`, `6 + 3`… bỏ, vì 9 trùng 9 — ví dụ này cho thấy
  luật duy nhất phải kiểm lúc sinh câu · bé nhất trong `5 − 5`, `3 + 2`, `8 − 6`,
  `1 + 1` → `5 − 5` (số 0, `rare`) · lớn nhất trong `4 + 6`, `9 − 1`, `5 + 4`,
  `10 − 2` → `4 + 6`.

Khuôn câu Việt/Anh như trên; số và phép tính nằm trên nút chọn, to như nút dấu hôm
nay. Hình: không cần. Loa đọc: "Số nào lớn nhất? Ba, tám, năm." và "Phép tính nào
có kết quả bé nhất?" — đọc các lựa chọn, không nhấn giọng vào đáp án.

Ba nấc gợi ý:
1. "Nhìn từng số một, số nào đứng sau cùng khi đếm?" (bé nhất: "đứng trước nhất").
2. "Đếm từ 0 đến 10: số gặp sau cùng là số lớn nhất." Bậc 3: "Tính kết quả từng
   phép tính trước, rồi so sánh các kết quả."
Giải thích khi sai: chọn số ở giữa ("Số này chưa phải lớn nhất, còn một số lớn
hơn."), bậc 3 chọn phép tính có số đầu lớn nhất mà kết quả không lớn nhất ("Số đầu
to chưa chắc kết quả to; mình tính kết quả trước nhé.").

## Trong đề thi thử

B vào bể ô 2 (`more-less`, bậc 1) cùng `g1-more-less`, `g1-signs`; A vào bể ô 6
(`compare-sums`, bậc 2) và ô 10 (`challenge`, bậc 3). Ôn lại: B mở chặng 4, A mở
chặng 11, theo luật lùi chặng khi khoá như mọi kỹ năng.

## Dòng test cũ sẽ đỏ khi chặng 4 và 11 có thêm kỹ năng

Đã rà trên nhánh thi thử lớp 1 ngày 29/12/2026. Phần lớn test lớp 1 lặp theo
`GRADE1_ENTRIES`/`GRADE1_STAGES` nên tự phủ kỹ năng mới, không đỏ nếu làm đúng luật
chung (48 câu, độ dài câu/gợi ý, loa, đáp án duy nhất). Các dòng sẽ đỏ thật:

1. `src/learning/term-test-grade1-slots.test.ts` — bảng `REVIEW_STAGE` chép tay và
   cỡ bể `[2,2,2,2,2,2,2,2,3,6]`: thêm A/B vào bể ô 2, 6, 10 thì hai chỗ này phải
   sửa (thêm hai dòng bảng, cỡ bể thành `[2,3,2,2,2,3,2,2,3,7]`).
2. `plans/261229-0200-practice-test-end-of-term-1/slots-and-sample-tests.md` không
   phải test, nhưng bảng ô và hai đề mẫu lớp 1 phải sinh lại vì bể đổi.
3. Tên chặng 4 ("Dấu >, <, =") và chặng 11 ("Bảng cộng, bảng trừ") trong
   `numbers-to-ten-strings.ts`/`within-ten-strings.ts`: nếu đổi tên cho khớp kỹ năng
   mới thì mọi spec chụp/ghim tên chặng phải soát lại; không đổi tên thì không đỏ,
   nhưng tên chặng 4 không còn nói hết chặng. Cần chủ dự án quyết.
4. Lượt chơi chặng 4 và 11 dài thêm hoặc chia lại số câu giữa hai kỹ năng: spec
   nào ghim số câu một lượt chặng (rút theo `GRADE1_STAGES` thì tự đúng) cần soát
   khi viết mã; hiện không thấy dòng nào ghim cứng số câu của riêng hai chặng này.
5. Số câu mẫu giọng đọc (fragment) của lớp 1 tăng thêm khuôn câu mới: bảng đếm
   fragment nếu có ghim số sẽ đỏ; hiện số đếm nằm trong báo cáo, không ghim ở test.

Ngoài năm mục trên, không thấy dòng test cũ nào ghim cứng danh sách kỹ năng lớp 1
hay số lượng của nó. Danh sách này để xin phép sửa test một lần, trước khi viết mã.
