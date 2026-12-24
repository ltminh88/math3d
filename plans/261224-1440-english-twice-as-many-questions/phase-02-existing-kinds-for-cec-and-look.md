# Phase 2: Ba dạng bài có sẵn cho CEC và LOOK

## Context links
[plan.md](plan.md) · cần phase 1

## Overview
Ưu tiên cao. Trạng thái: pending. Ghép chữ thành từ, câu đúng/sai, và ghép chữ hoa với chữ thường đã có trong Vở bài
tập. CEC và các chặng "Từ mới" của LOOK chưa dùng.

## Key Insights
- Chặng "nhận biết" của CEC chỉ có 3 dạng bài trên 4 từ: 68% câu gặp lại.
- Với CEC, ba dạng này đưa từ ×1,32 lên ×1,7; LOOK từ ×1,73 lên ×2,00.

## Requirements
- CEC: ghép chữ hoa–thường ở chặng chữ cái và "nhận biết"; ghép chữ thành từ (từ 3–5 chữ) từ chặng 10; đúng/sai với câu
  rất ngắn, chỉ dùng từ của chặng.
- LOOK "Từ mới": ghép chữ thành từ và đúng/sai với từ của bài.
- Nhiều nhất một nửa số vòng của chặng dùng ba dạng này.
- Bé lớp 1: mỗi bài có nút nghe; chữ to như các dạng khác; vừa màn hình điện thoại và iPad, không phải cuộn.

## Architecture
Bảng "dạng thêm theo chặng" riêng, không đổi `kindsForSkill` (test cũ `item-planner.test.ts:31–50` giữ nguyên), không
thêm mã kỹ năng mới nên mã lưu không đổi. Kết quả vẫn ghi vào kỹ năng của ô.

## Related code files
- Tạo: `src/english/content/extra-kinds-by-stage.ts` và test.
- Sửa: `src/english/engine/item-planner.ts`, `item-generators.ts` (nhận từ của CEC cho ba dạng).
- E2e mới: ba dạng ở CEC trên 6 khung điện thoại và 2 khung iPad.

## Implementation Steps
1. Test đỏ: chặng 9 phải có ít nhất 5 dạng bài; mọi từ đều là từ của chặng.
2. Bảng dạng thêm, nối vào planner và bộ sinh.
3. Chụp màn hình ba dạng ở CEC trên điện thoại và iPad, xem từng ảnh.
4. Đo lại, soát độc lập.

## Todo list
- [ ] Test đỏ
- [ ] Bảng dạng thêm theo chặng
- [ ] Ảnh điện thoại, iPad
- [ ] Đo lại, soát, gộp

## Success Criteria
Chặng "nhận biết": gặp lại ≤ 15% khi xong cả phase 3. Không bài nào phải cuộn ở các khung đang có trong test.

## Risk Assessment
Bé lớp 1 chưa đánh vần được từ dài: chỉ dùng từ 3–5 chữ, luôn có hình và tiếng đọc.

## Security Considerations
Không có.

## Next steps
Phase 3 thêm từ, ba dạng này tự dùng luôn từ mới.
