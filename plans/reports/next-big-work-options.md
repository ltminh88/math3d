# Ba phương án việc lớn tiếp theo — 29/12/2026

Giả định ghi rõ: B hiểu là **Tiếng Việt lớp 3** (đối xứng A lớp 1); nếu B là Toán lớp 3 thì báo cáo này chưa phủ.
Nguồn chương trình: CT GDPT 2018 ban hành kèm Thông tư 32/2018/TT-BGDĐT ngày 26/12/2018
(https://moet.gov.vn/tintuc/Pages/CT-GDPT-Moi.aspx%3FItemID=7830). Chỉ lấy yêu cầu cần đạt/dạng kĩ năng;
mọi câu, đoạn, số liệu dưới đây tự viết, không chép sách giáo khoa, không chép ngữ liệu gợi ý.
Mục nào ghi **[chưa kiểm]** là chưa đối chiếu văn bản gốc/nghe thử/đếm thật — không dùng làm căn cứ chốt.

## A. Tiếng Việt lớp 1

### A1. Chương trình & phạm vi
- Trục: âm–chữ cái, vần, thanh điệu → tiếng/từ → câu ngắn → đọc hiểu đoạn 2–4 câu tự viết; nghe–nói qua giọng đọc sẵn.
- Yêu cầu cuối lớp 1 (đọc đúng âm, vần, tiếng, từ, câu; trả lời câu hỏi tường minh) **[chưa kiểm văn bản gốc]**.
- Ngoài phạm vi đợt đầu: tập viết tay/chữ viết tay, thuộc lòng thơ, đọc mở rộng dài.

### A2. Nội dung & tiến trình
- 4 khối: (1) âm đầu + thanh, (2) vần đơn→vần phức, ghép tiếng, (3) từ theo chủ đề đời sống, (4) câu + đọc hiểu.
- Mỗi khối nhiều chặng nhỏ như Toán 1; sai thì gợi ý bậc thang, không lộ đáp án ở bậc cuối theo luật gợi ý hiện hành.
- Cần giọng đọc cho trẻ chưa biết đọc: phụ thuộc đường ống giọng của phương án C (xem khuyến nghị).

### A3. Mười bài mẫu (đáp án đúng in đậm; còn lại là nhiễu)
1. Tiếng nào bắt đầu bằng âm "b"? **bàn** / cá / lá / nhà.
2. "m" ghép với "a" thành tiếng gì? **ma** / am / mớ / ba.
3. Tranh quả táo: tiếng đúng là? **táo** / táo→"tảo" / "tào" / "cáo" (nhiễu thanh + âm đầu).
4. Vần của tiếng "sách" là? **ach** / ac / anh / ich.
5. Chọn tiếng điền vào chỗ trống: "Con ___ đang ngủ." **mèo** / bàn / sách / bút.
6. Tiếng nào có thanh hỏi? **cửa** / cua / cưa / cứa.
7. Đọc câu tự viết "Bé Lan có ba quả cam." Bé Lan có mấy quả cam? **ba** / hai / bốn / một.
8. Từ nào chỉ đồ dùng học tập? **thước kẻ** / con gà / cái cây / quả chuối.
9. Sắp xếp thành câu: "đi / em / học" → **Em đi học.** / Học em đi. / Đi học em. / Em học đi.
10. Nghe đọc "cái ghế", chọn tranh đúng: **ghế** / bàn / giường / tủ (nhiễu cùng nhóm đồ gỗ).

### A4. Dùng lại / mở mới
- Dùng lại: khung chặng + thẻ câu hỏi `src/levels/math1/`, bộ sinh câu `src/reasoning/`, nút loa `src/ui/kit/question-voice.ts`, giọng hệ thống `src/core/audio/speech-narrator.ts`.
- Mở mới: `src/viet1/` (âm, vần, từ, câu, đoạn tự viết + test quét hạt giống), `src/levels/viet1/`, tranh/minh hoạ từ vựng **[chưa kiểm nguồn tranh]**.

### A5. Chia PR
- PR1 (thấy được ngay): 1 khối âm đầu + thanh, ~6 chặng chơi được trên bản đồ, có giọng hệ thống.
- PR2: vần + ghép tiếng. PR3: từ theo chủ đề + tranh. PR4: câu + đọc hiểu. PR5: cân bằng độ khó + quét trùng câu.

### A6. Rủi ro & tín hiệu sớm
- Rủi ro: thứ tự dạy âm/vần khác bộ sách trẻ đang học ở trường → trẻ rối; nhiễu thanh điệu vùng miền (hỏi/ngã).
- Tín hiệu sớm: trẻ sai tập trung ở 1–2 vần/thanh trong tuần đầu, hoặc phải bấm loa ở >50% câu chữ **[ngưỡng đề xuất, chưa kiểm]**.

## B. Tiếng Việt lớp 3

### B1. Chương trình & phạm vi
- Trục: đọc hiểu đoạn tự viết, luyện từ và câu (từ loại cơ bản, kiểu câu, dấu câu), chính tả, viết câu/đoạn ngắn có dàn ý.
- Trẻ lớp 3 đã đọc được nên không phụ thuộc giọng đọc; hợp với người chơi hiện tại của game Toán 3.
- Ngoài phạm vi đợt đầu: văn kể/tả dài chấm tự do, thuộc lòng, ngữ liệu của bất kì bộ sách nào.

### B2. Nội dung & tiến trình
- 4 khối: (1) đọc hiểu, (2) từ loại + mở rộng vốn từ, (3) kiểu câu + dấu câu + chính tả, (4) viết câu/đoạn theo khung.
- Chấm tự động chỉ ở dạng chọn/điền/sắp xếp; phần viết mở chỉ gợi khung, không chấm điểm nội dung **[chưa kiểm khả thi chấm]**.

### B3. Mười bài mẫu (đáp án đúng in đậm; còn lại là nhiễu)
1. Từ nào là từ chỉ hoạt động? **chạy** / bàn / đỏ / nhanh.
2. Câu "Bạn có thích đá bóng không?" là câu gì? **câu hỏi** / câu kể / câu cảm / câu khiến.
3. Điền dấu cuối câu: "Ôi, bông hoa đẹp quá___" **!** / . / ? / ,
4. Chính tả đúng: **sạch sẽ** / xạch sẽ / sạch xẽ / xạch xẽ.
5. Đọc đoạn tự viết 3 câu về chú chó Mực giữ nhà; Mực làm gì khi có người lạ? **sủa vang** / ngủ say / bỏ chạy / ăn cơm.
6. Câu nào có hình ảnh so sánh? **Mặt trăng tròn như cái đĩa.** / Mặt trăng ở trên trời. / Em ngắm trăng. / Trăng sáng quá.
7. Từ trái nghĩa với "cao" là? **thấp** / dài / to / xa.
8. Chọn từ điền: "Mẹ ___ cơm cho cả nhà." **nấu** / đọc / vẽ / hát.
9. Sắp xếp thành câu đúng: "trường / em / đến / sớm" → **Em đến trường sớm.** / Em sớm đến trường. / Trường em đến sớm. / Sớm trường em đến.
10. Câu nào viết đúng dấu phẩy? **Sáng nay, em dậy sớm.** / Sáng nay em, dậy sớm. / Sáng, nay em dậy sớm. / Sáng nay em dậy, sớm.

### B4. Dùng lại / mở mới
- Dùng lại: khung chặng/thẻ của Toán 3 (`src/levels/shared/`, `src/reasoning/`), hệ gợi ý bậc thang, sổ tiến độ.
- Mở mới: `src/viet3/` (đoạn đọc tự viết, ngân hàng từ/câu, bộ sinh nhiễu chính tả/dấu câu), `src/levels/viet3/`.

### B5. Chia PR
- PR1 (thấy được ngay): đọc hiểu + từ loại, ~8 chặng chơi được, đoạn văn tự viết kèm test không trùng câu mẫu.
- PR2: kiểu câu + dấu câu. PR3: chính tả + vốn từ. PR4: viết theo khung. PR5: quét hạt giống + cân bằng.

### B6. Rủi ro & tín hiệu sớm
- Rủi ro: đoạn đọc tự viết chất lượng không đều, câu hỏi đọc hiểu có đáp án tranh cãi; nhiễu chính tả chạm khác biệt vùng miền.
- Tín hiệu sớm: tỉ lệ sai cao bất thường ở câu đọc hiểu so với câu từ loại, hoặc người duyệt phải sửa >20% đoạn mẫu **[ngưỡng đề xuất, chưa kiểm]**.

## C. Giọng đọc thu sẵn cho Toán lớp 1

### C1. Phạm vi & nguồn giọng
- Hiện tại Toán 1 đọc bằng giọng hệ thống (`src/core/audio/speech-narrator.ts`): máy không có giọng tiếng Việt thì mất loa.
- Thay bằng clip thu/tổng hợp sẵn đóng gói cùng game, như tiếng Anh đã làm: 3 476 clip ở `public/english-audio/` (đếm trên main 29/12).
- Nguồn giọng mở ứng viên: Piper `vi_VN-vais1000-medium`. `MODEL_CARD` gốc nằm cạnh file giọng trong cây
  `vi/vi_VN` của https://huggingface.co/rhasspy/piper-voices : thẻ ghi bộ dữ liệu VAIS-1000, giấy phép
  CC BY 4.0, 1 người đọc, 22 050 Hz — nhưng dòng huấn luyện ghi giọng này được tinh chỉnh từ giọng tiếng Anh
  lessac (medium), và dòng giấy phép trên thẻ chỉ nói về bộ dữ liệu của chính giọng này, không nói về bộ
  dữ liệu của giọng gốc. Ghi nguồn bộ dữ liệu: VAIS-1000, Quoc Truong Do & Chi Mai Luong (2017),
  DOI `10.21227/H2B887`, giấy phép https://creativecommons.org/licenses/by/4.0/ (ghi công, kèm link giấy
  phép, nêu thay đổi nếu có). Nguồn gốc lessac là điểm pháp lý phải gỡ trước khi phát hành: bản ghi
  lessac có điều khoản hạn chế dùng thương mại theo ghi chú giấy phép của Piper
  (https://forgebench.blog/en/tools/piper-local-tts/ tóm tắt ghi chú đó) — **[chưa kiểm: chưa nghe thử,
  chưa có kết luận pháp lý về dòng dõi lessac]**.
