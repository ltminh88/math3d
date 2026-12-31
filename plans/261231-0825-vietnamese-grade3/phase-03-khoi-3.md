# Đợt 3 — Khối 3 (chặng 9–12)

[plan.md](plan.md) · [bảng chặng](stages-and-questions.md) · [đối chiếu](coverage.md)

## Bảng viết trong đợt này

- Chặng 9: 18 bài thông tin 120–150 chữ tự viết, có giờ giấc, bảng, số liệu,
  mỗi bài 6 câu hỏi.
- Chặng 10: 48 cặp từ có nghĩa giống nhau.
- Chặng 11: 48 câu hỏi Khi nào? Ở đâu? Bằng gì? Để làm gì?
- Chặng 12: 48 đoạn ngắn đối thoại cho dấu gạch ngang và dấu ngoặc kép.

## File tạo và sửa

- Tạo: `src/viet3/information-stage9.ts`, `src/viet3/synonyms-stage10.ts`,
  `src/viet3/questions-stage11.ts`, `src/viet3/dialogue-stage12.ts`, bộ sinh
  câu và test bảng đi kèm.
- Sửa: danh sách chặng sẵn sàng, trần luyện hằng ngày thêm chặng 10–12
  (chặng 9 không góp câu).

## Test viết trước (đỏ)

Số liệu trong bài khớp câu hỏi và chỉ một nút đúng; cặp nghĩa giống nhau thay
vào câu giữ nguyên nghĩa, nút sai đổi nghĩa; bộ phận trả lời câu hỏi chỉ một
chỗ trong câu; dấu gạch ngang và ngoặc kép chỉ một cách đặt đúng; đếm câu
khác nhau từng bậc.

## Lệnh kiểm

`npx vitest run src/viet3`; chơi trọn bốn chặng chạm thật vi/en ở 1194×810 và
412×839; `npx tsc --noEmit`; `npx biome check . --diagnostic-level=error`.

## Đọc soát và điều kiện mở khối

Một Muse không viết bảng đọc soát như người ngoài, riêng số liệu và giờ giấc
đối chiếu từng bài. Sửa hết điểm nặng mới mở khối 3.

## Rủi ro

Bảng số liệu trong bài thông tin dễ làm thẻ cao quá khung; đo bài có bảng ở
704×786 trước khi viết đủ 18 bài.
