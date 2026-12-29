# Giai đoạn 1 (PR 1): nền tách tiếng, thẻ ghép, nút môn thứ ba, chặng 1–4

Chơi trọn ít nhất 4 chặng ngay ở PR đầu. Song song được: vẽ hình mới (tối đa 40 cả kế hoạch).

## Việc cần làm
- Nút môn thứ ba "Tiếng Việt" cạnh "Tiếng Anh" và "Toán" trên trang người chơi lớp 1; mở chặng
  theo luật Toán lớp 1 (chặng đầu mỗi khối mở sẵn, một sao mở chặng sau). Một lượt 8 câu; sao,
  xu, chơi lại theo luật Toán lớp 1; mốc nhanh 4 giây + 1,5 giây/tiếng phải đọc.
- Bảng thứ tự học âm đầu, vần, thanh theo Bài 1–79 và chủ đề tập hai; mỗi chặng một mốc "đã học
  tới đây". Chỉ thứ tự và tên bài, không chép nội dung sách. Viết i/y thống nhất: kì, kĩ.
- Hàm tách tiếng: chuẩn hoá NFC, tách dấu thanh (ngang không dấu; huyền, sắc, hỏi, ngã, nặng),
  âm đầu khớp dài nhất trong {ngh, ng, nh, ch, kh, gh, gi, ph, qu, th, tr, b, c, d, đ, g, h, k,
  l, m, n, p, r, s, t, v, x}, phần còn lại là vần; âm đầu trống được phép (an, êm).
- Ngoại lệ ghi cứng, bài thử riêng từng trường hợp: giếng = gi + iêng (Bài 63, không phải "êng"),
  giường = gi + ường, gia = gi + a, gì = gi + i; quyển/quyết = qu + uyên/uyêt (Bài 79, không
  phải "qu + yên"), quả = qu + a, quê = qu + ê, quốc = qu + ôc; k/gh/ngh chỉ trước e, ê, i,
  c/g/ng trước nguyên âm còn lại; iê/yê/ia (tiên, yên, tía); ua/ưa, uô/ươ, oa/oe/uê/uy;
  y là vần (kì) khác y âm đầu (y tá); tiếng vay mượn có gạch nối không vào kho.
- Tiếng có âm cuối c, ch, p, t chỉ mang dấu sắc hoặc nặng — kho và đáp án nhiễu đều theo luật
  này, bài thử chặn tiếng như "sảch" hay "hộ".
- Bài thử đơn vị: mọi tiếng bé thấy/nghe (đề, tên tranh, đáp án đúng, đáp án nhiễu) tách được và
  cả ba phần đã học tới chặng của câu; tiếng lạ hoặc chưa học làm bài thử đỏ.
- Dạng trả lời mới duy nhất: ghép âm đầu + vần + dấu bằng ba thẻ chạm (đánh vần là kĩ năng cốt
  lõi, nút chọn sẵn chỉ luyện nhận diện). Còn lại dùng lại thẻ, nút chọn, xếp thẻ, nối Toán lớp 1.
- Giọng đọc: giọng tiếng Việt có sẵn của máy; không có thì dạng nghe không ra. Loa chỉ đọc đề.
  Bảng chữ gửi cho giọng đọc: b "bờ", c "cờ", d "dờ", đ "đờ", g "gờ", h "hờ", k "cờ", l "lờ",
  m "mờ", n "nờ", p "pờ", r "rờ", s "sờ", t "tờ", v "vờ", x "xờ", ch "chờ", gh "gờ", gi "dờ",
  kh "khờ", ng/ngh "ngờ", nh "nhờ", ph "phờ", th "thờ", tr "trờ"; nguyên âm và vần gửi nguyên
  dạng; dấu gửi tên dấu. Không gửi chữ cái rời ở dạng hỏi tên chữ (bê, xê) — máy đọc sai và
  phân biệt tên chữ/âm là việc lớp 2.
- Không hỏi bằng tai: tr/ch, s/x, r/d/gi, v/d/gi, l/n, hỏi/ngã, mọi cặp chỉ khác âm cuối,
  iê/i, uô/u, ươ/ư trước m, p, i, u. Kho chặng 1–4 theo `stages-and-questions.md`.

## Bài kiểm cũ phải đổi khi có môn thứ ba (nội dung mới để chủ dự án duyệt)
- `src/ui/english/home-subject-tabs.test.ts` dòng 16: `'english' | 'maths'` thành
  `'english' | 'maths' | 'vietnamese'`; dòng 31–37: "two subjects" thành ba môn, điều kiện hiện
  nút theo môn sẵn sàng; dòng 53: `['Tiếng Anh', 'Toán', 'Tiếng Việt']`; dòng 54:
  `['true', 'false', 'false']`; dòng 67: `['false', 'true', 'false']`; dòng 71–74: thêm
  `tabs()[2]` gọi `chosen` với `'vietnamese'`.
- `src/ui/english/home-subject-pages.test.ts` dòng 34: kiểu môn thêm `'vietnamese'`; thêm ca
  trang Tiếng Việt (tiêu đề, khối đầu, thẻ đầu) cạnh dòng 46 và 55–56.
- `tests/e2e/grade1-maths-beside-english.spec.ts` dòng 65, 67, 126 và
  `tests/e2e/grade1-maths-open-stages.spec.ts` dòng 116: số nút môn và dòng ghi chú khoá đổi
  theo ba môn; người chơi lớp 3 vẫn 0 nút.
- `src/learning/daily-planner-grade1-maths.test.ts` dòng 115, 127, 154, 168: thêm trần
  Tiếng Việt 5/15 cạnh trần Toán lớp 1 là 7 (giai đoạn 6).
- `src/store/save-code-v11.test.ts` dòng 112–125: thêm bộ M3D12 với chỗ `viet1` theo mẫu M3D11
  (giai đoạn 6); mã không sao Tiếng Việt vẫn ghi đúng mã cũ.
- `tests/e2e/grade1-maths-progress-settings.spec.ts` dòng 14 và
  `tests/e2e/practice-grade1-clock-and-progress.spec.ts` dòng 301: thêm nút tiến bộ Tiếng Việt
  cạnh `#grade1-maths-progress` trong Cài đặt.

## Tiêu chí xong (đo bằng số)
- 4 chặng, mỗi chặng ≥ 48 câu bậc 1 và ≥ 48 câu bậc 2–3 khác tiếng/câu/điều được hỏi; lượt
  8 câu không trùng, lượt sau không gặp lại câu trước — 200 lượt/chặng, 0 vi phạm.
- Bài thử tách tiếng phủ 100% tiếng trong kho kể cả đáp án nhiễu; ≥ 24 ca ngoại lệ có tên riêng.
- Tắt giọng tiếng Việt: mỗi chặng vẫn ≥ 96 câu; quét 10 000 câu: 0 tiếng chưa học, 0 câu hai
  đáp án đúng, 0 gợi ý chứa đáp án, 0 câu nghe có cặp đáp án vùng miền đọc giống nhau.