- Phương án người thật thu: chưa có người/chi phí **[chưa kiểm]**; giọng tổng hợp thu sẵn vẫn tính là "thu sẵn" với trẻ.

### C2. Số lượng clip (đếm lại trên `muse-sun/six-blocks-last-points` `2ff5379f`)
- Câu hỏi Toán 1 sinh tổ hợp nên không thu trọn từng câu; thu theo mảnh. Cách đếm: quét 30 kĩ năng ×
  3 bậc × 2 000 hạt giống (tăng lên 10 000 hạt giống số không đổi), lấy mọi khóa câu hỏi/gợi ý thật sự
  xuất hiện; một mảnh là đoạn chữ cố định giữa hai chỗ trống của mẫu câu, trùng nhau chỉ tính một lần;
  mỗi đáp án chữ được đọc thành tiếng tính riêng một mảnh; chỉ tính tiếng Việt.
- Đoạn cố định của mẫu câu hỏi: 145 (từ 136 khóa). Đáp án chữ đọc riêng: 167. Từ điền vào chỗ trống
  (vật, ngày, hình, khối, việc làm…): 125. Số 0–100: 101. Từ dấu/ô trống do `spoken-question.ts` sinh
  (cộng, trừ, bằng, lớn hơn, bé hơn, mấy, bao nhiêu, xăng-ti-mét, giờ, phút, chấm hỏi, so sánh…với,
  dấu nào đúng, hay): 15. Gợi ý bậc 2–3: 213 đoạn cố định (từ 178 khóa). Phản hồi + gợi ý bậc 1:
  5 đoạn (chưa đúng thử lại, đồng hồ qua 12, cùng xem đáp án, nghe lại câu hỏi). Tên chặng được đọc lúc
  mở câu: 29.
