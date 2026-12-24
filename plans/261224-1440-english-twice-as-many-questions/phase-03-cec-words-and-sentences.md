# Phase 3: CEC thêm từ và câu

## Context links
[plan.md](plan.md) · `plans/261206-1000-question-bank-plus-50-percent/english-content-pr-recipe.md` · cần phase 1

## Overview
Ưu tiên cao: đây là cuốn của bé lớp 1 và là cuốn đang lặp nhiều nhất ở chặng chữ cái. Trạng thái: in-progress.

## Key Insights
- Kho đã có 235 từ, nhưng mỗi chặng chữ cái chỉ dùng 4–7 từ khoá của sách. Chữ B có sẵn 19 từ mà chỉ dùng 6.
- Thêm câu gần như không giúp CEC (×1,10 → ×1,13); thêm từ mới giúp (×1,32).

## Requirements
- Chặng chữ cái, "nhận biết" và ôn tập dùng mọi từ một tiếng có hình trong kho bắt đầu bằng chữ của chặng.
- Chữ nào chưa đủ 8 từ thì thêm từ mới (khoảng 30 từ: A 2, E 1, I 2, J 2, K 3, N 1, O 2, Q 2, U 4, V 2, X 4, Y 3, Z 2).
  Từ quen với bé 6 tuổi, có hình riêng, nghĩa tiếng Việt và tiếng đọc. Chữ nào không đủ từ tự nhiên thì ghi rõ, không gượng.
- Câu theo chữ cái: 1 → 3 câu mỗi chữ (+52), để ở tệp mới. Câu ôn 18 → 36, trong đó câu hỏi giờ có đủ từ 1 đến 12 giờ
  (thêm các số 1, 5, 7, 9, 11, 12 vào kho từ, tính trong khoảng 30 từ mới). Câu mẫu 63 → 126.
- Từ khoá của sách vẫn đứng đầu danh sách của chặng.

## Related code files
- Sửa: `src/english/content/cec-units-block-*.ts`, `word-bank-*.ts`, `patterns.ts`, `cec-review-sentences.ts`.
- Tạo: `src/english/content/cec-more-letter-sentences.ts`.
- Tiếng đọc: `public/english-audio/`, bảng kê và bảng tra (`generate-clips.mjs --book cec`).

## Implementation Steps
1. Test đỏ: mỗi chữ cái ít nhất 8 từ (ngoại lệ ghi tên), 3 câu mỗi chữ, 12 câu ôn mỗi khuôn, 18 câu mỗi mẫu.
2. Gửi reviewer danh sách từ mới kèm hình và nghĩa để soát trước khi viết câu.
3. Từ, câu, tiếng đọc.
4. Đo lại; soát độc lập từng từ, từng câu.

## Todo list
- [ ] Danh sách từ mới được soát
- [ ] Từ trong kho vào chặng
- [ ] Câu theo chữ cái, câu ôn, câu mẫu
- [ ] Tiếng đọc
- [ ] Đo lại, soát, gộp

## Success Criteria
"Nhận biết" từ 35 lên khoảng 114 câu khác nhau; chữ cái từ 57 lên khoảng 83; ôn tập từ 48 lên khoảng 150.

## Risk Assessment
- Hai từ một hình: test R241 chặn.
- Từ khó đọc với bé lớp 1: soát theo danh sách trước khi viết.

## Security Considerations
Không lấy từ hay câu từ trang sách; danh sách từ do Muse tự nghĩ.

## Next steps
Phase 6 đo lại.
