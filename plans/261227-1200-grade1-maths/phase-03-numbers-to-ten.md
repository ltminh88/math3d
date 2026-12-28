# Phase 3: Khối 1, số đến 10 (chặng 1–6)

## Context links
[plan.md](plan.md) · [bảng 29 chặng](stages-and-questions.md) · [phase 2](phase-02-pictures-to-count-by-touch.md)

## Overview
Ưu tiên cao. Trạng thái: done (28/12). Sáu chặng đầu: đếm, so sánh, dấu, mấy và mấy, dãy số.

## Key Insights
- Bộ sinh số của lớp 3 (`src/numbers/`) làm tới 1 000 và nói bằng chữ. Phần dùng lại được là cách rút số và chọn đáp án nhiễu, không phải câu chữ.
- Kho số chỉ có 0–10, nên câu "khác nhau" phải khác ở vật, cách xếp và cách hỏi. Đếm đến 5 với 8 loại vật và 3 cách xếp có 120 hình.

## Requirements
- Mỗi chặng ít nhất 48 câu khác nhau ở bậc 1 (ba lượt không trùng), bậc 2 và 3 cộng lại ít nhất 48 câu nữa.
- Đáp án nhiễu là lỗi trẻ hay mắc: đếm sót một, đếm lặp một, đọc ngược 6 và 9.
- Số 0 có mặt ở chặng 2 ("không có con nào") nhưng không dùng để hỏi "liền trước số 0".
- Gợi ý: bậc 1 nhắc đọc lại câu, bậc 2 chỉ vào hình ("Chạm từng quả để đếm nhé"), bậc 3 làm mẫu một phần, không bao giờ nói đáp án.

## Architecture
`src/grade1/numbers-to-ten/`: mỗi chặng một tệp sinh câu, câu chữ trong bảng chung của `src/grade1/`. Lượt chơi rút câu bằng `levelSkillItem` như các màn khác,
nên luật "không gặp lại câu của lượt trước" có sẵn.

## Related code files
- Tạo: `src/grade1/numbers-to-ten/*.ts` và test.
- Sửa: `src/grade1/grade1-skill-entries.ts`, `src/levels/math1/math1-stage-plan.ts`.

## Implementation Steps
1. Test đỏ duyệt 200 hạt giống mỗi kỹ năng mỗi bậc: số trong 0–10, đúng một đáp án, câu ≤ 45 ký tự, vi và en.
2. Viết từng chặng, in ra 20 câu mỗi chặng và đọc từng câu.
3. Đếm số câu khác nhau bằng máy đo có sẵn.

## Todo list
- [x] Chặng 1, 2
- [x] Chặng 3, 4
- [x] Chặng 5
- [x] Chặng 6
- [x] Đọc từng câu mẫu, hai thứ tiếng

## Success Criteria
Bảng đếm câu đạt mức ở trên. Người soát độc lập đọc 20 câu mỗi chặng không thấy câu gượng.

## Risk Assessment
Bé thấy quá dễ và chán: bé làm đúng nhanh thì bậc 2, 3 mở ngay trong vài lượt, và chặng đầu của khối 2 mở sẵn.

## Security Considerations
Không chép câu, hình hay thứ tự bài tập của sách.

## Next steps
Phase 5 đo và soát cùng khối 2.
