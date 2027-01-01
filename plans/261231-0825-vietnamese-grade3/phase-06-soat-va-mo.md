# Đợt 6 — Soát chung

[plan.md](plan.md) · [bảng chặng](stages-and-questions.md) · [đối chiếu](coverage.md)

Các khối đã mở dần từ đợt 1 khi soát xong từng khối, nên đợt này chỉ còn soát
chung, không mở thêm gì.

## Việc soát

- Đọc soát mọi bảng như người ngoài, do Muse không viết bảng đó làm: câu hai
  đáp án, nút sai đoán được, chính tả hỏi bằng tai lọt vào, bài đọc giống bài
  sách hay đề thi, gợi ý nói ra đáp án.
- Chơi trọn mười tám chặng chạm thật, vi và en, ở 1194×810, 834×1170,
  1024×744, 704×786, 844×390, 412×839; đo thẻ mọi cửa sổ theo coverage.md.
- Bấm ngẫu nhiên như trẻ con trên bản dựng thử; nghi vấn nào cũng làm lại bằng
  tay hai lần trước khi ghi là lỗi.
- Kiểm phần chung: luyện hằng ngày không có câu đọc hiểu, trần Tiếng Việt
  đúng số chủ dự án chọn, sao/xu/mã lưu M3D13 đi một vòng, mục tiến bộ phụ
  huynh đủ năm khối mười tám chặng, lớp 1 không thấy gì mới.

## File sửa

Chỉ sửa bảng và câu chữ có điểm soát nặng; không thêm dạng mới, không sửa dòng
test cũ của phần chung, Toán và tiếng Anh nếu chưa hỏi.

## Lệnh kiểm

`npx vitest run src/viet3 src/learning src/ui/kit`; `npx tsc --noEmit`;
`npx biome check . --diagnostic-level=error`; trọn `npx vitest run` trước khi
báo xong.

## Điều kiện xong

Không còn điểm nặng chưa sửa; điểm nhẹ ghi rõ trong báo cáo để chủ dự án quyết.
Kế hoạch chuyển trạng thái xong, `updated` ghi mốc giờ ISO đầy đủ.

## Rủi ro

Soát chung phát hiện lỗi ở khối đã mở: sửa bảng tại chỗ, sao và ô nhớ của trẻ
giữ nguyên vì số chặng không đổi nghĩa.
