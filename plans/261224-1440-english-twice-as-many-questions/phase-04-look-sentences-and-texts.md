# Phase 4: LOOK gấp đôi câu mẫu và bài đọc

## Context links
[plan.md](plan.md) · `plans/261206-1000-question-bank-plus-50-percent/english-content-pr-recipe.md` · cần phase 1

## Overview
Ưu tiên vừa. Trạng thái: in-progress. LOOK là cuốn cần câu nhất: mỗi câu mẫu dùng được ở ba dạng (xếp từ, điền từ, nghe chọn
câu) và ở các chặng sau.

## Requirements
- 25 kho câu mẫu: 9 → 18 câu mỗi kho (+225).
- Bài đọc: 2 → 4 bài mỗi unit (+24 bài, +48 câu hỏi).
- Mỗi câu mới một tình huống khác: người, đồ vật, nơi chốn khác. Chỉ dùng từ đã dạy tới bài đó. Không dùng từ chỉ màu
  trái với hình.

## Related code files
- Sửa: `src/english/content/look/look-patterns.ts` (171 dòng, tách trước), `look-patterns-questions-*.ts`,
  `look-reading-texts-u1-u6.ts`, `look-reading-texts-u7-u12.ts`.
- Tạo: các tệp nối tiếp cho đủ dưới 200 dòng mỗi tệp.
- Tiếng đọc: `generate-clips.mjs --book look`.

## Implementation Steps
1. PR a: Starter–U6 (câu mẫu, bài đọc). PR b: U7–U12.
2. Mỗi PR: test đỏ trước, câu, tiếng đọc, đo lại, bảng câu mới trong PR, soát độc lập từng câu.

## Todo list
- [ ] PR a
- [ ] PR b

## Success Criteria
LOOK ≥ 2 lần câu khác nhau; gặp lại ≤ 5%.

## Risk Assessment
- Câu vô tình trùng ba từ liền với câu sách: bộ kiểm `pack:check-overlap` chạy trên máy reviewer trước khi gộp; trùng thì sửa câu.
- Hai PR cùng sửa một dòng tổng trong `collect-items.test.ts`: PR sau rebase.

## Security Considerations
Muse không mở sách. PR không chứa câu của sách.

## Next steps
Phase 6 đo lại.
