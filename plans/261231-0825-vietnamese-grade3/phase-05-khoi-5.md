# Đợt 5 — Khối 5 (chặng 17–18)

[plan.md](plan.md) · [bảng chặng](stages-and-questions.md) · [đối chiếu](coverage.md)

## Bảng viết trong đợt này

- Chặng 17: 18 truyện dài 200–250 chữ tự viết, mỗi bài 6 câu hỏi về chi tiết,
  trình tự, điều suy ra, bài học, ý chính.
- Chặng 18: ôn cả năm trộn kho chặng 1–17, không dạng mới, không kho mới;
  câu đọc trong ôn tập vẫn theo lượt hai bài × bốn câu khi vào chặng 18, và
  không góp vào luyện hằng ngày.

## File tạo và sửa

- Tạo: `src/viet3/stories-stage17.ts`, bộ sinh câu ôn tập và test bảng đi kèm.
- Sửa: danh sách chặng sẵn sàng đủ 18 chặng; bố cục bài dài theo lựa chọn của
  chủ dự án ở câu hỏi 2 của plan.md, kiểm lại ở 704×786, 844×390, 412×839.

## Test viết trước (đỏ)

Truyện đủ 200–250 chữ, mỗi bài 6 câu hỏi một đáp án, điều suy ra không chép
nguyên câu trong bài. Ôn tập: mọi dạng chặng 1–17 đều xuất hiện qua nhiều hạt
giống, một lượt 8 câu không trùng, không dạng mới lọt vào.

## Lệnh kiểm

`npx vitest run src/viet3`; chơi trọn hai chặng chạm thật vi/en ở 1194×810,
704×786, 844×390, 412×839; `npx tsc --noEmit`;
`npx biome check . --diagnostic-level=error`.

## Đọc soát và điều kiện mở khối

Một Muse không viết bảng đọc soát như người ngoài: bài học gượng, câu hỏi suy
ra có hai đáp án, truyện giống bài sách. Sửa hết điểm nặng mới mở khối 5.

## Rủi ro

Bài 250 chữ đọc hơn ba phút; wake lock của đợt 1 phải giữ màn hình sáng suốt
lượt, chưa kiểm trên iPad thật cho bản cài ra màn hình chính.
