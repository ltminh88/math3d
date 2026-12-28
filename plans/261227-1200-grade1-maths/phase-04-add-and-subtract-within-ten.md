# Phase 4: Khối 2, cộng và trừ trong 10 (chặng 7–12)

## Context links
[plan.md](plan.md) · [bảng 29 chặng](stages-and-questions.md) · [phase 2](phase-02-pictures-to-count-by-touch.md)

## Overview
Ưu tiên cao. Trạng thái: done (28/12). Gộp, cộng, bớt, trừ, bảng cộng trừ, bài toán bằng tranh. Chạy song song với phase 3.

## Key Insights
- `src/arithmetic/add-sub-generators.ts` và `add-sub-match-generator.ts` đã có cách chọn cặp số; chỉ cần trần 10.
- Có 66 phép cộng và 66 phép trừ trong 10 (kể cả với 0). Chặng 8 và 10 nhớ từng phép tính như bảng nhân: phép nào bé hay sai thì gặp lại sớm hơn.

## Requirements
- Tổng và số bị trừ không quá 10; không có số âm; phép với 0 chiếm không quá một phần tám số câu.
- Chuyện kể phải có thật: chim bay đi, bánh được ăn, bạn cho thêm. Không cho, chia hay đóng hộp con vật.
- Dấu trừ dùng "−", hai thứ tiếng như nhau.
- Đáp án nhiễu: lệch một, cộng nhầm thành trừ, chép lại một số trong đề.

## Architecture
`src/grade1/within-ten/`: chặng 7, 9, 12 dùng hình hai nhóm và hình bớt đi; chặng 8, 10, 11 không có hình lúc hỏi, khung mười ô hiện ra ở gợi ý bậc 2.

## Related code files
- Tạo: `src/grade1/within-ten/*.ts` và test.
- Sửa: `src/grade1/grade1-skill-entries.ts`, `src/levels/math1/math1-stage-plan.ts` (mỗi khối một mảng riêng để hai người không sửa chung một chỗ).

## Implementation Steps
1. Test đỏ: phạm vi số, một đáp án đúng, câu ≤ 45 ký tự (bài toán có lời ≤ 70), gợi ý không chứa đáp án.
2. Viết chặng 7–12, in 20 câu mỗi chặng và đọc từng câu.
3. Thử chặng 11 với bàn phím và chạm: nối phép tính với kết quả dùng lại bước "nối cặp" có sẵn.

## Todo list
- [x] Chặng 7, 8
- [x] Chặng 9, 10
- [x] Chặng 11
- [x] Chặng 12
- [x] Đọc từng câu mẫu, hai thứ tiếng

## Success Criteria
Đủ 66 + 66 phép tính xuất hiện khi chơi lại 20 lượt. Không câu chuyện nào vô lý trong 200 câu đọc thử.

## Risk Assessment
Câu 3 + ? = 7 khó với bé chưa quen: chỉ có ở bậc 2 trở lên, luôn kèm khung mười ô ở gợi ý.

## Security Considerations
Không tên bé thật trong câu chuyện; dùng các tên chung đã có trong game.

## Next steps
Phase 5 đo và soát cùng khối 1.
