# Phase E7 — CEC: thêm câu mẫu và câu ôn (1 PR)

## Context links
- `plan.md` (Q38) · `english-content-pr-recipe.md` · `tests-to-edit.md` (T5–T9)
- `src/english/content/patterns.ts` · `cec-review-sentences.ts` · `cec-1b-content.test.ts` · `content-schema.test.ts:63-90`

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1 ngày · Phụ thuộc: E2
- Sách của người chơi lớp 1. Luật không lặp đã có từ E2; phase này thêm câu: câu mẫu 7 mẫu × 6 → 9 (+21), câu ôn 3 khuôn × 4 → 6 (+6). Khoảng 30 clip (mẫu "what-is" đọc cả câu hỏi lẫn câu trả lời).

## Key Insights
- Câu mẫu CEC chỉ có ngưỡng `≥ 6` (`content-schema.test.ts:66`) → thêm câu không phải sửa test đó.
- Câu ôn ghim đúng 4 câu, 4 từ điền, và danh sách số `two, four, six, ten` → sửa theo T6–T8.
- `collect-items.test.ts:104` ghim `42 + 6 + 26 + 12` → đổi sang tính từ độ dài kho (T9).
- Câu theo chữ cái (`cec-letter-sentences.ts`) là mỗi chữ đúng một câu theo thiết kế; thêm câu là đổi cấu trúc → để ngoài (Q38).
- Chủ đề ít từ (cảm xúc 4, việc hằng ngày 5) không thêm từ được; E2 lo phần không lặp.
- Bé lớp 1: câu 3–4 từ, từ rất quen. Câu ôn giữ 3–4 từ.

## Requirements
1. Mỗi mẫu trong `ENGLISH_PATTERN_SENTENCES` có ≥ 9 câu, 3–6 từ khác nhau, từ cuối là từ trong kho từ (luật cũ).
2. Mỗi khuôn câu ôn có ≥ 6 câu; mỗi câu một từ điền riêng; câu giờ đúng kết thúc bằng `o'clock` và dùng số bé đã học.
3. Mẫu "what-is": cặp hỏi-đáp mới có clip cho cả cặp.
4. Phần thưởng không đổi (luật một nửa của người chơi lớp 3 ở CEC giữ nguyên).

## Architecture
- Chỉ thêm dòng vào hai kho. Không đổi bộ sinh; digest T5 đổi vì kho điền chỗ trống của CEC lớn lên.

## Related code files
Sửa: `src/english/content/patterns.ts` (73 dòng), `cec-review-sentences.ts`, `cec-1b-content.test.ts:157,167-170,174-183`, `tools/english-audio/collect-items.test.ts:104`, `fill-pattern-golden.test.ts:37`, `src/english/content/audio-map.ts`, `tools/english-audio/clips.json`, `items.json`.
Tạo: tệp mp3 trong `public/english-audio/`. Xoá: không.

## Implementation Steps
1. Test đỏ: `content-schema.test.ts` thêm ca "mỗi mẫu ≥ 9 câu" (ca `≥ 6` cũ giữ nguyên); T6–T8; T9 (tổng tính từ độ dài kho).
2. Viết 21 câu mẫu + 6 câu ôn.
3. Recipe bước 3–10 với `--book cec`; ghim lại digest T5.
4. e2e: `english-1b-units-playthrough.spec.ts`, `english-exercises.spec.ts`.

## Todo list
- [ ] Dựng lại venv Kokoro tại `/tmp/kk-venv`; Q38 đã chốt
- [ ] Test đỏ (T6–T9 + ca ≥ 9)
- [ ] 21 câu mẫu, 6 câu ôn
- [ ] Clip + test phủ clip + digest
- [ ] e2e CEC
- [ ] Subagent soát độc lập

## Success Criteria
- Máy đo: các kỹ năng `en-pattern-*` từ 10 / 14 câu khác nhau lên ≥ 15 / ≥ 20; tỉ lệ gặp lại sau 5 lượt ở các chặng có câu mẫu ghi vào PR.
- Scope Contract — **Changed**: 2 kho câu, 4 test theo bảng, clip CEC. **Impacted**: các chặng CEC có câu mẫu và chặng ôn; bài tiếng Anh trong Luyện tập hôm nay (dùng cùng kho). **Will verify**: test nội dung CEC; test phủ clip; 2 e2e ở trên. **Deliberately skipped**: câu theo chữ cái; kho từ.

## Risk Assessment
- Câu mới dùng từ bé lớp 1 chưa học tới ở chặng có mẫu đó → test nội dung theo kho từ chặn; nếu luật hiện tại không kiểm theo chặng thì người soát kiểm tay theo bảng chặng.
- T9 đổi sang tính từ kho: phải giữ phép kiểm "mọi câu đều có trong danh sách gom" để không thành test rỗng.

## Security Considerations
- Không mở sách. Kiểm trùng trước deploy (Q37).

## Next steps
- E8 đo lại toàn bộ.
