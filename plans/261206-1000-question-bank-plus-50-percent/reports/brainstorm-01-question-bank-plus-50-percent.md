# Thêm 50% câu hỏi cho mọi dạng bài: đếm hiện trạng và các cách làm

Ngày 2026-12-06. Chỉ khảo sát, không sửa mã. Số liệu đo trên nhánh `main` (`aca28b02`) bằng cách chạy chính các bộ sinh câu của game, không mở thư mục sách, không mở PDF, không đọc `.env`.

## 1. Kết luận ngắn

- Game có ba kiểu "kho câu" khác hẳn nhau, nên "+50%" không thể hiểu cùng một nghĩa cho cả ba:
  - **Toán**: 161 dạng, tất cả do máy sinh. 78 dạng gần như không bao giờ cạn câu. Thêm số cho các dạng này không đem lại gì.
  - **LOOK**: từ và câu viết tay theo từng bài của sách. Chỗ mỏng nhất là kho câu mẫu, mỗi bài chỉ có 6 câu.
  - **Vở bài tập LOOK**: nội dung đã viết cho 21 chặng nhưng mới mở 3 chặng.
- Chỗ bé gặp lại câu cũ nhiều nhất hiện nay là tiếng Anh, và một phần nguyên nhân là **cách rút câu**, không phải thiếu câu: tiếng Anh chưa có luật "không lặp trong một lượt" như toán. Ở chặng "U1 Câu hỏi" của LOOK, 8 vòng rút từ 12 câu; tính theo xác suất thì khoảng 9 trên 10 lượt chơi có ít nhất một câu trùng (ước tính, chưa đo bằng máy đo).
- Đề xuất: sửa cách rút câu tiếng Anh trước (2–3 ngày, không cần viết thêm câu nào), rồi thêm câu đúng những chỗ mỏng. Kho câu mẫu LOOK và kho của vở bài tập thì thêm đúng 50% như anh muốn. Toán thì thêm kiểu lời cho 36 dạng đang chỉ có một cách hỏi và mở rộng khoảng 8 dạng hẹp. Tổng khoảng 12–14 ngày, chia 10 PR.

## 2. Bảng đếm hiện trạng

### 2.1 Tổng theo khu vực

| Khu vực | Ai chơi | Số chặng / bài | Số dạng | Kho gốc (thứ phải viết tay) | Kiểu |
|---|---|---|---|---|---|
| Toán lớp 3 | người chơi lớp 3 | 81 bài SGK, 10 khu trong thế giới 3D | 161 dạng + 116 phép tính bảng nhân chia | 333 khung lời, 20 tên bạn nhỏ, 16 đồ vật dùng chung | Máy sinh từ khuôn |
| LOOK | người chơi lớp 3 | 52 chặng, 404 vòng cho một lượt đi hết | 46 kỹ năng, 9 dạng | 264 từ, 150 câu mẫu, 12 bài đọc (24 câu hỏi), 56 mục ngữ âm | Kho viết tay, máy xáo |
| Vở bài tập LOOK (`look-wb`) | người chơi lớp 3 | 21 chặng đã viết, **mới mở 3** (Starter, U1, U2) | 6 kỹ năng riêng + mượn của LOOK, 10 dạng | 62 câu nối, 41 câu ghép, 10 truyện tranh (33 bước), 49 từ đánh vần, 44 đồ vật đúng/sai, 94 từ tìm chữ | Kho viết tay, máy xáo |
| CEC (đảo chữ cái) | **người chơi lớp 1**; người chơi lớp 3 chơi được nhưng thưởng một nửa | 49 chặng, 474 vòng | 52 kỹ năng, 8 dạng | 235 từ theo chữ cái, 194 từ theo chủ đề, 42 câu mẫu, 102 câu theo chữ, 12 câu ôn | Kho viết tay, máy xáo |

người chơi lớp 1 chỉ thấy CEC (`src/learning/content-access.ts`: lớp 1 không có toán, không có LOOK). Ba khu vực anh nêu đều là của người chơi lớp 3. CEC không nằm trong yêu cầu, tôi liệt kê riêng và hỏi lại ở cuối.

### 2.2 Toán: 161 dạng theo nhóm

Đo bằng 3 000 lần rút cho mỗi dạng ở mỗi bậc khó. "Rộng" là cả ba bậc đều ra trên 1 000 câu khác nhau. "Hẹp" là có ít nhất một bậc dưới 60 câu. "Rất hẹp" là có bậc dưới 24 câu; 24 là số câu gần nhất mà máy nhớ cho mỗi dạng, nên kho dưới 24 thì chắc chắn bé gặp lại.

| Nhóm | Thư mục | Số dạng | Rộng | Hẹp | Rất hẹp | Khung lời | Dạng chỉ có 1 cách hỏi |
|---|---|---|---|---|---|---|---|
| Toán có lời văn | `src/reasoning/` | 9 | 7 | 0 | 0 | 48 | 0 |
| Chia có dư | `src/reasoning/` | 2 | 1 | 0 | 0 | 4 | 0 |
| Tìm số chưa biết | `src/reasoning/` | 4 | 3 | 0 | 0 | 10 | 0 |
| Dãy số | `src/reasoning/` | 3 | 0 | 0 | 0 | 3 | 3 |
| Biểu thức | `src/reasoning/` | 4 | 3 | 0 | 0 | 5 | 0 |
| Đúng sai, chọn nhiều đáp án | `src/reasoning/` | 2 | 1 | 0 | 0 | 2 | 2 |
| Hình học | `src/geometry/` | 12 | 5 | 4 | 3 | 16 | 0 |
| Đo lường | `src/measurement/` | 24 | 5 | 6 | 2 | 51 | 6 |
| Số và làm tròn, số La Mã | `src/numbers/` | 22 | 14 | 3 | 2 | 37 | 5 |
| Cộng trừ nhân chia | `src/arithmetic/` | 48 | 30 | 8 | 2 | 90 | 8 |
| Phân số | `src/fractions/` | 6 | 1 | 3 | 2 | 11 | 1 |
| Thời gian | `src/time/` | 12 | 2 | 7 | 2 | 31 | 6 |
| Tiền | `src/money/` | 6 | 1 | 3 | 3 | 6 | 3 |
| Bảng số liệu, khả năng | `src/data/` | 7 | 5 | 1 | 0 | 19 | 2 |
| **Tổng** | | **161** | **78** | **35** | **16** | **333** | **36** |

Ngoài ra có 116 phép tính bảng nhân chia (44 phép nhân, 72 phép chia), mỗi phép hiện ra dưới 4–6 dạng hỏi (`src/quiz/table-question-forms.ts`).

16 dạng rất hẹp: `geo-midpoint`, `geo-radius-diameter`, `geo-midpoint-length`, `meas-perimeter-square`, `meas-area-square`, `roman-to-number`, `number-to-roman`, `roman-clock-hour`, `mul-thousands-mental`, `div-thousands-mental`, `fraction-read`, `fraction-shaded`, `time-unit-convert`, `money-recognize`, `money-total-notes`, `money-exchange`. Khoảng một nửa trong số này hẹp vì chương trình chỉ có chừng đó: tiền Việt Nam chỉ có vài tờ, số La Mã lớp 3 chỉ đến XX, phân số chỉ có 1/2 đến 1/9. Thêm câu cho các dạng đó là thêm câu lạ, ngoài sách.

Bảng đầy đủ từng dạng ở Phụ lục A1.

### 2.3 LOOK

