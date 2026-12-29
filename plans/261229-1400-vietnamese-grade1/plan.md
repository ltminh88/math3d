---
title: "Tiếng Việt lớp 1: đọc cùng trường"
description: "24 chặng ôn âm, vần rồi đọc câu, đoạn theo thứ tự Tiếng Việt 1 Kết nối tri thức; mọi từ, câu, đoạn tự viết"
status: in-progress
priority: P2
branch: muse-min/vietnamese-grade1-base
tags: [vietnamese, grade1, reading]
created: 2026-12-29
---

# Tiếng Việt lớp 1

Cuối tháng 12 người chơi lớp 1 đã học xong chữ cái và phần lớn vần; giữa tháng 1 trường chuyển sang đọc câu, đoạn.
Phần này đi cùng nhịp: 4 chặng ôn âm, 8 ôn vần, 8 đọc câu theo chủ đề, 3 đọc đoạn, 1 ôn cuối năm. Chỉ lấy **thứ
tự** âm, vần, chủ đề, tên bài từ mục lục công khai; mọi từ, câu, đoạn tự viết. Tên chặng tự đặt; tên chủ đề sách
chỉ ở cột đối chiếu. Nguồn thứ tự: [phân phối chương trình Tiếng Việt
1](https://VnDoc.com/phan-phoi-chuong-trinh-lop-1-sach-ket-noi-tri-thuc-voi-cuoc-song-day-du-cac-mon-204376), [bảng
âm vần](https://ilo.edu.vn/bang-am-van-lop-1.htm), [mục lục tập
hai](https://timdapan.com/sach-giao-khoa/tieng-viet-1-tap-hai-sach-giao-vien). Danh sách vần khó ở các bài ôn tập
tập hai chưa kiểm đủ — ghi "chưa kiểm" ở chặng 12. Cách viết i/y thống nhất theo bộ sách: **kì, kĩ** (như "Thiên
nhiên kì thú").

## Chỗ đứng trong game
- Người chơi lớp 1 mở môn ở nút môn thứ ba **"Tiếng Việt"** cạnh "Tiếng Anh" và "Toán" trên trang của mình; người
  chơi lớp 3 không thấy nút này. Mở chặng theo luật Toán lớp 1: chặng đầu mỗi khối mở sẵn, một sao ở chặng trước mở
  chặng sau trong khối, chặng đã có sao luôn mở.
- Một lượt **8 câu** như Toán lớp 1; sao, xu, chơi lại theo luật Toán lớp 1, không thêm kinh tế
  mới. Thời gian theo hai mốc sẵn có: dưới 8 giây thì lên hộp, dưới 3 giây là "nhanh", cả hai mốc
  cộng **1,5 giây cho mỗi tiếng phải đọc** (40 tiếng/phút là đầu dưới tốc độ đọc cuối lớp 1;
  [nguồn](https://ilo.edu.vn/tap-doc-lop-1.htm)); sao không tính theo thời gian.
- Mã lưu, trần luyện tập hôm nay và tiến bộ phụ huynh làm ở PR nhỏ ngay sau PR 1, trước khi khối
  đầu mở cho bé (chặng 1–4 ở PR 1 đóng). Mã M3D12 thêm chỗ `viet1` theo mẫu `math1`, chỉ ghi khi có
  sao Tiếng Việt. Luyện tập hôm nay: Toán tối đa 7, Tiếng Việt tối đa **5/15**, tiếng Anh lấp phần
  còn lại nên còn ít nhất 3 (lớp 1 không có trần tiếng Anh; trần 3 chỉ cho lớp 3). Bài kiểm cũ chỉ
  ba dòng cần xin phép khi khối đầu mở thật: `home-subject-tabs.test.ts` dòng 53, 54, 67.

## Luật chung (áp cho mọi chặng)
1. **Chỉ dùng tiếng đã học tới chặng đó** — mọi tiếng bé nhìn thấy hay nghe thấy: đề, tên tranh, đáp án đúng và
  **cả đáp án nhiễu**. Mỗi tiếng tách âm đầu + vần + thanh, cả ba phần đã học ở chặng đó hoặc trước; bài thử đơn vị
  tách mọi tiếng trong kho và chặn câu vi phạm. Cách tách và ngoại lệ (gi, qu, k/c, gh/g, ngh/ng, iê/yê/ia…) ở
  phase-01.
2. **Không hỏi bằng tai** chỗ vùng miền đọc giống nhau: tr/ch, s/x, r/d/gi, v/d/gi, l/n, hỏi/ngã, mọi cặp chỉ khác
  nhau ở âm cuối (n/ng, c/t, ch/t…), và iê/i, uô/u, ươ/ư trước m, p, i, u. Dạng nghe chỉ có các đáp án khác nhau rõ
  ở mọi miền. Hỏi bằng chữ khi có luật viết rõ (c/k, g/gh, ng/ngh) hoặc tranh chỉ đúng một từ. Mỗi câu đúng một đáp
  án, cả giọng Bắc lẫn Nam.
3. **Giọng đọc** dùng giọng tiếng Việt có sẵn của máy như Toán lớp 1; máy không có giọng thì dạng phải nghe mới làm
  được không đưa ra, mỗi chặng vẫn đủ câu. Loa chỉ đọc đề, không đọc đáp án; gợi ý không chứa đáp án. Chữ cái và
  vần gửi cho giọng đọc theo bảng ở phase-01 (b đọc "bờ", không phải "bê"); dạng nào máy có thể đọc sai thì không
  gửi chữ cái rời.
4. **Đủ khác nhau:** mỗi chặng ít nhất 48 câu khác nhau ở bậc 1 và 48 câu ở bậc 2–3 cộng lại; "khác" là khác tiếng,
  khác câu hoặc khác điều được hỏi — chỉ đổi đáp án nhiễu hay màu hình không tính. Một lượt 8 câu không trùng; lượt
  sau không gặp lại câu lượt trước.
5. **Đáp án nhiễu là lỗi trẻ hay mắc:** chữ dễ lẫn b/d, p/q (chỉ từ chặng đã học p, q); vần gần nhau; thiếu dấu,
  sai dấu; không dùng từ vô can, và nhiễu cũng phải là tiếng đã học. Câu chuyện có thật, tự nhiên với trẻ sáu tuổi;
  tên người tự đặt, không trùng tên người chơi.
6. **Tranh, tối đa 40 hình vẽ mới cho cả kế hoạch.** Bỏ loại từ đứng trước (con, quả, cái, chiếc, bông, cây…) thì
  kho hiện có **271 tên tranh** một–hai tiếng dùng được (116 một tiếng, 155 hai tiếng; 294 cặp tên–tranh), trong đó
  **35 hình hành động** (34 tên: chạy, bơi, hát, đọc sách…). Theo vần tiếng cuối: nguyên âm đơn/ia/ua/ưa 75, Bài
  31–37: 29, 38–44: 56, 46–56: 34, 57–61: 34, 62–73: 30, 74–79: 11, vần khó: 2; 40/115 vần chưa có tên tranh chứa
  vần ở tiếng cuối. Cảnh ghép từ hai, ba hình đã có; câu viết theo hình đang có, không ghép được thì chỉ có chữ. 36 hình mới đã phân bổ theo chặng trong `stages-and-questions.md`, cộng 4 hình dự phòng.
7. **Màn hình** dùng lại thẻ câu hỏi, nút chọn, xếp thẻ, nối của Toán lớp 1. Dạng trả lời mới duy nhất thật sự cần
  là **ghép âm đầu + vần + dấu** (chạm ba thẻ), vì đó là kĩ năng đánh vần cốt lõi mà nút chọn sẵn không luyện được;
  nêu riêng ở phase-01.
## Chia PR (7 PR; khối đầu chỉ mở sau PR nhỏ)

| PR | Nội dung | Song song được với |
|---|---|---|
| 1 | Nền tách tiếng + kiểm luật + thẻ ghép + nút môn thứ ba + chặng 1–4 ở trạng thái đóng | vẽ hình mới |
| 1b | PR nhỏ: mã lưu M3D12 + trần 5 câu luyện tập hôm nay + tiến bộ phụ huynh; xong mới mở khối đầu | PR 2 (kho câu) |
| 2 | Chặng 5–8 (vần -n/-m, -i/-y/-o/-u, -c/-t/-p, -nh/-ch/-ng) | PR 3 (kho câu), tranh |
| 3 | Chặng 9–12 (iê/yê/uô/ươ, oa/oe/uê/uy, ôn vần khó) + hình mới phần vần | PR 2 (kho câu) |
| 4 | Chặng 13–16 (câu theo chủ đề 1–4, cảnh ghép hình có sẵn) | PR 5 (kho câu) |
| 5 | Chặng 17–20 (câu, truyện ngắn theo chủ đề 5–8) | PR 4 (kho câu) |
| 6 | Chặng 21–24 (đoạn, đọc hiểu, ôn cuối năm) | — |
## Hai câu cần chủ dự án chọn

1. Chia 15 câu luyện tập hôm nay: **đã chốt** Toán tối đa 7, Tiếng Việt tối đa 5, tiếng Anh
  phần còn lại (ít nhất 3) — giữ nguyên trần Toán đang chạy, tiếng Anh không bị cắt xuống
  dưới 3.
2. Mở cho bé: **đã chốt mở dần từng khối** khi soát xong. Lớp đang ở gần cuối tập một (bài
  79–83), khối 1–3 là ôn lại âm và vần đã học, còn câu và đoạn là việc của học kì 2, nên mở
  từng khối đúng nhịp ở trường thay vì chờ đủ cả môn.
