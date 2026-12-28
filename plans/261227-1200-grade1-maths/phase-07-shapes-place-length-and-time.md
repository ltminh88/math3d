# Phase 7: Khối 5 và 6, hình, vị trí, độ dài, thời gian (chuyến 3, chặng 22–29)

## Context links
[plan.md](plan.md) · [bảng 29 chặng](stages-and-questions.md) · `src/geometry/` · `src/levels/workshop/` · `src/ui/kit/`

## Overview
Ưu tiên vừa. Trạng thái: in-progress (chặng 28, 29 xong 28/12, chặng 26, 27 xong 29/12). Chuyến cuối, hoàn tất 29 chặng.

## Key Insights
- Thước, đồng hồ và mặt đồng hồ chỉnh kim đã có: chỉ giới hạn ở số tròn và giờ đúng.
- Khảo sát của muse-88 thiếu phần vị trí (trên–dưới, trái–phải, trước–sau, ở giữa): phần này làm mới hoàn toàn.

## Requirements
- Hình phẳng: tam giác có đủ kiểu, vuông xoay nghiêng, chữ nhật dựng đứng, để bé không chỉ nhận ra hình "đúng tư thế".
- Hình vuông cũng là hình chữ nhật: câu hỏi "chọn hình chữ nhật" không bao giờ có hình vuông trong các nút.
- Vị trí tính theo phía bé nhìn vào màn hình, luôn có vật làm mốc.
- Đo độ dài: vạch 0 của thước trùng đầu vật, kết quả là số tròn từ 2 đến 15 cm.
- Các ngày trong tuần bắt đầu từ thứ hai như lịch của trường.

## Architecture
`src/grade1/shapes-and-place/`, `src/grade1/length-and-time/`. Hình mới: tranh ghép từ các hình phẳng, tranh vị trí (hai, ba vật và một mốc), dải bảy ngày.

## Related code files
- Tạo: hai thư mục trên, ba loại hình mới, test.
- Sửa: danh mục và sơ đồ chặng của `math1`.

## Implementation Steps
1. Test đỏ: không nút nào vừa là hình vuông vừa là đáp án sai của "hình chữ nhật"; câu vị trí luôn có mốc và đúng một đáp án.
2. Chặng 22–25 (muse-sun), chặng 26, 27 (muse-88), chặng 28, 29 (reviewer).
3. Đo, đọc câu, soát độc lập, xin phép lên trang thật như phase 5.

## Todo list
- [ ] Chặng 22, 23
- [ ] Chặng 24
- [ ] Chặng 25
- [x] Chặng 26, 27
- [x] Chặng 29: các ngày trong tuần
- [x] Chặng 28: đọc giờ đúng, một và hai giờ trước, sau
- [x] Chặng 28: câu chỉnh kim (chỉ giờ đúng: kim dài đứng ở số 12, bé chỉ dời kim ngắn)
- [x] Soát độc lập chặng 28, 29
- [ ] Đo, đọc câu, soát

## Success Criteria
Cả 29 chặng chơi được. Người soát độc lập nhìn ảnh từng loại hình, không thấy hình nào có hai cách trả lời đúng.

## Risk Assessment
"Trước, sau" trên tranh phẳng dễ mơ hồ: chỉ dùng tranh có người hoặc xe đang quay mặt về một phía rõ ràng.

## Security Considerations
Không có dữ liệu cá nhân.

## Next steps
Sau khi cả ba chuyến đã chạy vài tuần: xem bé hay sai chặng nào rồi mới thêm câu.
