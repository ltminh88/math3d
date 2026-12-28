# Phase 2: Hình đếm bằng cách chạm

## Context links
[plan.md](plan.md) · [phase 1](phase-01-foundation-and-math-tab.md) · `src/ui/daily-item-picture.ts` · `docs/code-standards.md`

## Overview
Ưu tiên cao. Trạng thái: done (28/12). Năm loại hình dùng cho khối 1 và 2, vẽ bằng dữ liệu, chạm được, dùng chung cho màn chơi và hộp luyện tập.

## Key Insights
- Hình trong game hiện nay là hình tĩnh, `mountItemPicture` chỉ vẽ lại phép tính cột dọc. Hình chạm được là phần mới thật sự của cả kế hoạch.
- Bé sáu tuổi hay chạm hai lần liền hoặc tì ngón cái lên màn hình. Game đã có luật cho hai việc đó (`next-step-rests.ts`, `tap-beside-a-resting-finger.ts`), hình mới phải theo.

## Requirements
- **Vật để đếm** (1–20): chạm thì vật sáng lên và hiện số thứ tự; chạm lại vật đã đếm thì không tính thêm; có nút "Đếm lại".
- **Khung mười ô**: hai hàng năm ô, chấm tròn đầy dần từ trái sang.
- **Hai nhóm**: gộp lại (trôi lại gần nhau) hoặc một nhóm nằm dưới khăn có dấu "?".
- **Bớt đi**: vật rời khỏi hình, chỗ cũ còn vệt mờ để bé đếm phần còn lại.
- **Hai hàng để so**: vật hàng trên và hàng dưới thẳng cột; gợi ý nối từng cặp.
- Vật để chạm ≥ 56 px trên iPad, ≥ 44 px trên điện thoại; hai vật cách nhau ≥ 8 px. Dùng được bằng chuột và bàn phím.
- Máy bật "giảm chuyển động" thì vật đổi chỗ ngay, không trôi.

## Architecture
- `src/grade1/pictures/`: một tệp cho mỗi loại, cùng giao diện `mount(host, data) → { after(done) }`. Vật là chữ hình (emoji) cỡ lớn, không cần vẽ mới.
- Nhãn đọc cho người khiếm thị nói tên vật, không nói số lượng, vì số lượng là đáp án.
- Số bé đã chạm không được chấm điểm: câu trả lời vẫn là nút hoặc bàn phím số.

## Related code files
- Tạo: `src/grade1/pictures/*.ts`, `grade1-pictures.css`, test đơn vị, `tests/e2e/grade1-count-by-touch.spec.ts`.
- Sửa: không, ngoài chỗ nối đã có từ phase 1.

## Implementation Steps
1. Test đỏ cho từng loại: chạm đủ, chạm trùng, đếm lại, vẽ lại đúng dữ liệu.
2. Vẽ từng loại, chụp ảnh ở 1194×834, 834×1194, 795×834, 412×839, 844×390.
3. Thử chạm thật bằng `tests/e2e/fingers-on-the-glass.ts`, có một ngón tì sẵn trên màn hình.

## Todo list
- [x] Vật để đếm
- [x] Khung mười ô
- [x] Hai nhóm, khăn che
- [x] Bớt đi
- [x] Hai hàng để so
- [x] Ảnh mọi cỡ, hai thứ tiếng

## Success Criteria
20 vật nằm gọn không cuộn ở mọi cỡ trong bộ đo. Chạm nhanh 20 vật trong 10 giây không sót vật nào.

## Risk Assessment
- Chữ hình trên máy Linux của GitHub thấp hơn trên iPad khoảng 5 px: đặt chiều cao ô cố định, không theo chữ.
- Mười vật trở lên trên điện thoại cầm ngang rất chật: khi đó thu nhỏ khoảng cách trước, không thu nhỏ vật dưới 44 px.

## Security Considerations
Không có dữ liệu cá nhân.

## Next steps
Phase 3 và 4 chỉ viết dữ liệu cho năm loại hình này.
