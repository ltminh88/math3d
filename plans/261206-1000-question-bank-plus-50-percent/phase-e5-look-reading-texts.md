# Phase E5 — Bài đọc LOOK 12 → 24 (1 PR)

## Context links
- `plan.md` · `english-content-pr-recipe.md` · `tests-to-edit.md` (T3, T4)
- `src/english/engine/items/read-answer-item.ts:147-160` · `src/english/content/look-wb/look-wb-item-rules.ts:101-105`

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1,5 ngày · Phụ thuộc: E2 (nên sau E4)
- Mỗi bài sách hiện có 1 bài đọc với 2 câu hỏi. Thêm bài đọc thứ hai cho mỗi bài: 12 → 24 bài đọc, 24 → 48 câu hỏi, khoảng 30 dòng đọc mới cần clip.

## Key Insights
- Bộ sinh đang lấy bài đọc bằng **vị trí trong mảng**: `LOOK_READING_TEXTS[unitNo - 1]` (`read-answer-item.ts:156`). Thêm bài mà không sửa chỗ này thì bé sẽ đọc nhầm bài của unit khác. (Báo cáo nghiên cứu chưa nêu điểm này.)
- `look-wb-item-rules.ts:101-105` lọc theo `text.unit` → không cần sửa, nhưng phải có test.
- `look-reading-texts.ts` 154 dòng → gấp đôi là vượt 200: tách tệp.
- Bài đọc thứ hai nên là tình huống khác bài thứ nhất (Q31): cùng từ của bài, khác nhân vật hoặc nơi chốn.

## Requirements
1. Mỗi bài 1–12 có đúng 2 bài đọc; mỗi bài đọc 2–3 dòng, mỗi dòng ≤ 6 từ, thì hiện tại, 2 câu hỏi, 2–3 lựa chọn, đúng một đáp án (khuôn cũ).
2. Bộ sinh chọn ngẫu nhiên một trong các bài đọc của đúng bài sách đó.
3. Hai bài đọc của một bài sách không dùng chung dòng nào; câu hỏi của bài mới không trùng câu hỏi bài cũ.
4. Tệp dưới 200 dòng; có clip cho mọi dòng và mọi câu hỏi được đọc.

## Architecture
- `look-reading-texts-u1-u6.ts`, `look-reading-texts-u7-u12.ts` chứa dữ liệu; `look-reading-texts.ts` gộp, sắp theo `unit`, xuất `LOOK_READING_TEXTS` và hàm `lookReadingTextsForUnit(unit)`.
- `read-answer-item.ts`: `pick(rng, lookReadingTextsForUnit(unitNo))` thay cho lấy theo vị trí.
- Lưu ý rng: thêm một lần `pick` làm lệch các lần rút sau trong câu đó. Không có digest nào ghim câu đọc (digest T5 chỉ ghim câu điền), nhưng test theo hạt giống của bài đọc có thể đổi → xử lý theo T10.

## Related code files
Sửa: `src/english/content/look/look-reading-texts.ts`, `src/english/engine/items/read-answer-item.ts:147-160`, `look-content-schema.test.ts:273-275`, `look-reading-texts-natural-english.test.ts:575-586`, bảng tra và bảng kê clip LOOK.
Tạo: `look-reading-texts-u1-u6.ts`, `look-reading-texts-u7-u12.ts`, tệp mp3.
Xoá: không.

## Implementation Steps
1. Commit tách tệp, chưa thêm bài (test cũ xanh nguyên).
2. Test đỏ: T3 ("mỗi bài 1–12 đúng 2 bài đọc"); test mới cho bộ sinh — với mọi bài 1–12 và 40 hạt giống, bài đọc rút ra luôn có `unit` đúng, và cả hai bài đọc đều xuất hiện; test look-wb: chặng ôn chỉ nhận bài đọc của các bài đã học.
3. Sửa `read-answer-item.ts` dùng `lookReadingTextsForUnit`.
4. Viết 12 bài đọc + 24 câu hỏi; thêm 24 dòng vào bảng `expected` (T4).
5. Recipe bước 3–10.

## Todo list
- [ ] Dựng lại venv Kokoro tại `/tmp/kk-venv`
- [ ] Tách tệp
- [ ] Test đỏ (T3, bộ sinh theo bài, look-wb)
- [ ] Sửa bộ sinh
- [ ] 12 bài đọc, 24 câu hỏi, T4
- [ ] Clip + test phủ clip
- [ ] Subagent soát độc lập

## Success Criteria
- `en-look-read-answer`: số câu khác nhau từ 55 lên khoảng 110 (đo bằng máy đo).
- Không lượt nào rút bài đọc sai bài sách (test bước 2).
- Scope Contract — **Changed**: 3 tệp nội dung, `read-answer-item.ts`, 2 test theo bảng, clip. **Impacted**: chặng có bài đọc của LOOK, chặng ôn và Starters 2 của look-wb (chưa mở). **Will verify**: unit bộ sinh; test nội dung; test phủ clip; `english-2b-look-playthrough.spec.ts`. **Deliberately skipped**: e2e look-wb có bài đọc (các chặng đó chưa mở, đã có unit test).

## Risk Assessment
- Sửa bộ sinh làm đổi câu ở test theo hạt giống → T10.
- Bài đầu ít từ, khó viết bài đọc thứ hai tự nhiên → được phép dùng từ của các bài trước; nếu vẫn gượng thì báo anh.

## Security Considerations
- Không mở sách; bài đọc tự viết; kiểm trùng trước deploy (Q37).

## Next steps
- E6.
