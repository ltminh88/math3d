# Giai đoạn 1 (PR 1): nền tách tiếng, thẻ ghép, nút môn thứ ba, chặng 1–4 đóng

Chặng 1–4 viết xong nhưng ở trạng thái đóng; khối đầu chỉ mở khi PR nhỏ (phase-01b) đã vào
main, vì mã lưu, trần luyện tập hôm nay và tiến bộ phụ huynh phải có trước. Song song được:
vẽ hình mới (36 phân bổ + 4 dự phòng).

## Việc cần làm
- Nút môn thứ ba "Tiếng Việt" cạnh "Tiếng Anh" và "Toán" trên trang người chơi lớp 1; mở chặng
  theo luật Toán lớp 1 (chặng đầu mỗi khối mở sẵn, một sao mở chặng sau). Một lượt 8 câu; sao,
  xu, chơi lại theo luật Toán lớp 1; hai mốc thời gian 8 giây/3 giây cộng 1,5 giây/tiếng phải đọc.
- Bảng thứ tự học âm đầu, vần, thanh theo Bài 1–79 và chủ đề tập hai; mỗi chặng một mốc "đã học
  tới đây". Chỉ thứ tự và tên bài, không chép nội dung sách. Viết i/y thống nhất: kì, kĩ.
- Hàm tách tiếng: chuẩn hoá NFC, tách dấu thanh (ngang không dấu; huyền, sắc, hỏi, ngã, nặng),
  âm đầu khớp dài nhất trong {ngh, ng, nh, ch, kh, gh, gi, ph, qu, th, tr, b, c, d, đ, g, h, k,
  l, m, n, p, r, s, t, v, x}, phần còn lại là vần; âm đầu trống được phép (an, êm).
- Ngoại lệ ghi cứng, bài thử riêng từng trường hợp: giếng = gi + iêng (Bài 63, không phải "êng"),
  giường = gi + ường, gia = gi + a, gì = gi + i; quyển/quyết = qu + uyên/uyêt (Bài 79, không
  phải "qu + yên"), quả = qu + a, quê = qu + ê, quốc = qu + ôc; k/gh/ngh chỉ trước e, ê, i,
  c/g/ng trước nguyên âm còn lại; iê/yê/ia (tiên, yên, tía); ua/ưa, uô/ươ, oa/oe/uê/uy;
  y là vần, không bao giờ là âm đầu (kì, y tá, quý = qu + y); tiếng vay mượn có gạch nối không vào kho.
- Tiếng có âm cuối c, ch, p, t chỉ mang dấu sắc hoặc nặng — kho và đáp án nhiễu đều theo luật
  này, bài thử chặn tiếng như "sảch" hay "hồp".
- Bài thử đơn vị: mọi tiếng bé thấy/nghe (đề, tên tranh, đáp án đúng, đáp án nhiễu) tách được và
  cả ba phần đã học tới chặng của câu; tiếng lạ hoặc chưa học làm bài thử đỏ.
- Dạng trả lời mới duy nhất: ghép âm đầu + vần + dấu bằng ba thẻ chạm (đánh vần là kĩ năng cốt
  lõi, nút chọn sẵn chỉ luyện nhận diện). Còn lại dùng lại thẻ, nút chọn, xếp thẻ, nối Toán lớp 1.
- Giọng đọc: giọng tiếng Việt có sẵn của máy; không có thì dạng nghe không ra. Loa chỉ đọc đề.
  Bảng chữ gửi cho giọng đọc: b "bờ", c "cờ", d "dờ", đ "đờ", g "gờ", h "hờ", k "cờ", l "lờ",
  m "mờ", n "nờ", p "pờ", r "rờ", s "sờ", t "tờ", v "vờ", x "xờ", ch "chờ", gh "gờ", gi "dờ",
  kh "khờ", ng/ngh "ngờ", nh "nhờ", ph "phờ", qu "quờ", th "thờ", tr "trờ"; nguyên âm và vần gửi nguyên
  dạng; dấu gửi tên dấu. Không gửi chữ cái rời ở dạng hỏi tên chữ (bê, xê) — máy đọc sai và
  phân biệt tên chữ/âm là việc lớp 2.
- Không hỏi bằng tai: tr/ch, s/x, r/d/gi, v/d/gi, l/n, hỏi/ngã, c/k, g/gh, ng/ngh (cùng đọc
  "cờ", "gờ", "ngờ"), mọi cặp chỉ khác âm cuối,
  iê/i, uô/u, ươ/ư trước m, p, i, u. Kho chặng 1–4 theo `stages-and-questions.md`.

## Bài kiểm cũ: chỉ ba dòng cần xin phép, khi khối đầu mở thật
- `src/ui/english/home-subject-tabs.test.ts` dòng 53 thành `['Tiếng Anh', 'Toán', 'Tiếng Việt']`,
  dòng 54 thành `['true', 'false', 'false']`, dòng 67 thành `['false', 'true', 'false']`.
- Thiết kế để dòng khác không đổi: `twoSubjects()` giữ nguyên, thanh nút môn chỉ hiện khi Toán
  đã có chặng mở, nút thứ ba chỉ thêm vào thanh khi có chặng Tiếng Việt mở; M3D12 chỉ ghi khi
  có sao Tiếng Việt; trần 5 câu chỉ đụng kỹ năng Tiếng Việt; phụ huynh giữ một nút
  `#grade1-maths-progress` chữ chứa "Tiến bộ Toán", hộp mở ra thêm phần Tiếng Việt, không thêm
  nút vào Cài đặt. Ca mới viết vào tệp mới, không viết thêm vào tệp cũ.

## Tiêu chí xong (đo bằng số)
- 4 chặng đóng, mỗi chặng ≥ 48 câu bậc 1 và ≥ 48 câu bậc 2–3 khác tiếng/câu/điều được hỏi;
  lượt 8 câu không trùng, lượt sau không gặp lại câu trước — 200 lượt/chặng, 0 vi phạm.
- Ba nút môn đứng trọn một hàng ở 320×568 và 568×320, mỗi nút cao ≥ 44 px, chữ không bị cắt,
  cả tiếng Việt lẫn tiếng Anh.
- Bài thử tách tiếng phủ 100% tiếng trong kho kể cả đáp án nhiễu; ≥ 24 ca ngoại lệ có tên riêng.
- Tắt giọng tiếng Việt: mỗi chặng vẫn ≥ 96 câu; quét 10 000 câu: 0 tiếng chưa học, 0 câu hai
  đáp án đúng, 0 gợi ý chứa đáp án, 0 câu nghe có cặp đáp án vùng miền đọc giống nhau.
