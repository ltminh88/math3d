# Phase E4 — Câu mẫu LOOK 6 → 9 mỗi bài (2 PR)

## Context links
- `plan.md` · `english-content-pr-recipe.md` · `tests-to-edit.md` (T1, T2, T5, T11)
- `research/researcher-01-english-draw-and-content.md` mục 4, 5

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 3 ngày (2 PR × 1,5 ngày) · Phụ thuộc: E2
- Đây là chỗ bé thấy lặp rõ nhất: 13 chặng "Câu hỏi" có 12 câu cho 8 vòng. Thêm 3 câu cho mỗi kho: kho câu trả lời 72 → 108, kho câu hỏi 78 → 117 (tổng +75 câu, +75 clip, khoảng 0,5 MB).
- **PR a**: Starter và U1–U6 (+39 câu). **PR b**: U7–U12 (+36 câu).

## Key Insights
- `look-patterns.ts` 135 dòng → 171 sau khi thêm, vẫn dưới 200. `look-patterns-questions.ts` 150 dòng → 189: quá sát, tách trước.
- Digest `50119b9b` (`fill-pattern-golden.test.ts:37`) đổi mỗi khi thêm câu → ghim lại ở từng PR.
- Câu mẫu U1, U2 cũng là nguồn của bài "điền theo hình" ở look-wb chặng 2, 3: câu mới kết thúc bằng từ có hình sẽ làm kho đó lớn theo.
- Khuôn hiện tại: 3–4 từ khác nhau, kết thúc bằng từ điền, kèm câu hỏi.

## Requirements
1. Mỗi bài (Starter, U1–U12) có ít nhất 9 câu ở mỗi kho; 3 câu mới mỗi kho phải có ít nhất 2 từ điền chưa xuất hiện trong 6 câu cũ của kho đó.
2. Trong 3 câu mới có ít nhất một câu đổi tình huống (người hoặc đồ vật hoặc cách hỏi khác 6 câu cũ), không chỉ thay một danh từ.
3. Mọi câu qua luật ở `english-content-pr-recipe.md`; có clip.
4. Tệp dưới 200 dòng.

## Architecture
- Tách `look-patterns-questions.ts` thành `look-patterns-questions-u1-u6.ts` (kèm Starter) và `look-patterns-questions-u7-u12.ts`; tệp cũ chỉ gộp và xuất lại đúng tên cũ, nơi khác không phải đổi import.
- Không đổi bộ sinh câu.

## Related code files
Sửa: `src/english/content/look/look-patterns.ts`, `look-patterns-questions.ts`, `look-content-schema.test.ts:189-191,203-211`, `src/english/engine/items/fill-pattern-golden.test.ts:37`, `src/english/content/look/audio-map-look-sentences.ts` (máy sinh), `tools/english-audio/clips-look.json`, `items-look.json`.
Tạo: `look-patterns-questions-u1-u6.ts`, `look-patterns-questions-u7-u12.ts`, tệp mp3 trong `public/english-audio/look/`.
Xoá: không.

## Implementation Steps
PR a:
1. Commit tách tệp `look-patterns-questions.ts` (không đổi nội dung; digest giữ nguyên chứng minh điều đó).
2. Sửa T1, T2 thành "`≥ 6` mọi bài, `≥ 9` cho Starter–U6" → đỏ.
3. Viết 39 câu; theo các bước 3–10 của recipe.
4. Ghim lại digest T5; nếu test look-wb chặng 2–3 đỏ thì xử lý theo T11.
PR b:
5. Sửa T1, T2 thành "`≥ 9` mọi bài" → đỏ.
6. Viết 36 câu; recipe bước 3–10; ghim lại digest T5.

## Todo list
- [ ] Dựng lại venv Kokoro tại `/tmp/kk-venv`
- [ ] PR a: tách tệp
- [ ] PR a: test đỏ, 39 câu, clip, digest
- [ ] PR a: subagent soát, merge
- [ ] PR b: test đỏ, 36 câu, clip, digest
- [ ] PR b: subagent soát, merge

## Success Criteria
- Máy đo: 13 chặng "Câu hỏi" có 18 câu khác nhau cho 8 vòng; chơi lại 5 lần, tỉ lệ gặp lại giảm so với số ở `english-repeat-before.md` (số cụ thể ghi vào PR).
- Mọi clip tồn tại (hai test phủ clip xanh).
- Scope Contract — **Changed**: 2 kho câu, 2 tệp tách, bảng tra clip, 2 test theo bảng. **Impacted / Will verify / Deliberately skipped**: như recipe; thêm `tests/e2e/english-2b-look-playthrough.spec.ts` và `english-look-wb-picture-fill.spec.ts`.

## Risk Assessment
- Bài đầu (Starter, U1) có rất ít từ → khó viết 3 câu mới mà vẫn tự nhiên. Nếu một bài không đủ từ: báo anh, đề xuất bài đó dừng ở 8 câu, không ép câu gượng.
- Câu mới của U1/U2 kết thúc bằng từ không có hình rõ → bài "điền theo hình" của look-wb loại câu đó (test `look-wb-clear-pictures` quyết định), không sao.

## Security Considerations
- Không mở thư mục sách. Câu tự viết; `pack:check-overlap` chạy trước deploy (Q37).

## Next steps
- E5 (bài đọc) dùng lại cùng quy trình clip.
