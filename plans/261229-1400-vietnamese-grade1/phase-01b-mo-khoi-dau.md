# Giai đoạn 1b (PR nhỏ, ngay sau PR 1): mã lưu, trần hằng ngày, tiến bộ phụ huynh

Ba thứ này phải có trước khi khối đầu mở cho bé: sao và câu đã làm có từ chặng 1, mã lưu lúc
đó sẽ làm mất sao Tiếng Việt, và Luyện tập hôm nay lấy mọi kỹ năng đã làm một lần mà không
có trần. PR này vào main xong mới mở khối đầu (chặng 1–4).

## Việc cần làm
- Mã lưu M3D12: thêm chỗ `viet1` theo mẫu chỗ `math1` của M3D11, chỉ ghi khi có sao Tiếng Việt;
  mã M3D11 trở xuống vẫn đọc, mã nhận là M3D12 mà không có sao Tiếng Việt là lỗi phiên bản.
  Vì chỉ ghi khi có sao, `save-code-v11.test.ts` không đổi; ca mới ở tệp mới.
- Luyện tập hôm nay: trần 5/15 câu Tiếng Việt, chỉ đụng kỹ năng Tiếng Việt nên
  `daily-planner-grade1-maths.test.ts` không đổi. Toán lớp 1 tối đa 7, tiếng Anh lấp phần còn
  lại (ít nhất 3); trần 3 câu tiếng Anh chỉ cho người chơi lớp 3.
- Tiến bộ phụ huynh: giữ đúng một nút `#grade1-maths-progress`, chữ trên nút vẫn chứa
  "Tiến bộ Toán"; hộp mở ra có thêm phần Tiếng Việt (khối qua mấy chặng, gần đây đúng bao
  nhiêu). Không thêm nút vào Cài đặt.

## Tiêu chí xong (đo bằng số)
- Mã M3D12 đi-về giữ đúng sao 24 chặng; mã M3D11 cũ nhập không mất gì; không sao Tiếng Việt
  thì mã ghi ra giống hệt mã cũ từng ký tự.
- Luyện tập hôm nay 14 ngày giả lập: mỗi ngày ≤ 5 câu Tiếng Việt, ≤ 7 câu Toán lớp 1, tiếng
  Anh ≥ 3, tổng đúng 15, 0 câu lặp hai ngày liền.
- Cài đặt trên iPad: vẫn cuộn ≤ 1 px như bài kiểm cũ; hộp tiến bộ có phần Toán và Tiếng Việt.
