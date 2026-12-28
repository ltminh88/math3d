# Phase 6: Khối 3 và 4, số đến 100 (chuyến 2, chặng 13–21)

## Context links
[plan.md](plan.md) · [bảng 29 chặng](stages-and-questions.md) · `src/numbers/` · `src/arithmetic/column-calc-scene-types.ts`

## Overview
Ưu tiên vừa. Trạng thái: in-progress (chặng 13–17 xong 28/12, chặng 18–21 xong 29/12, còn chờ mở khối 4). Lớp học tới phần này từ đầu học kỳ hai, nên làm ngay sau chuyến 1.

## Key Insights
- Phép tính cột dọc, bó chục và que lẻ, so sánh, xếp thứ tự đã có trong game cho lớp 3: chuyến này chủ yếu là đặt trần 100 và bỏ mọi phép phải nhớ hay vay.
- Đọc số có bẫy tiếng Việt: 15 "mười lăm", 21 "hai mươi mốt", 24 "hai mươi tư", 55 "năm mươi lăm". Game đã có bộ đọc số, chỉ cần test riêng cho 0–100.

## Requirements
- Cộng: tổng từng cột ≤ 9. Trừ: chữ số trên ≥ chữ số dưới ở từng cột. Không ngoại lệ.
- Bảng số 1–100 hiện một mảnh tối đa 4 hàng, 5 cột trên điện thoại, 5 hàng, 10 cột trên iPad.
- Bài toán một bước dùng số hợp đời thường: tuổi, số bạn trong lớp, số trang, số quả trong vườn.

## Architecture
`src/grade1/to-one-hundred/`. Hình mới: bó mười que và que lẻ (chạm để đếm bó trước, que sau), mảnh bảng số. Phép tính cột dọc dùng lại nguyên hình cũ.

## Related code files
- Tạo: `src/grade1/to-one-hundred/*.ts`, `src/grade1/pictures/bundles-of-ten.ts`, `src/grade1/pictures/hundred-chart.ts`, test.
- Sửa: danh mục và sơ đồ chặng của `math1`.

## Implementation Steps
1. Test đỏ duyệt 500 hạt giống: không phép nào nhớ hay vay, số trong 0–100.
2. Chặng 13–17, rồi chặng 18–21 (muse-88), mỗi khối một thư mục con.
3. Đo, đọc câu, soát độc lập, xin phép lên trang thật như phase 5.

## Todo list
- [x] Bó chục, que lẻ
- [x] Bảng số
- [x] Chặng 13–17
- [x] Chặng 18–21
- [x] Đo, đọc câu, soát
- [ ] Mở khối 4 cho bé

## Success Criteria
Không câu nào phải nhớ hay vay trong 5 000 câu sinh thử. Mỗi chặng ít nhất 48 câu khác nhau ở bậc 1.

## Risk Assessment
Đặt tính gõ từng hàng là cách làm của lớp 3: bậc 1 chỉ gõ kết quả hai ô, có hình bó chục bên cạnh.

## Security Considerations
Không có dữ liệu cá nhân.

## Next steps
Phase 7.