| Kho | Nằm ở | Hiện có | Ghi chú |
|---|---|---|---|
| Từ vựng | `src/english/content/look/look-word-bank-*.ts` | 264 từ, chia 15 nhóm (mỗi bài 14–25 từ) | Từ đi theo sách, mỗi từ có hình và clip |
| Câu mẫu trả lời | `look-patterns.ts` | 72 câu (12 bài × 6) | Bài kiểm thử ghim đúng 6 câu mỗi bài |
| Câu mẫu dạng hỏi | `look-patterns-questions.ts` | 78 câu (12 bài × 6, cộng 6 câu Starter) | Như trên |
| Bài đọc | `look-reading-texts.ts` | 12 bài, 34 dòng, 24 câu hỏi; máy sinh ra 55 câu hỏi khác nhau | Ghim đúng 2 câu hỏi mỗi bài |
| Ngữ âm | `look-phonics.ts` | 26 âm đầu, 30 mục nguyên âm ngắn | |
| Nghe chọn câu | sinh từ khuôn và từ | 135 câu khác nhau | |
| Cùng âm đầu | sinh từ kho từ | 37 | |
| Tô chữ | `trace-glyphs-*.ts` | 26 chữ | Không thêm được |

Chỗ mỏng: 13 chặng "Câu hỏi" (Starter và U1–U12). Mỗi chặng 8 vòng, chỉ có một kỹ năng với 6 câu, hai dạng (xếp từ, điền chỗ trống), tức 12 câu khác nhau cho 8 vòng.

### 2.4 Vở bài tập LOOK

| Kho | Nằm ở (`src/english/content/look-wb/`) | Hiện có | Số câu khác nhau máy sinh ra |
|---|---|---|---|
| Câu nối với hình | `look-wb-match-sentences.ts` | 62 câu | Chặng U1: 96 bảng từ 6 câu |
| Câu ghép về mình | `look-wb-builder-sentences.ts` | 41 câu (39 đang dùng) | 78; chặng U1 chỉ 12 |
| Truyện tranh đánh số | `look-wb-picture-stories.ts` | 10 truyện, 33 bước | 20; chặng đầu tiên có truyện chỉ có 1 truyện |
| Từ đánh vần | `look-wb-spell-words.ts` | 49 từ (14 từ ba chữ) | 49 |
| Đồ vật cho đúng/sai | `look-wb-true-false-objects.ts` | 44 | Hơn 1 000 thẻ ở chặng cuối, 183 ở chặng U1 |
| Từ tìm chữ | `look-wb-word-search-words.ts` | 94 từ cho 6 chặng ôn | Lưới nào cũng mới |
| Điền theo hình | lấy câu mẫu LOOK của 4 bài | 18 câu | 18 |
| Bài đọc | mượn của LOOK | | 17 |

Kịch bản mỗi chặng cố định (8 hoặc 10 vòng, theo nhịp tiết học của vở). Chỉ 3 chặng đang mở (`LOOK_WB_READY_STAGES` trong `look-wb-stage-table.ts`), tức bé chỉ thấy 24 trên 180 vòng đã viết.

### 2.5 "+50%" tính ra số

| Khu vực | Nếu cộng đều 50% | Nhận xét |
|---|---|---|
| Toán | 333 → 500 khung lời (+167); hoặc nới khoảng số | Nới khoảng số vô ích với 78 dạng đã rộng, và bị luật nội dung chặn (đa số dạng chỉ dùng số đến 100). Thứ đáng thêm là kiểu lời |
| LOOK, câu mẫu | 150 → 225 câu (+75) | Đáng làm, đây là chỗ lặp rõ nhất |
| LOOK, bài đọc | 12 → 18 bài (+6 bài, +12 câu hỏi) | Đáng làm; nên lên 24 để mỗi bài sách có 2 bài đọc |
| LOOK, từ vựng | 264 → 396 từ (+132) | **Không nên.** Từ đi theo sách; thêm 132 từ là dạy từ sách không dạy, mỗi từ cần hình và clip |
| Vở bài tập | câu nối 62 → 93, câu ghép 41 → 62, truyện 10 → 15, đồ vật 44 → 66, từ tìm chữ 94 → 141, từ đánh vần 49 → 74 | Câu và truyện thì được. Từ đánh vần và từ tìm chữ bị giới hạn bởi từ bé đã học |
| Clip âm thanh mới | khoảng 160 clip | Mỗi câu tiếng Anh mới phải có clip, xem mục 4 |

## 3. Game chọn câu thế nào

**Toán.**
- Mỗi dạng có "trí nhớ" 24 câu gần nhất, lưu trên máy (`src/learning/recent-items.ts`). Khi rút câu, máy thử lại tối đa 8 lần để tránh câu trong trí nhớ đó (`src/practice/fresh-item-draw.ts`). Kho dưới 24 câu thì luật này hết tác dụng.
- Ôn theo bài: 6 câu mỗi lượt, ưu tiên phần bé yếu nhất. Luyện tập hôm nay: 10 câu (6 đến hạn, 3 yếu nhất, 1 đã thuộc), không lặp trong ngày.
- Có sẵn máy đo độ lặp (`tools/practice/repeat-report.test.ts`). Lần đo gần nhất (`plans/261127-1620-question-variety-anti-repeat/reports/repeat-after.md`): không còn câu trùng trong một lượt; chơi lại 10 lần một bài thì chỉ còn 3 bài gặp lại câu cũ trên 2%, là B16 (trung điểm) 30%, B52 (diện tích) 20%, B68 (tiền) 5%. Cả ba đều thuộc nhóm "rất hẹp" ở bảng trên.

**Tiếng Anh (LOOK, CEC).**
- Mỗi vòng chọn kỹ năng yếu nhất trước, rồi rút ngẫu nhiên một câu từ kho của kỹ năng đó (`src/english/engine/item-planner.ts`, `src/ui/english/english-run-round.ts`).
- Luật duy nhất chống lặp: hai vòng liền nhau không cùng kỹ năng và cùng dạng. **Không có trí nhớ câu đã hỏi**, kể cả trong cùng một lượt. Đây là khác biệt lớn nhất so với toán.
- Từ chặng 9 có 2 vòng ôn lại bài cũ trong mỗi lượt 8 vòng.

**Vở bài tập.** Chơi theo kịch bản cố định, cũng rút ngẫu nhiên trong kho, cũng không có trí nhớ.

**Gói mật khẩu.** Câu trong gói được lấy theo thứ tự: câu đầu tiên khớp với ô kịch bản luôn được chọn. Nếu gói có nhiều câu hơn số ô thì phần dư **không bao giờ hiện ra**. Thêm câu vào gói mà không sửa luật này thì bé không thấy câu mới.

## 4. Những thứ làm việc thêm câu tốn công

1. **Âm thanh tiếng Anh.** Clip tạo sẵn trên máy bằng Kokoro (`tools/english-audio/generate-clips.mjs`), lưu trong `public/english-audio/` (khoảng 1 250 tệp, 9 MB). Bài kiểm thử `speakable-texts-coverage.test.ts` báo lỗi nếu một câu được đọc mà chưa có clip. Mỗi câu mới cần chạy lại bộ sinh clip trên máy có cài Kokoro và ffmpeg, rồi commit tệp mp3 và bảng tra.
2. **Hình.** Mỗi từ tiếng Anh mới cần hình: emoji nếu có, không thì tự vẽ SVG.
3. **Bản quyền sách.** Repo công khai, chỉ chứa câu tự viết. `npm run pack:emit` chặn deploy nếu một câu tự viết trùng hoặc chứa 3 từ liền nhau của câu trong gói. Câu mới phải tự nghĩ, không chép từ sách.
4. **Số ghim trong bài kiểm thử.** Câu mẫu LOOK ghim đúng 6 câu mỗi bài, bài đọc ghim đúng 2 câu hỏi, câu theo chữ của CEC ghim 4. Toán có bảng "dấu vân tay" cho từng dạng (`src/practice/catalog-seed-pins.ts`): thêm một kiểu lời là đổi dấu của dạng đó, phải cập nhật trong cùng commit. Máy đo độ lặp cũng có ngưỡng ghim.
5. **Luật nội dung toán** (`docs/code-standards.md`): đa số dạng chỉ dùng số đến 100; đổi đơn vị chỉ trong phạm vi cho phép; không lấy câu, số, hình của SGK. Cộng thêm luật đã chốt: bài toán có lời phải hợp lý ngoài đời và tiếng Việt tự nhiên, sai là chặn PR.
6. **Mỗi tệp dưới 200 dòng.** `look-patterns-questions.ts` 150 dòng, `look-reading-texts.ts` 154 dòng: thêm 50% là phải tách tệp.
7. **Ảnh chuẩn (parity) và e2e.** Thêm câu làm đổi câu hiện ra ở các cảnh chụp sẵn, phải chụp lại ảnh chuẩn sau mỗi đợt.
8. **Mã lưu.** Không ảnh hưởng nếu chỉ thêm câu trong dạng có sẵn. Thêm id dạng mới thì mới đụng tới; yêu cầu của anh là dùng dạng có sẵn nên tránh được.
9. **Bảng đối chiếu với sách.** Thêm câu không được làm lệch bảng đối chiếu từng bài đã lập; câu mới của bài nào chỉ dùng từ của bài đó trở về trước.

