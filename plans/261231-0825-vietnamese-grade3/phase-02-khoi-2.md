# Đợt 2 — Khối 2 (chặng 5–8)

[plan.md](plan.md) · [bảng chặng](stages-and-questions.md) · [đối chiếu](coverage.md)

## Bảng viết trong đợt này

- Chặng 5: 18 bài miêu tả 150–180 chữ tự viết, mỗi bài 6 câu hỏi.
- Chặng 6: 48 cặp từ có nghĩa trái ngược nhau, vốn từ người thân, nghề nghiệp,
  thành thị và nông thôn.
- Chặng 7: 48 câu so sánh — nhận ra, nối hai vế, chọn vế hợp lí.
- Chặng 8: 48 câu hỏi, câu khiến, câu cảm; dấu hai chấm bằng chỗ trống và nút
  chọn dấu sẵn có.

## File tạo và sửa

- Tạo: `src/viet3/descriptions-stage5.ts`, `src/viet3/opposites-stage6.ts`,
  `src/viet3/comparisons-stage7.ts`, `src/viet3/sentences-stage8.ts`, bộ sinh
  câu và test bảng đi kèm.
- Sửa: danh sách chặng sẵn sàng của đợt 1, trần luyện hằng ngày thêm chặng
  6–8 (chặng 5 không góp câu).

## Test viết trước (đỏ)

Đếm bảng và câu khác nhau từng bậc; mỗi câu đúng một đáp án; cặp trái ngược
không trùng và không tự trái với chính nó; vế so sánh sai không hợp lí theo cả
hai giọng; dấu hai chấm chỉ một chỗ đặt đúng; gợi ý không nói ra đáp án.

## Lệnh kiểm

`npx vitest run src/viet3`; chơi trọn bốn chặng chạm thật vi/en ở 1194×810 và
412×839; `npx tsc --noEmit`; `npx biome check . --diagnostic-level=error`.

## Đọc soát và điều kiện mở khối

Một Muse không viết bảng đọc soát như người ngoài: câu hai đáp án, nút sai
đoán được, bài miêu tả chép ý sách. Sửa hết điểm nặng mới mở khối 2. Xong khối
2 đủ nội dung cho đề thi thử cuối học kì 1 lớp 3 — việc để sau, không nằm
trong kế hoạch này.

## Rủi ro

Bài miêu tả dài hơn truyện chặng 1; đo lại thẻ bài dài ở 704×786 và 844×390
trước khi viết đủ 18 bài.
