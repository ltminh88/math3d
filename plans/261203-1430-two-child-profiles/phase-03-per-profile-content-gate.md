# Phase 3: nội dung theo hồ sơ (người chơi lớp 1 chỉ CEC)

## Context links
- Parent: [plan.md](plan.md) · Depends: Phase 1
- Code: `src/ui/menu-language-start.ts` (`playMode`), `src/ui/english/english-home.ts`,
  `english-books.ts`, bản đồ thế giới / cổng vùng

## Overview
- Priority: P1 · Status: done (#153) · Owner: reviewer · Effort: 0.75d
- người chơi lớp 1 (`grade1`): vào thẳng đảo tiếng Anh, chỉ thấy sách CEC; toán, các đảo khác, LOOK bị ẩn
  hoặc khoá kèm lời nhắn dễ thương. người chơi lớp 3: không đổi gì.

## Key insights
- `playMode: 'english'` đã có màn chỉ-tiếng-Anh → người chơi lớp 1 = ép `english` + lọc sách `cec`.
- "Tạm thời" → luật đặt trong một bảng cấu hình theo `learner`, dễ mở thêm sau.

## Requirements
- `contentAccessFor(learner)` → `{ math: boolean, books: EnglishBookId[] }`.
- người chơi lớp 1: bỏ qua menu chọn chế độ, mở thẳng đảo tiếng Anh; chỉ thẻ sách CEC; luyện tập hằng ngày
  chỉ bốc item CEC; shop vẫn dùng được (xu E của bé).
- Cố mở vùng khoá (link cũ, bản đồ) → về đảo tiếng Anh, không lỗi.

## Related code files
- Create: `src/learning/content-access.ts` (+ test)
- Modify: `menu-language-start.ts`, `english-home.ts`, daily planner (lọc theo sách), bản đồ thế giới

## Implementation steps
1. Test đỏ cho `contentAccessFor` và daily planner của grade1 chỉ ra item CEC.
2. Nối vào menu, english-home, bản đồ.
3. e2e tablet: người chơi lớp 1 mở game → đảo tiếng Anh CEC, không thấy LOOK/toán; người chơi lớp 3 thấy đủ.

## Todo
- [x] content-access + test
- [x] Menu / english-home / bản đồ / daily
- [x] e2e

## Success criteria
- người chơi lớp 1 không vào được nội dung ngoài CEC bằng bất kỳ đường nào trong UI.

## Risk assessment
- Daily planner trộn item toán → test planner theo learner.

## Security considerations
- Không có.

## Next steps
- Khi anh muốn mở thêm cho người chơi lớp 1: chỉ sửa bảng `contentAccessFor`.