## 5. Chỗ nào rẻ, chỗ nào đắt, chỗ nào vô ích

| Mức | Việc | Vì sao |
|---|---|---|
| Rẻ, lợi lớn | Thêm luật không lặp cho tiếng Anh | Không viết câu, không clip, không đụng sách |
| Rẻ | Câu mẫu LOOK 6 → 9 mỗi bài | Câu ngắn 3–4 từ, ghép từ từ đã có hình và clip từ; chỉ cần clip câu |
| Rẻ | Thêm cách hỏi thứ hai cho 36 dạng toán chỉ có một cách hỏi | Không cần số mới, chỉ cần lời |
| Vừa | Bài đọc LOOK, truyện tranh của vở | Phải viết đoạn văn chỉ dùng từ đã học, có clip từng dòng |
| Vừa | Mở rộng khoảng 8 dạng toán hẹp mà chương trình còn cho phép (trung điểm, bán kính, chu vi và diện tích hình vuông, nhẩm nghìn, đổi đơn vị thời gian bậc 1) | Cần thêm dạng hỏi hoặc hình mới, phải kiểm thử kỹ |
| Đắt | Thêm 50% từ vựng tiếng Anh | Hình, clip, lệch sách |
| Đắt | Thêm 167 khung lời toán rải đều | Mỗi khung phải qua kiểm tra hợp lý ngoài đời, hai thứ tiếng, đổi dấu vân tay |
| Vô ích | Nới khoảng số cho 78 dạng toán đã rộng | Bé không thể gặp hết kho hiện tại |
| Vô ích hoặc có hại | Thêm câu cho dạng bị chương trình giới hạn (tiền, số La Mã, đọc phân số, đồng hồ giờ đúng) | Chỉ thêm được câu ngoài sách |
| Chưa có tác dụng | Thêm câu cho 18 chặng vở chưa mở | Bé chưa chơi tới |

## 6. Các cách làm

### Cách 1. Cộng đều 50% mọi nơi
- **Ý chính.** Mỗi kho viết tay thêm một nửa, mỗi dạng toán thêm một nửa số khung lời.
- **Được.** Đúng nguyên văn yêu cầu; dễ kiểm: đếm trước, đếm sau.
- **Mất.** Phần lớn công rơi vào chỗ bé không hề thấy lặp (78 dạng toán rộng) hoặc chỗ không nên thêm (từ vựng ngoài sách, dạng bị chương trình giới hạn). Khoảng 160 clip và 130 hình mới.
- **Ca khó.** Các dạng chỉ có một cách hỏi: 1 → 1,5 không làm tròn được, phải thành 2.
- **Hợp với mã hiện tại.** Được, nhưng đụng gần như mọi tệp nội dung và mọi số ghim.
- **Công.** 22–28 ngày. **Rủi ro cao**: nhiều câu lời văn mới dễ vấp luật hợp lý ngoài đời; nhiều PR lớn.

### Cách 2. Đo chỗ lặp rồi bù đúng chỗ
- **Ý chính.** Đổi thước đo từ "+50%" sang "bé ít gặp lại câu cũ", đo bằng máy đo có sẵn, chỉ thêm câu ở chỗ chưa đạt.
- **Được.** Công dồn vào chỗ bé thật sự thấy lặp; có số trước và sau để chứng minh.
- **Mất.** Không phải dạng nào cũng tăng; phải mở rộng máy đo sang tiếng Anh trước (hiện chỉ đo toán và vài dạng của vở).
- **Ca khó.** Dạng bị chương trình giới hạn nằm trong danh sách miễn, có ghi lý do.
- **Hợp với mã hiện tại.** Rất hợp: `repeat-report.test.ts` đã có khung, chỉ thêm hàng.
- **Công.** 9–12 ngày. **Rủi ro vừa.**

### Cách 3. Sửa cách rút câu tiếng Anh trước, chưa thêm câu
- **Ý chính.** Cho tiếng Anh cùng luật như toán: không trùng trong một lượt, nhớ các câu gần đây để lượt sau tránh.
- **Được.** Rẻ nhất, hiệu quả thấy ngay ở 13 chặng "Câu hỏi" và các chặng chữ cái của CEC; không clip, không đụng sách; người chơi lớp 1 cũng được lợi.
- **Mất.** Không tăng kho. Kho 12 câu cho 8 vòng thì lượt sau vẫn gặp lại, chỉ là không trùng trong cùng một lượt.
- **Ca khó.** Kho nhỏ hơn số vòng (chặng một chữ cái có 16 câu cho 10 vòng thì ổn; chặng "Câu hỏi" 12 câu cho 8 vòng thì ổn; nếu kho nhỏ hơn số vòng thì phải cho phép lặp câu cũ nhất). Trí nhớ chỉ lưu trên máy, không vào mã lưu, giống toán.
- **Hợp với mã hiện tại.** Hợp: dùng lại ô `seen` đã có trên từng kỹ năng. Phải giữ kết quả ổn định theo hạt giống cho các bài kiểm thử.
- **Công.** 2–3 ngày. **Rủi ro thấp.**

### Cách 4. Thêm dạng hỏi trên câu đã có
- **Ý chính.** Không viết câu mới mà hỏi câu cũ theo cách mới: câu mẫu LOOK ngoài xếp từ và điền chỗ trống thì thêm nghe chọn câu, đúng/sai theo hình (các dạng này đã có sẵn); toán thì thêm cách hỏi thứ hai cho dạng chỉ có một.
- **Được.** Tiếng Anh không cần clip mới vì câu đã có clip; kho nhân lên theo số dạng.
- **Mất.** Bé vẫn gặp đúng những câu đó, chỉ khác cách hỏi; về từ vựng và ngữ pháp không có gì mới. Đổi dạng của một kỹ năng làm đổi nhịp chặng và nhiều bài kiểm thử.
- **Ca khó.** Phần thưởng theo dạng (có dạng chỉ khen, không cho xu) phải giữ đúng luật riêng của từng bé.
- **Hợp với mã hiện tại.** Vừa: `kinds-for-skill.ts` cho phép, nhưng mỗi dạng thêm vào kéo theo kiểm tra ở nhiều chỗ.
- **Công.** 6–8 ngày. **Rủi ro vừa.**

### Cách 5. Dồn câu mới vào gói mật khẩu
- **Ý chính.** Lấy thêm bài nguyên văn của sách và vở đưa vào gói có mật khẩu, repo công khai không đổi.
- **Được.** Sát sách nhất; không phải tự nghĩ câu.
- **Mất.** Chỉ làm được trên máy có sách; không áp dụng cho toán; mỗi lần thêm phải dựng lại gói và deploy. Phải sửa luật lấy câu trong gói trước, nếu không phần dư không hiện ra. Bài nghe vẫn cần giọng của game.
- **Ca khó.** Máy chưa nhập mật khẩu thì không thấy gì mới. Trên máy khảo sát này không có thư mục gói nên tôi không đếm được gói hiện có bao nhiêu câu.
- **Hợp với mã hiện tại.** Khung gói đã có; thiếu luật xoay vòng.
- **Công.** 4–6 ngày, cộng thời gian anh soát bài. **Rủi ro vừa** (bản quyền, phải soát rò rỉ mỗi lần).