- Cộng các nhóm là 800, trừ 22 mảnh trùng giữa các nhóm còn **778 mảnh** (749 nếu không đọc tên chặng).
  Đây là sàn, chưa phải số clip cuối: cùng một đoạn đứng đầu/giữa/cuối câu có thể cần bản đọc riêng vì
  ngữ điệu; 29 câu dẫn của chặng hiện chỉ hiện chữ, muốn đọc thêm thì cộng 29.
- Ghép mảnh rủi ro ngữ điệu đứt quãng; cần nghe thử 20 câu ghép trước khi chốt cách này.

### C3. Mười câu mẫu sẽ có giọng (đáp án đúng in đậm; còn lại là nhiễu)
1. "Bốn cộng ba bằng mấy?" **7** / 6 / 8 / 1.
2. "Chín trừ năm bằng mấy?" **4** / 5 / 3 / 14.
3. "Số nào lớn hơn: mười hai hay hai mươi mốt?" **21** / 12 / bằng nhau / 11.
4. "Đếm các ngôi sao. Có tất cả mấy ngôi sao?" (8 sao) **8** / 7 / 9 / 6.
5. "Ba mươi cộng hai mươi bằng mấy?" **50** / 32 / 5 / 60.
6. "Đồng hồ chỉ mấy giờ?" (kim ngắn số 3, kim dài số 12) **3 giờ** / 12 giờ / 6 giờ / 9 giờ.
7. "Hôm nay là thứ hai. Ngày mai là thứ mấy?" **thứ ba** / chủ nhật / thứ tư / thứ hai.
8. "Hình nào là hình tam giác?" **tam giác** / hình vuông / hình tròn / hình chữ nhật.
9. "Lan có 6 cái kẹo, cho bạn 2 cái. Lan còn mấy cái kẹo?" **4** / 8 / 3 / 2.
10. "Số liền sau của mười chín là số nào?" **20** / 18 / 29 / 10.

