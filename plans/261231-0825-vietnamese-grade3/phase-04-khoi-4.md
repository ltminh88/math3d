# Đợt 4 — Khối 4 (chặng 13–16)

[plan.md](plan.md) · [bảng chặng](stages-and-questions.md) · [đối chiếu](coverage.md)

## Đo trước khi viết bảng

- Thơ 80–100 chữ là 16–20 dòng ngắn, cao gần gấp đôi văn xuôi cùng số chữ:
  máy nằm ngang xếp hai cột khổ thơ. Đo thẻ thơ ở các cửa sổ trong coverage.md
  trước khi viết bảng chặng 13.
- Chặng 16 xếp 5 câu dài: 5 thẻ cộng 5 ô trống không vừa điện thoại. Dạng
  chạm câu theo thứ tự, số hiện trên thẻ, không có hàng ô trống. Đo ở 412×839
  và 844×390 trước khi viết bảng.

## Bảng viết trong đợt này

- Chặng 13: 18 bài thơ 80–100 chữ tự viết, mỗi bài 6 câu hỏi.
- Chặng 14: 64 từ về quê hương, thiên nhiên, Trái Đất.
- Chặng 15: 64 từ chính tả l/n, r/d/gi, hỏi/ngã; viết hoa tên người, tên địa lí.
- Chặng 16: 32 bộ câu xếp thành đoạn — kể việc, tả đồ vật, nêu cảm xúc.

## File tạo và sửa

- Tạo: `src/viet3/poems-stage13.ts`, `src/viet3/words-stage14.ts`,
  `src/viet3/spelling-stage15.ts`, `src/viet3/paragraphs-stage16.ts`,
  `src/levels/viet3/viet3-poem.css`, dạng chạm câu theo thứ tự trong
  `src/ui/kit/`, bộ sinh câu và test bảng đi kèm.
- Sửa: danh sách chặng sẵn sàng, trần luyện hằng ngày thêm chặng 14–15
  (chặng 13 và 16 không góp câu).

## Test viết trước (đỏ)

Thơ: đếm số tiếng mỗi dòng và vần cuối dòng theo khổ đã khai; mỗi bài 6 câu
hỏi một đáp án. Chính tả chỉ hỏi bằng chữ nhìn thấy, tên viết hoa đúng một
cách. Xếp đoạn: thứ tự đúng là duy nhất, câu lạc đề chỉ một câu, chạm lại câu
đã chọn thì bỏ chọn và số thứ tự dồn lại đúng.

## Lệnh kiểm

`npx vitest run src/viet3 src/ui/kit`; chơi trọn bốn chặng chạm thật vi/en ở
1194×810, 834×1170, 412×839, 844×390; `npx tsc --noEmit`;
`npx biome check . --diagnostic-level=error`.

## Đọc soát và điều kiện mở khối

Một Muse không viết bảng đọc soát như người ngoài: vần thơ gượng, chính tả hỏi
bằng tai lọt vào, đoạn xếp được hai thứ tự. Sửa hết điểm nặng mới mở khối 4.

## Rủi ro

Hai cột khổ thơ trên máy nằm ngang làm dòng thơ ngắn lại; khổ dài nhất phải đo
trước, không hạ chữ dưới mức tối thiểu của coverage.md.