## 7. Đề xuất: cách 3 trước, rồi cách 2

**Lý do.**
1. Chỗ bé gặp lại câu nhiều nhất là tiếng Anh, và nguyên nhân đầu tiên là cách rút. Sửa cách rút mất 2–3 ngày, có lợi ngay cho cả hai bé.
2. Sau đó thêm câu ở chỗ kho thật sự mỏng. Ở những chỗ này con số gần đúng với "+50%" anh muốn: câu mẫu LOOK 150 → 225, truyện tranh của vở 10 → 16, câu nối và câu ghép của ba chặng đang mở.
3. Toán không thiếu câu, thiếu kiểu lời. 36 dạng chỉ có một cách hỏi là chỗ bé thấy "lại bài này". Thêm cách hỏi thứ hai cho chúng có lợi hơn thêm 167 khung lời rải đều.

**Chỗ tôi không đồng ý với "+50% cho mọi dạng".**
- 78 dạng toán đã rộng tới mức bé không gặp hết: +50% ở đó bằng không.
- Khoảng 8 dạng bị chương trình giới hạn: +50% là ra ngoài sách.
- Từ vựng tiếng Anh: +50% là dạy lệch sách.
- 18 chặng vở chưa mở: thêm câu bây giờ chưa ai chơi.

**Thước đo thay thế**, đo được bằng máy đo có sẵn:
- Một lượt chơi không có câu trùng, ở mọi chặng và mọi bài.
- Chơi lại một chặng hoặc một bài 5 lần liền, số câu gặp lại không quá 10%.
- Mỗi dạng toán có ít nhất 2 cách hỏi và ít nhất 60 câu khác nhau ở mỗi bậc, trừ các dạng trong danh sách miễn có ghi lý do.
- Mỗi kho câu tiếng Anh của một chặng có ít nhất gấp đôi số vòng của chặng đó.

## 8. Chia PR

| # | Nội dung | Công | Phụ thuộc |
|---|---|---|---|
| 1 | Mở rộng máy đo sang tiếng Anh: câu trùng trong lượt và câu gặp lại sau 5 lượt cho từng chặng LOOK, vở, CEC. Ghi số "trước" | 1 ngày | — |
| 2 | Luật không lặp cho tiếng Anh: trong lượt và nhớ câu gần đây | 2 ngày | 1 |
| 3 | Gói mật khẩu: xoay vòng khi gói có nhiều câu hơn số ô (chỉ làm nếu anh muốn thêm câu vào gói) | 0,5 ngày | — |
| 4 | Câu mẫu LOOK, Starter và U1–U6: 6 → 9 câu mỗi kho, kèm clip | 1,5 ngày | 2 |
| 5 | Câu mẫu LOOK, U7–U12: 6 → 9, kèm clip | 1,5 ngày | 4 |
| 6 | Bài đọc LOOK: 12 → 24 bài, kèm clip, tách tệp | 1,5 ngày | 2 |
| 7 | Vở bài tập, ba chặng đang mở trước: thêm câu nối, câu ghép; truyện tranh 10 → 16; kèm clip | 1,5 ngày | 2 |
| 8 | Toán đợt 1: cách hỏi thứ hai cho các dạng một cách hỏi thuộc số, thời gian, tiền, bảng số liệu (khoảng 16 dạng) | 1,5 ngày | — |
| 9 | Toán đợt 2: phần còn lại (dãy số, đúng sai, đo độ dài, phép tính; khoảng 20 dạng) và khoảng 8 dạng hẹp còn mở rộng được | 2 ngày | 8 |
| 10 | Đo lại, chụp lại ảnh chuẩn, cập nhật tài liệu, ghi nhật ký thay đổi | 1 ngày | tất cả |

Tổng khoảng 13–14 ngày. Dừng sau PR 7 (khoảng 8 ngày) là xong phần tiếng Anh. PR 8–9 độc lập, làm song song hoặc để sau được. PR nào cũng nhỏ, mỗi PR qua đủ cổng kiểm tra thường lệ.

## 9. Câu hỏi cho anh

1. Anh có đồng ý đổi thước đo từ "+50% mọi dạng" sang "không trùng trong một lượt, chơi lại 5 lần gặp lại không quá 10%" không? (đồng ý / vẫn muốn +50% đều)
2. Bé đang kêu lặp ở đâu: chặng hay bài nào cụ thể? Một hai ví dụ thật giúp xếp thứ tự PR chính xác hơn số đo.
3. CEC của người chơi lớp 1 có tính vào đợt này không? Luật không lặp (PR 2) có lợi cho CEC mà không tốn thêm công; thêm câu cho CEC thì là việc riêng. (chỉ luật không lặp / thêm cả câu / không đụng)
4. LOOK: chỉ thêm câu từ những từ sách đã dạy, không thêm từ mới. Anh đồng ý chứ? (đồng ý / muốn thêm từ)
5. Vở bài tập: thêm câu cho 3 chặng đang mở trước, hay cho cả 21 chặng? Anh định mở các chặng còn lại khi nào?
6. Gói mật khẩu: trên máy khảo sát không có thư mục `.english-pack/`. Gói hiện có khoảng bao nhiêu câu, và anh có muốn thêm câu vào gói không? (có thì làm PR 3 / không)
7. Máy nào đang có Kokoro và ffmpeg để sinh clip? Nếu chỉ máy của anh có thì các PR 4–7 cần anh chạy bước sinh clip.
8. Toán: các dạng bị chương trình giới hạn (tiền, số La Mã, đọc phân số, đồng hồ giờ đúng) để nguyên, anh đồng ý chứ? (đồng ý / vẫn muốn thêm)
9. Làm tiếng Anh trước hay toán trước? (tiếng Anh / toán / song song)

## Phụ lục A. Bảng từng dạng

### A1. Toán lớp 3 — 161 dạng (tất cả do máy sinh từ khuôn)

Cột "số câu khác nhau" đo bằng 3 000 lần rút cho mỗi bậc khó 1 / 2 / 3; "rất nhiều" nghĩa là gần như lần rút nào cũng ra câu mới. "Khung lời" là số kiểu câu chuyện hoặc cách hỏi khác nhau ở bậc 1.