### C4. Dùng lại / mở mới
- Dùng lại: `src/grade1/question-aloud.ts` (chữ sẽ đọc), `src/levels/math1/math1-run-voice.ts`, đường ống clip tiếng Anh `tools/english-audio/` + bản đồ clip `src/english/content/audio-map.ts`.
- Mở mới: `tools/math1-audio/` (sinh clip + kiểm phủ), `public/math1-audio/`, `src/grade1/audio-map.ts`, phát clip thay giọng hệ thống trong `src/ui/kit/question-voice.ts`.

### C5. Chia PR
- PR1 (thấy được ngay): nghe thử 20 câu ghép mảnh trong 1 chặng Toán 1, bật/tắt so với giọng hệ thống.
- PR2: phủ toàn bộ mẫu câu + test kiểm phủ clip. PR3: gợi ý + phản hồi sai. PR4: bỏ phụ thuộc giọng hệ thống, giữ dự phòng.

### C6. Rủi ro & tín hiệu sớm
- Rủi ro: ngữ điệu ghép mảnh khó nghe; dòng dõi lessac của giọng ứng viên chưa có kết luận pháp lý (C1);
  dung lượng của ~778 clip làm nặng bản tải **[chưa kiểm dung lượng]**.
- Tín hiệu sớm: trẻ bấm nghe lại nhiều lần ở câu ghép dài, hoặc người lớn nghe thử không hiểu số đọc (mười lăm/mười năm, hai mươi mốt).

## So sánh & khuyến nghị

| Tiêu chí | A. Tiếng Việt 1 | B. Tiếng Việt 3 | C. Giọng Toán 1 |
|---|---|---|---|
| Giá trị cho trẻ hiện tại | Cao, nhưng trẻ chưa đọc được chữ trong game | Cao, khớp người chơi Toán 3 | Cao, mở khoá nội dung đã có |
| Phụ thuộc | Cần giọng đọc (C) | Không | Giấy phép + chất lượng ghép mảnh |
| Kích thước ước tính | Lớn nhất (nội dung + tranh) **[chưa kiểm]** | Lớn (ngân hàng đoạn/câu) **[chưa kiểm]** | Nhỏ nhất, dùng lại đường ống tiếng Anh |
| Rủi ro chính | Thứ tự âm/vần, tranh | Chất lượng đoạn tự viết | Ngữ điệu, pháp lý giọng |

**Khuyến nghị: làm C trước.** C nhỏ nhất, thấy kết quả ngay ở PR1, và là điều kiện tiên quyết để A dùng được
cho trẻ chưa biết đọc; đường ống clip + kiểm phủ của C dùng lại nguyên vẹn cho A sau này. Sau C, chọn A nếu
mục tiêu là trẻ lớp 1, B nếu mục tiêu là giữ chân người chơi lớp 3 hiện tại — quyết định đó cần chủ dự án chốt.
Việc đầu tiên của C không phải code: nghe thử giọng ứng viên và gỡ điểm pháp lý dòng dõi lessac ở C1.
