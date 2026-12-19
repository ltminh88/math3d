# Bảng +30% bài tự viết theo từng phần sách Look 1 Extra (chỉ số đếm)

Ngày 19/12/2026 · reviewer đếm trên máy (Q147 = a) · đo trên main `2d66669e` (sau PR #356).
Chỉ có số, mã chặng và tên phần; không có chữ sách.

## Cách đếm
- **N**: số bài trong gói làm từ phần sách đó, tính trên N gốc (tổng 1 229). Theo Q156 = a, mục tiêu giữ như đã giao, không tính lại sau khi bỏ hay thêm bài trong gói.
- **Mục tiêu**: làm tròn lên 0,3 × N. Tổng 395 bài.
- **Bài tự viết được tính**: bài tự viết của chặng, sau khi loại theo các luật đã chốt:
  - Q153: bài trùng câu mà máy sinh của chặng đó tạo ra; bảng câu hay bài đọc chỉ bị loại khi mọi câu đều là câu máy sinh. Không viết các dạng chọn chữ cái đầu, đánh vần, bảng từ, tìm chữ.
  - Q155: bài đúng/sai chỉ khác câu máy sinh ở khung câu.
  - Q157: bài có vật trong hình hoặc vật nêu trong câu không thuộc từ của phần sách (hay của Unit chặng đó dạy).
- Câu máy sinh được dò bằng 800 hạt × 3 bậc cho mỗi ô trong kịch bản chặng; các câu viết lại ở vòng sửa cuối (PR #356) được dò thêm bằng 5 000 hạt.

## Kết quả
- **390 / 395 bài** được tính, bằng 31,7% của N gốc 1 229.
- 54/57 chặng đạt; 9 chặng dư 1 bài.
- 3 chặng thiếu (1, 2, 16; tổng 14 bài): kịch bản của ba chặng này không có ô bài kiểu câu, nên theo Q153 = a không viết thêm và báo đúng số thật.
- Gói LOOK Extra hiện có 1 100 bài (dựng từ 1 240 bài của sách, bỏ các bài trùng câu đã có và các bài lộ chữ, theo Q156 = a).

| Chặng | Phần sách | N | Mục tiêu | Bài tự viết được tính | Đạt? |
|---|---|---|---|---|---|
| 1 | Starter · 1&2 | 20 | 6 | 0 | thiếu 6 (không có ô bài kiểu câu) |
| 2 | Starter · 3&4 | 9 | 3 | 0 | thiếu 3 (không có ô bài kiểu câu) |
| 3 | U1 · 1&2 | 24 | 8 | 8 | đạt |
| 4 | U1 · 3&4 | 19 | 6 | 6 | đạt |
| 5 | U1 · 5&6 | 20 | 6 | 6 | đạt |
| 6 | U1 · 7 & ôn | 54 | 17 | 17 | đạt |
| 7 | U2 · 1&2 | 23 | 7 | 7 | đạt |
| 8 | U2 · 3&4 | 18 | 6 | 6 | đạt |
| 9 | U2 · 5&6 | 16 | 5 | 6 | đạt |
| 10 | U2 · 7 & ôn | 23 | 7 | 7 | đạt |
| 11 | Ôn U1&2 | 25 | 8 | 8 | đạt |
| 12 | U3 · 1&2 | 26 | 8 | 8 | đạt |
| 13 | U3 · 3&4 | 17 | 6 | 6 | đạt |
| 14 | U3 · 5&6 | 19 | 6 | 7 | đạt |
| 15 | U3 · 7 & ôn | 22 | 7 | 7 | đạt |
| 16 | U4 · 1&2 | 16 | 5 | 0 | thiếu 5 (không có ô bài kiểu câu) |
| 17 | U4 · 3&4 | 17 | 6 | 6 | đạt |
| 18 | U4 · 5&6 | 18 | 6 | 6 | đạt |
| 19 | U4 · 7 & ôn | 24 | 8 | 9 | đạt |
| 20 | Reading Extra 1 | 20 | 6 | 7 | đạt |
| 21 | U5 · 1&2 | 41 | 13 | 13 | đạt |
| 22 | U5 · 3&4 | 16 | 5 | 5 | đạt |
| 23 | U5 · 5&6 | 36 | 11 | 11 | đạt |
| 24 | U5 · 7 & ôn | 22 | 7 | 7 | đạt |
| 25 | U6 · 1&2 | 15 | 5 | 6 | đạt |
| 26 | U6 · 3&4 | 17 | 6 | 6 | đạt |
| 27 | U6 · 5&6 | 8 | 3 | 3 | đạt |
| 28 | U6 · 7 & ôn | 23 | 7 | 7 | đạt |
| 29 | Ôn U5&6 | 19 | 6 | 7 | đạt |
| 30 | U7 · 1&2 | 37 | 12 | 12 | đạt |
| 31 | U7 · 3&4 | 33 | 10 | 10 | đạt |
| 32 | U7 · 5&6 | 35 | 11 | 11 | đạt |
| 33 | U7 · 7 & ôn | 21 | 7 | 7 | đạt |
| 34 | U8 · 1&2 | 26 | 8 | 9 | đạt |
| 35 | U8 · 3&4 | 13 | 4 | 4 | đạt |
| 36 | U8 · 5&6 | 16 | 5 | 6 | đạt |
| 37 | U8 · 7 & ôn | 16 | 5 | 6 | đạt |
| 38 | Reading Extra 2 | 16 | 5 | 5 | đạt |
| 39 | U9 · 1&2 | 32 | 10 | 10 | đạt |
| 40 | U9 · 3&4 | 24 | 8 | 8 | đạt |
| 41 | U9 · 5&6 | 27 | 9 | 9 | đạt |
| 42 | U9 · 7 & ôn | 12 | 4 | 4 | đạt |
| 43 | U10 · 1&2 | 21 | 7 | 7 | đạt |
| 44 | U10 · 3&4 | 34 | 11 | 11 | đạt |
| 45 | U10 · 5&6 | 39 | 12 | 12 | đạt |
| 46 | U10 · 7 & ôn | 15 | 5 | 5 | đạt |
| 47 | Ôn U9&10 | 17 | 6 | 6 | đạt |
| 48 | U11 · 1&2 | 15 | 5 | 5 | đạt |
| 49 | U11 · 3&4 | 21 | 7 | 7 | đạt |
| 50 | U11 · 5&6 | 17 | 6 | 6 | đạt |
| 51 | U11 · 7 & ôn | 11 | 4 | 4 | đạt |
| 52 | U12 · 1&2 | 14 | 5 | 5 | đạt |
| 53 | U12 · 3&4 | 19 | 6 | 6 | đạt |
| 54 | U12 · 5&6 | 29 | 9 | 9 | đạt |
| 55 | U12 · 7 & ôn | 20 | 6 | 6 | đạt |
| 56 | Reading Extra 3 | 7 | 3 | 3 | đạt |
| 57 | Bonus School Trip | 15 | 5 | 5 | đạt |
| **Tổng** | | **1229** | **395** | **390** | 3 chặng thiếu, 14 bài |