| Dạng (id) | Nằm ở | Bài SGK | Số câu khác nhau (bậc 1 / 2 / 3) | Khung lời |
|---|---|---|---|---|
| `wp-times-then-add` | `src/reasoning/` | T1 B24, B28 | rất nhiều / rất nhiều / rất nhiều | 4 |
| `wp-divide-then-add` | `src/reasoning/` | T1 B27, B28 | 1840 / rất nhiều / rất nhiều | 4 |
| `wp-more-less-then-total` | `src/reasoning/` | T1 B28 | rất nhiều / rất nhiều / rất nhiều | 6 |
| `wp-unit-then-times` | `src/reasoning/` | T1 B28 | rất nhiều / rất nhiều / rất nhiều | 4 |
| `wp-times-compare` | `src/reasoning/` | T1 B39 | 698 / 1611 / 2094 | 9 |
| `div-rem-floor` | `src/reasoning/` | T1 B25 | 1054 / rất nhiều / rất nhiều | 1 |
| `div-rem-ceil` | `src/reasoning/` | T1 B25 | 216 / 1340 / 1084 | 3 |
| `unknown-add-sub` | `src/reasoning/` | T1 B3 | 1789 / rất nhiều / rất nhiều | 2 |
| `unknown-mul-div` | `src/reasoning/` | T1 B13 | 128 / 572 / 2004 | 2 |
| `pattern-add` | `src/reasoning/` | T1 B8 | 332 / 408 / 514 | 1 |
| `pattern-sub` | `src/reasoning/` | T1 B8 | 332 / 408 / 514 | 1 |
| `pattern-skip-count` | `src/reasoning/` | T1 B4-B6, B9-B12 | 224 / 296 / 149 | 1 |
| `expr-order` | `src/reasoning/` | T1 B38 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `expr-brackets` | `src/reasoning/` | T1 B38 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `expr-from-story` | `src/reasoning/` | T1 B38, B42 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `choose-all-correct` | `src/reasoning/` | T1 B25, B38, B39 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `tf-explain` | `src/reasoning/` | T1 B25, B38, B39 | 738 / 1548 / 1653 | 1 |
| `wp-difference-compare` | `src/reasoning/` | T1 B39 | 698 / 1611 / 2094 | 9 |
| `geo-midpoint` | `src/geometry/` | T1 B16 | 12 / 12 / 57 | 1 |
| `geo-circle-parts` | `src/geometry/` | T1 B17 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `geo-radius-diameter` | `src/geometry/` | T1 B17 | 12 / 62 / 50 | 1 |
| `geo-right-angle` | `src/geometry/` | T1 B18 | 96 / rất nhiều / rất nhiều | 1 |
| `geo-count-right-angles` | `src/geometry/` | T1 B18 | 283 / rất nhiều / rất nhiều | 1 |
| `geo-shape-classify` | `src/geometry/` | T1 B7, T1 B19 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `geo-shape-count` | `src/geometry/` | T1 B7, T1 B19 | 195 / 420 / 629 | 1 |
| `geo-solid-identify` | `src/geometry/` | T1 B7, T1 B21 | 1927 / rất nhiều / rất nhiều | 2 |
| `geo-solid-parts` | `src/geometry/` | T1 B21 | 27 / 1309 / 207 | 1 |
| `meas-ruler-read` | `src/measurement/` | T1 B7, T1 B30 | 29 / 317 / 935 | 1 |
| `meas-mm-convert` | `src/measurement/` | T1 B30 | 60 / 1591 / 1252 | 2 |
| `meas-gram` | `src/measurement/` | T1 B31 | 180 / 1459 / 77 | 6 |
| `meas-ml` | `src/measurement/` | T1 B32 | 34 / 51 / 128 | 6 |
| `meas-temperature` | `src/measurement/` | T1 B33 | 35 / 2243 / 164 | 2 |
| `meas-perimeter-polygon` | `src/measurement/` | T2 B50 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `meas-perimeter-rect` | `src/measurement/` | T2 B50 | 189 / 215 / 215 | 1 |
| `meas-perimeter-square` | `src/measurement/` | T2 B50 | 19 / 19 / 19 | 1 |
| `meas-area-count` | `src/measurement/` | T2 B51 | rất nhiều / rất nhiều / rất nhiều | 3 |
| `meas-area-rect` | `src/measurement/` | T2 B52 | 36 / 36 / 120 | 1 |
| `meas-area-square` | `src/measurement/` | T2 B52 | 27 / 27 / 23 | 3 |
| `meas-wp-fence` | `src/measurement/` | T2 B50, B53 | 170 / 501 / 170 | 1 |
| `unknown-add-sub-wp` | `src/reasoning/` | T1 B3 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `unknown-mul-div-wp` | `src/reasoning/` | T1 B13 | rất nhiều / rất nhiều / rất nhiều | 4 |
| `geo-midpoint-length` | `src/geometry/` | T1 B16 | 66 / 36 / 9 | 1 |
| `wp-times-then-sub` | `src/reasoning/` | T1 B24, B28 | rất nhiều / rất nhiều / rất nhiều | 4 |
| `wp-divide-then-sub` | `src/reasoning/` | T1 B27, B28 | 1840 / rất nhiều / rất nhiều | 4 |
| `meas-gram-calc` | `src/measurement/` | T1 B31 | 812 / 1082 / 1466 | 6 |
| `meas-ml-calc` | `src/measurement/` | T1 B32 | 66 / 443 / 447 | 6 |
| `meas-temperature-compare` | `src/measurement/` | T1 B33 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `meas-area-equal` | `src/measurement/` | T2 B51 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `num-read-write-1000` | `src/numbers/` | T1 B1 | 1285 / 342 / 452 | 2 |
| `num-place-value-1000` | `src/numbers/` | T1 B1 | 1748 / 661 / 959 | 2 |
| `num-neighbors-1000` | `src/numbers/` | T1 B1 | 655 / 27 / 1471 | 1 |
| `num-compare-1000` | `src/numbers/` | T1 B1 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `num-order-1000` | `src/numbers/` | T1 B1 | rất nhiều / 957 / rất nhiều | 3 |
| `num-sequence-1000` | `src/numbers/` | T1 B1 | 859 / 863 / 1465 | 1 |
| `num-read-write-10000` | `src/numbers/` | T2 B45 | rất nhiều / 1955 / 1906 | 4 |
| `num-place-value-10000` | `src/numbers/` | T2 B45 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `num-compare-10000` | `src/numbers/` | T2 B46 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `num-order-10000` | `src/numbers/` | T2 B46 | rất nhiều / rất nhiều / 2389 | 3 |
| `num-read-write-100000` | `src/numbers/` | T2 B59 | rất nhiều / 2366 / 2286 | 4 |
| `num-expand-100000` | `src/numbers/` | T2 B59 | rất nhiều / 2226 / rất nhiều | 1 |
| `num-compare-100000` | `src/numbers/` | T2 B60 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `num-order-100000` | `src/numbers/` | T2 B60 | rất nhiều / rất nhiều / rất nhiều | 3 |
| `round-tens` | `src/numbers/` | T2 B48 | 1352 / 1429 / 1392 | 1 |
| `round-hundreds` | `src/numbers/` | T2 B48 | 1356 / 1461 / 1428 | 1 |
| `round-thousands` | `src/numbers/` | T2 B61 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `round-ten-thousands` | `src/numbers/` | T2 B61 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `round-which-place` | `src/numbers/` | T2 B61 | 1262 / rất nhiều / rất nhiều | 1 |
| `roman-to-number` | `src/numbers/` | T2 B47 | 10 / 10 / 20 | 1 |
| `number-to-roman` | `src/numbers/` | T2 B47 | 10 / 10 / 20 | 1 |
| `roman-sequence` | `src/numbers/` | T2 B47 | 64 / 64 / 128 | 1 |
| `add-sub-mental-round` | `src/arithmetic/` | T1 B2 | 90 / rất nhiều / rất nhiều | 1 |
| `add-sub-1000` | `src/arithmetic/` | T1 B2 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `add-sub-1000-wp` | `src/arithmetic/` | T1 B2 | rất nhiều / rất nhiều / rất nhiều | 6 |
| `add-sub-1000-chain` | `src/arithmetic/` | T1 B2 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `add-4digit` | `src/arithmetic/` | T2 B54 | rất nhiều / rất nhiều / rất nhiều | 3 |
| `sub-4digit` | `src/arithmetic/` | T2 B55 | rất nhiều / rất nhiều / rất nhiều | 3 |
| `add-sub-10000-wp` | `src/arithmetic/` | T2 B54, T2 B55 | rất nhiều / rất nhiều / rất nhiều | 8 |
| `add-5digit` | `src/arithmetic/` | T2 B63 | rất nhiều / rất nhiều / rất nhiều | 3 |
| `sub-5digit` | `src/arithmetic/` | T2 B64 | rất nhiều / rất nhiều / rất nhiều | 3 |
| `add-sub-100000-wp` | `src/arithmetic/` | T2 B63, T2 B64 | rất nhiều / rất nhiều / rất nhiều | 8 |
| `add-sub-find-error` | `src/arithmetic/` | T1 B2, T2 B54, T2 B55, T2 B63, T2 B64 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `add-missing-digit` | `src/arithmetic/` | T1 B2, T2 B54, T2 B55, T2 B63, T2 B64 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `mul-2d-1d` | `src/arithmetic/` | T1 B23 | 120 / 108 / 66 | 2 |
| `mul-tens-mental` | `src/arithmetic/` | T1 B23 | 30 / 42 / 932 | 1 |
| `mul-2d-1d-wp` | `src/arithmetic/` | T1 B23 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `div-2d-1d` | `src/arithmetic/` | T1 B26 | 111 / 162 / 93 | 2 |
| `div-2d-1d-remainder` | `src/arithmetic/` | T1 B26 | 92 / 257 / 139 | 1 |
| `div-tens-mental` | `src/arithmetic/` | T1 B26 | 42 / 42 / 933 | 1 |
| `div-2d-1d-wp` | `src/arithmetic/` | T1 B26 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `mul-3d-1d` | `src/arithmetic/` | T1 B36 | 178 / 1281 / 1365 | 1 |
| `mul-hundreds-mental` | `src/arithmetic/` | T1 B36 | 27 / 42 / 943 | 1 |
| `mul-3d-1d-wp` | `src/arithmetic/` | T1 B36 | 529 / 2345 / rất nhiều | 3 |
| `div-3d-1d` | `src/arithmetic/` | T1 B37 | 428 / 1439 / 907 | 1 |
| `div-3d-1d-remainder` | `src/arithmetic/` | T1 B37 | 1003 / 1870 / 921 | 1 |
| `div-hundreds-mental` | `src/arithmetic/` | T1 B37 | 42 / 42 / 933 | 1 |
| `div-reduce-times` | `src/arithmetic/` | T1 B37 | 49 / 1645 / 872 | 1 |
| `mul-div-find-error` | `src/arithmetic/` | T1 B26, T1 B37 | 2314 / rất nhiều / rất nhiều | 2 |
| `mul-4d-1d` | `src/arithmetic/` | T2 B56 | 763 / 2398 / rất nhiều | 1 |
| `mul-thousands-mental` | `src/arithmetic/` | T2 B56 | 5 / 11 / 158 | 1 |
| `div-4d-1d` | `src/arithmetic/` | T2 B57 | 2143 / rất nhiều / rất nhiều | 1 |
| `div-4d-1d-remainder` | `src/arithmetic/` | T2 B57 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `div-thousands-mental` | `src/arithmetic/` | T2 B57 | 8 / 6 / 140 | 1 |
| `mul-5d-1d` | `src/arithmetic/` | T2 B70 | 1906 / rất nhiều / rất nhiều | 1 |
| `div-5d-1d` | `src/arithmetic/` | T2 B71 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `div-5d-1d-remainder` | `src/arithmetic/` | T2 B71 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `mul-div-large-wp` | `src/arithmetic/` | T2 B56, T2 B57, T2 B70, T2 B71 | 1694 / 1950 / rất nhiều | 3 |
| `mul-chain-operators` | `src/arithmetic/` | T2 B56, T2 B57, T2 B70, T2 B71 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `add-sub-bug-choice` | `src/arithmetic/` | T1 B2 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `add-sub-true-false` | `src/arithmetic/` | T1 B2 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `add-sub-compare-estimate` | `src/arithmetic/` | T1 B2 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `add-sub-number-line` | `src/arithmetic/` | T1 B2 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `add-sub-bar-model-wp` | `src/arithmetic/` | T1 B2 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `add-sub-column` | `src/arithmetic/` | T1 B2 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `add-sub-match` | `src/arithmetic/` | T1 B2 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `add-sub-10000-bug-choice` | `src/arithmetic/` | T2 B54 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `add-sub-100000-bug-choice` | `src/arithmetic/` | T2 B63 | rất nhiều / rất nhiều / rất nhiều | 2 |
| `mul-div-zero-one` | `src/arithmetic/` | T1 B8 | 54 / 1275 / 989 | 1 |
| `table-facts-compare` | `src/arithmetic/` | T1 B4, B10, B12 | 306 / 1757 / 1545 | 1 |
| `fraction-read` | `src/fractions/` | T1 B14 | 3 / 8 / 56 | 1 |
| `fraction-shaded` | `src/fractions/` | T1 B14 | 6 / 13 / 30 | 1 |
| `fraction-pick-picture` | `src/fractions/` | T1 B14 | 1257 / rất nhiều / rất nhiều | 1 |
| `fraction-of-set-circle` | `src/fractions/` | T1 B14 | 27 / 180 / 614 | 1 |
| `fraction-of-set-number` | `src/fractions/` | T1 B14 | 72 / 341 / 1364 | 1 |
| `fraction-wp` | `src/fractions/` | T1 B14 | 774 / 1224 / 1630 | 6 |
| `clock-read-hour-half` | `src/time/` | T1 B7, T2 B66 | 24 / 24 / 24 | 1 |
| `clock-read-5min` | `src/time/` | T2 B66 | 48 / 204 / 204 | 1 |
| `clock-read-minute` | `src/time/` | T2 B66 | 144 / 912 / 912 | 1 |
| `clock-sang-chieu-24h` | `src/time/` | T1 B7, T2 B66 | 33 / 395 / 1543 | 3 |
| `clock-elapsed-minutes` | `src/time/` | T2 B66 | 797 / 1395 / 1678 | 15 |
| `times-order-digital` | `src/time/` | T2 B66 | 2111 / rất nhiều / rất nhiều | 1 |
| `roman-clock-hour` | `src/time/` | T2 B47 | 14 / 14 / 11 | 1 |
| `months-days-count` | `src/time/` | T2 B66 | 44 / 47 / 45 | 1 |
| `calendar-weekday` | `src/time/` | T1 B7, T2 B66 | 336 / 1263 / 501 | 1 |
| `calendar-days-between` | `src/time/` | T2 B66 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `time-set-clock` | `src/time/` | T2 B66 | 48 / 204 / 911 | 1 |
| `time-unit-convert` | `src/time/` | T2 B66, T2 B69 | 14 / 123 / 182 | 4 |
| `money-recognize` | `src/money/` | T2 B68 | 4 / 3 / 3 | 1 |
| `money-total-notes` | `src/money/` | T2 B68 | 9 / 125 / 239 | 1 |
| `money-exchange` | `src/money/` | T2 B68 | 4 / 4 / 7 | 1 |
| `money-change-back` | `src/money/` | T2 B68 | 1155 / 1528 / 2066 | 1 |
| `money-pick-notes` | `src/money/` | T2 B68 | 360 / 1983 / rất nhiều | 1 |
| `money-wp` | `src/money/` | T2 B68 | 709 / rất nhiều / 709 | 1 |
| `tally-count` | `src/data/` | T2 B73 | 1078 / rất nhiều / rất nhiều | 1 |
| `table-read` | `src/data/` | T2 B73 | rất nhiều / rất nhiều / rất nhiều | 5 |
| `table-max-min` | `src/data/` | T2 B73 | rất nhiều / rất nhiều / rất nhiều | 5 |
| `table-sums` | `src/data/` | T2 B73 | rất nhiều / rất nhiều / rất nhiều | 5 |
| `table-fill-missing` | `src/data/` | T2 B73 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `chance-bag` | `src/data/` | T2 B74 | 897 / 683 / 1957 | 1 |
| `chance-dice` | `src/data/` | T2 B74 | 48 / 269 / 1399 | 1 |
| `meas-len-ladder` | `src/measurement/` | T1 B30 | 640 / 114 / 114 | 1 |
| `meas-len-convert` | `src/measurement/` | T1 B30 | 597 / 597 / 597 | 1 |
| `meas-len-convert-far` | `src/measurement/` | T1 B30 | 160 / 168 / 168 | 1 |
| `meas-len-compare` | `src/measurement/` | T1 B30 | 678 / 1250 / 1250 | 1 |
| `meas-len-order` | `src/measurement/` | T1 B30 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `meas-len-choose-unit` | `src/measurement/` | T1 B30 | 245 / 253 / 253 | 1 |
| `meas-len-mixed` | `src/measurement/` | T1 B30 | 162 / 357 / 357 | 1 |
| `meas-len-add-sub` | `src/measurement/` | T1 B30 | 271 / 1949 / 2078 | 2 |
| `geo-polyline-length` | `src/geometry/` | T1 B7, B43, T2 B58 | rất nhiều / rất nhiều / rất nhiều | 3 |
| `geo-collinear` | `src/geometry/` | T1 B7, B16 | rất nhiều / rất nhiều / rất nhiều | 1 |
| `times-more-vs-times` | `src/reasoning/` | T1 B24, B27 | 1240 / 1078 / 1516 | 4 |
| `expr-choose-sign` | `src/reasoning/` | T1 B42, T2 B78 | 166 / 1277 / rất nhiều | 1 |

### A2. CEC (đảo chữ cái) — sách của người chơi lớp 1, người chơi lớp 3 cũng chơi được

Số câu khác nhau tính theo "đích" của câu (từ, câu, bài đọc). Riêng nối cặp, đúng/sai, tìm chữ là số bảng khác nhau do máy xáo, nên con số lớn không có nghĩa là nhiều nội dung.

| Kỹ năng (id) | Dạng | Số câu khác nhau |
|---|---|---|
| `en-letters-a-d` | chọn chữ | 49 |
| `en-sounds-a-d` | chọn chữ | 49 |
| `en-words-a-d` | nghe chọn hình | 49 |
| `en-words-a-d` | nối từ với hình | 1752 |
| `en-pattern-this-is` | xếp từ/chữ | 10 |
| `en-pattern-this-is` | điền chỗ trống | 14 |
| `en-pattern-i-like` | xếp từ/chữ | 10 |
| `en-pattern-i-like` | điền chỗ trống | 14 |
| `en-letters-e-h` | chọn chữ | 35 |
| `en-sounds-e-h` | chọn chữ | 35 |
| `en-words-e-h` | nghe chọn hình | 37 |
| `en-words-e-h` | nối từ với hình | 1739 |
| `en-topic-animals` | nghe chọn hình | 41 |
| `en-topic-animals` | nối từ với hình | 1664 |
| `en-topic-food` | nghe chọn hình | 22 |
| `en-topic-food` | nối từ với hình | 1075 |
| `en-pattern-i-have` | xếp từ/chữ | 10 |
| `en-pattern-i-have` | điền chỗ trống | 14 |
| `en-letters-i-l` | chọn chữ | 26 |
| `en-sounds-i-l` | chọn chữ | 26 |
| `en-words-i-l` | nghe chọn hình | 26 |
| `en-words-i-l` | nối từ với hình | 1350 |
| `en-topic-body` | nghe chọn hình | 10 |
| `en-topic-body` | nối từ với hình | 120 |
| `en-topic-school` | nghe chọn hình | 8 |
| `en-topic-school` | nối từ với hình | 56 |
| `en-pattern-i-can` | xếp từ/chữ | 10 |
| `en-pattern-i-can` | điền chỗ trống | 14 |
| `en-letters-m-p` | chọn chữ | 36 |
| `en-sounds-m-p` | chọn chữ | 36 |
| `en-words-m-p` | nghe chọn hình | 36 |
| `en-words-m-p` | nối từ với hình | 1679 |
| `en-topic-clothes` | nghe chọn hình | 8 |
| `en-topic-clothes` | nối từ với hình | 56 |
| `en-topic-home` | nghe chọn hình | 8 |
| `en-topic-home` | nối từ với hình | 56 |
| `en-pattern-i-see` | xếp từ/chữ | 10 |
| `en-pattern-i-see` | điền chỗ trống | 14 |
| `en-letters-q-t` | chọn chữ | 53 |
| `en-sounds-q-t` | chọn chữ | 53 |
| `en-words-q-t` | nghe chọn hình | 53 |
| `en-words-q-t` | nối từ với hình | 1840 |
| `en-topic-weather` | nghe chọn hình | 8 |
| `en-topic-weather` | nối từ với hình | 56 |
| `en-topic-actions` | nghe chọn hình | 11 |
| `en-topic-actions` | nối từ với hình | 165 |
| `en-pattern-what-is` | xếp từ/chữ | 6 |
| `en-pattern-what-is` | điền chỗ trống | 6 |
| `en-letters-u-x` | chọn chữ | 22 |
| `en-sounds-u-x` | chọn chữ | 22 |
| `en-words-u-x` | nghe chọn hình | 23 |
| `en-words-u-x` | nối từ với hình | 1146 |
| `en-topic-toys` | nghe chọn hình | 8 |
| `en-topic-toys` | nối từ với hình | 56 |
| `en-topic-transport` | nghe chọn hình | 8 |
| `en-topic-transport` | nối từ với hình | 56 |
| `en-pattern-my-favourite` | xếp từ/chữ | 10 |
| `en-pattern-my-favourite` | điền chỗ trống | 14 |
| `en-letters-y-z` | chọn chữ | 11 |
| `en-sounds-y-z` | chọn chữ | 11 |
| `en-words-y-z` | nghe chọn hình | 11 |
| `en-words-y-z` | nối từ với hình | 165 |
| `en-topic-colors` | nghe chọn hình | 8 |
| `en-topic-colors` | nối từ với hình | 56 |
| `en-topic-family` | nghe chọn hình | 7 |
| `en-topic-family` | nối từ với hình | 35 |
| `en-alphabet-order` | chọn chữ | 25 |
| `en-topic-numbers` | nghe chọn hình | 12 |
| `en-topic-numbers` | nối từ với hình | 220 |
| `en-topic-emotions` | nghe chọn hình | 4 |
| `en-topic-emotions` | nối từ với hình | 4 |
| `en-topic-fruit` | nghe chọn hình | 6 |
| `en-topic-fruit` | nối từ với hình | 20 |
| `en-topic-nature` | nghe chọn hình | 8 |
| `en-topic-nature` | nối từ với hình | 56 |
| `en-topic-shapes` | nghe chọn hình | 6 |
| `en-topic-shapes` | nối từ với hình | 20 |
| `en-topic-vegetables` | nghe chọn hình | 6 |
| `en-topic-vegetables` | nối từ với hình | 20 |
| `en-topic-routines` | nghe chọn hình | 5 |
| `en-topic-routines` | nối từ với hình | 10 |
| `en-trace-lower` | tô chữ | 26 |
| `en-trace-upper` | tô chữ | 26 |
| `en-initial-sound-match` | cùng âm đầu | 565 |
| `en-listen-sentence` | nghe chọn câu | 8 |

### A3. LOOK

Số câu khác nhau tính theo "đích" của câu (từ, câu, bài đọc). Riêng nối cặp, đúng/sai, tìm chữ là số bảng khác nhau do máy xáo, nên con số lớn không có nghĩa là nhiều nội dung.

| Kỹ năng (id) | Dạng | Số câu khác nhau |
|---|---|---|
| `en-look-starter-numbers` | nghe chọn hình | 10 |
| `en-look-starter-numbers` | nối từ với hình | 120 |
| `en-look-starter-colors` | nghe chọn hình | 12 |
| `en-look-starter-colors` | nối từ với hình | 220 |
| `en-look-starter-greetings` | nghe chọn hình | 6 |
| `en-look-starter-greetings` | nối từ với hình | 20 |
| `en-look-u1-words` | nghe chọn hình | 18 |
| `en-look-u1-words` | nối từ với hình | 813 |
| `en-look-u1-pattern` | xếp từ/chữ | 6 |
| `en-look-u1-pattern` | điền chỗ trống | 6 |
| `en-look-u2-words` | nghe chọn hình | 19 |
| `en-look-u2-words` | nối từ với hình | 961 |
| `en-look-u2-pattern` | xếp từ/chữ | 6 |
| `en-look-u2-pattern` | điền chỗ trống | 6 |
| `en-look-phonics-initial` | chọn chữ | 26 |
| `en-look-u3-words` | nghe chọn hình | 22 |
| `en-look-u3-words` | nối từ với hình | 1469 |
| `en-look-u3-pattern` | xếp từ/chữ | 6 |
| `en-look-u3-pattern` | điền chỗ trống | 6 |
| `en-look-u4-words` | nghe chọn hình | 15 |
| `en-look-u4-words` | nối từ với hình | 455 |
| `en-look-u4-pattern` | xếp từ/chữ | 6 |
| `en-look-u4-pattern` | điền chỗ trống | 6 |
| `en-look-u5-words` | nghe chọn hình | 17 |
| `en-look-u5-words` | nối từ với hình | 678 |
| `en-look-u5-pattern` | xếp từ/chữ | 6 |
| `en-look-u5-pattern` | điền chỗ trống | 6 |
| `en-look-u6-words` | nghe chọn hình | 18 |
| `en-look-u6-words` | nối từ với hình | 815 |
| `en-look-u6-pattern` | xếp từ/chữ | 6 |
| `en-look-u6-pattern` | điền chỗ trống | 6 |
| `en-look-u7-words` | nghe chọn hình | 21 |
| `en-look-u7-words` | nối từ với hình | 1286 |
| `en-look-u7-pattern` | xếp từ/chữ | 6 |
| `en-look-u7-pattern` | điền chỗ trống | 6 |
| `en-look-u8-words` | nghe chọn hình | 25 |
| `en-look-u8-words` | nối từ với hình | 1982 |
| `en-look-u8-pattern` | xếp từ/chữ | 6 |
| `en-look-u8-pattern` | điền chỗ trống | 6 |
| `en-look-phonics-short-vowels` | chọn chữ | 30 |
| `en-look-u9-words` | nghe chọn hình | 18 |
| `en-look-u9-words` | nối từ với hình | 813 |
| `en-look-u9-pattern` | xếp từ/chữ | 6 |
| `en-look-u9-pattern` | điền chỗ trống | 6 |
| `en-look-u10-words` | nghe chọn hình | 21 |
| `en-look-u10-words` | nối từ với hình | 1289 |
| `en-look-u10-pattern` | xếp từ/chữ | 6 |
| `en-look-u10-pattern` | điền chỗ trống | 6 |
| `en-look-u11-words` | nghe chọn hình | 24 |
| `en-look-u11-words` | nối từ với hình | 1796 |
| `en-look-u11-pattern` | xếp từ/chữ | 6 |
| `en-look-u11-pattern` | điền chỗ trống | 6 |
| `en-look-u12-words` | nghe chọn hình | 14 |
| `en-look-u12-words` | nối từ với hình | 364 |
| `en-look-u12-pattern` | xếp từ/chữ | 6 |
| `en-look-u12-pattern` | điền chỗ trống | 6 |
| `en-look-trace` | tô chữ | 26 |
| `en-look-initial-sound-match` | cùng âm đầu | 37 |
| `en-look-listen-sentence` | nghe chọn câu | 135 |
| `en-look-read-answer` | đọc và trả lời | 55 |
| `en-look-starter-pattern` | xếp từ/chữ | 6 |
| `en-look-starter-pattern` | điền chỗ trống | 6 |
| `en-look-u1-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u1-pattern-questions` | điền chỗ trống | 6 |
| `en-look-u2-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u2-pattern-questions` | điền chỗ trống | 6 |
| `en-look-u3-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u3-pattern-questions` | điền chỗ trống | 6 |
| `en-look-u4-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u4-pattern-questions` | điền chỗ trống | 6 |
| `en-look-u5-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u5-pattern-questions` | điền chỗ trống | 6 |
| `en-look-u6-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u6-pattern-questions` | điền chỗ trống | 6 |
| `en-look-u7-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u7-pattern-questions` | điền chỗ trống | 6 |
| `en-look-u8-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u8-pattern-questions` | điền chỗ trống | 6 |
| `en-look-u9-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u9-pattern-questions` | điền chỗ trống | 6 |
| `en-look-u10-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u10-pattern-questions` | điền chỗ trống | 6 |
| `en-look-u11-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u11-pattern-questions` | điền chỗ trống | 6 |
| `en-look-u12-pattern-questions` | xếp từ/chữ | 6 |
| `en-look-u12-pattern-questions` | điền chỗ trống | 6 |

### A4. Vở bài tập LOOK (look-wb), tính trên cả 21 chặng đã viết

Số câu khác nhau tính theo "đích" của câu (từ, câu, bài đọc). Riêng nối cặp, đúng/sai, tìm chữ là số bảng khác nhau do máy xáo, nên con số lớn không có nghĩa là nhiều nội dung.

| Kỹ năng (id) | Dạng | Số câu khác nhau |
|---|---|---|
| `en-look-starter-numbers` | nghe chọn hình | 10 |
| `en-look-starter-colors` | nghe chọn hình | 12 |
| `en-look-starter-greetings` | nối từ với hình | 20 |
| `en-look-starter-numbers` | nối từ với hình | 120 |
| `en-look-starter-colors` | nối từ với hình | 218 |
| `en-look-starter-greetings` | nghe chọn hình | 6 |
| `en-look-u1-words` | nối từ với hình | 416 |
| `en-look-u1-words` | nghe chọn hình | 16 |
| `en-look-u1-pattern` | điền theo hình | 5 |
| `en-lwb-spell` | xếp từ/chữ | 49 |
| `en-lwb-sentence-match` | nối từ với hình | 6508 |
| `en-lwb-true-false` | đúng/sai | 5730 |
| `en-look-phonics-initial` | chọn chữ | 93 |
| `en-lwb-sentence-builder` | ghép câu về mình | 82 |
| `en-look-u2-words` | nối từ với hình | 589 |
| `en-look-u2-words` | nghe chọn hình | 19 |
| `en-look-u2-pattern` | điền theo hình | 6 |
| `en-lwb-word-search` | tìm chữ | 5400 |
| `en-look-read-answer` | đọc và trả lời | 17 |
| `en-look-u3-words` | nối từ với hình | 285 |
| `en-look-u3-words` | nghe chọn hình | 20 |
| `en-look-u4-words` | nối từ với hình | 134 |
| `en-look-u4-words` | nghe chọn hình | 13 |
| `en-lwb-picture-order` | đánh số tranh | 20 |
| `en-look-u5-words` | nối từ với hình | 335 |
| `en-look-u5-words` | nghe chọn hình | 14 |
| `en-look-u5-pattern` | điền theo hình | 4 |
| `en-look-u6-words` | nối từ với hình | 335 |
| `en-look-u6-words` | nghe chọn hình | 15 |
| `en-look-u6-pattern` | điền theo hình | 3 |
| `en-look-u7-words` | nối từ với hình | 564 |
| `en-look-u7-words` | nghe chọn hình | 19 |
| `en-look-u8-words` | nối từ với hình | 698 |
| `en-look-u8-words` | nghe chọn hình | 23 |
| `en-look-u9-words` | nối từ với hình | 487 |
| `en-look-u9-words` | nghe chọn hình | 17 |
| `en-look-u10-words` | nối từ với hình | 654 |
| `en-look-u10-words` | nghe chọn hình | 21 |
| `en-look-u11-words` | nối từ với hình | 564 |
| `en-look-u11-words` | nghe chọn hình | 20 |
| `en-look-u12-words` | nối từ với hình | 306 |
| `en-look-u12-words` | nghe chọn hình | 14 |
