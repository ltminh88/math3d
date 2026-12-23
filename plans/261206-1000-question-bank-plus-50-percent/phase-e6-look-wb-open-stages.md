# Phase E6 — look-wb: thêm câu cho chặng U1, U2 (1 PR)

## Context links
- `plan.md` (Q33) · `english-content-pr-recipe.md` · `tests-to-edit.md` (T11)
- `src/english/content/look-wb/look-wb-stage-scripts.ts` · `look-wb-stage-table.ts:21` (`LOOK_WB_READY_STAGES = [1, 2, 3]`)

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1 ngày · Phụ thuộc: E2 (nên sau E4)
- Thêm câu cho đúng 3 chặng đang mở. Thực tế chỉ chặng 2 (U1) và 3 (U2) dùng câu của vở; chặng 1 (Starter) chỉ dùng từ.

## Key Insights
- Kịch bản chặng 2 và 3: nối từ, nghe chọn hình, điền theo hình, đánh vần, **nối câu với hình**, đúng/sai, chữ cái đầu, **ghép câu**. Không có truyện tranh, không có bài đọc.
- **Truyện tranh chỉ có từ chặng 6** (`NUMBER_PICTURES_STAGES.first = 6`) và truyện sớm nhất có `minStage` 6 → thêm truyện bây giờ bé không thấy. Đề bài ghi "truyện tranh cho 3 chặng mở" là không làm được; xem Q33, đề xuất bỏ.
- Hiện có: câu nối chặng 2: 6, chặng 3: 8; câu ghép chặng 2: 6, chặng 3: 7. Chặng 3 dùng được cả câu của chặng 2.
- Bài "điền theo hình" của U1, U2 đã lớn lên nhờ E4.
- Từ đánh vần và đồ vật đúng/sai bị giới hạn bởi từ bé đã học → không thêm.
- Chặng 1 (Starter): kho 6–12 từ cho 8 vòng; không thêm từ được; luật không lặp của E2 là đủ.

## Requirements
1. Câu nối: chặng 2 từ 6 → 9, chặng 3 từ 8 → 12 (+7 câu). Câu ghép: chặng 2 từ 6 → 9, chặng 3 từ 7 → 11 (+7 câu).
2. Luật riêng của vở giữ nguyên (test hiện có kiểm): câu nối ≤ 6 từ, nêu tên từ có hình, không nêu từ có hình khác trên cùng bảng; câu ghép "I/We + động từ + đồ vật", ≥ 4 thẻ, chỉ một thứ tự đúng ngữ pháp, không từ chỉ màu, không "can"/"is".
3. `minStage` của câu mới là 2 hoặc 3 và đúng với từ trong câu.
4. Câu mới dùng động từ hoặc tình huống khác câu cũ của cùng từ (Q31).
5. Không sửa `LOOK_WB_READY_STAGES`.

## Architecture
- Chỉ thêm dòng vào hai mảng `MATCH_SENTENCES`, `BUILDER_SENTENCES`. Không đổi kịch bản, không đổi bộ sinh.

## Related code files
Sửa: `src/english/content/look-wb/look-wb-match-sentences.ts` (82 dòng), `look-wb-builder-sentences.ts` (65 dòng), bảng tra và bảng kê clip LOOK.
Tạo: tệp mp3. Xoá: không.

## Implementation Steps
1. Test đỏ: thêm vào hai tệp test của kho phép kiểm "chặng 2 có ≥ 9 câu, chặng 3 có ≥ 12 (nối) / ≥ 11 (ghép) câu dùng được".
2. Viết 14 câu; chạy `look-wb-*.test.ts` (từ đã học, `minStage`, một thứ tự đúng, hình rõ).
3. Xác định đường tạo clip của câu vở: chạy `speakable-texts-coverage.test.ts`, đọc danh sách câu thiếu, tạo bằng `--book look`.
4. Recipe bước 5–10; test theo hạt giống của vở đỏ thì theo T11.

## Todo list
- [ ] Dựng lại venv Kokoro tại `/tmp/kk-venv`; Q33 đã chốt
- [ ] Test đỏ
- [ ] 7 câu nối, 7 câu ghép
- [ ] Clip + test phủ clip
- [ ] e2e `english-look-wb-sentence-match`, `-sentence-builder`, `-playthrough`
- [ ] Subagent soát độc lập

## Success Criteria
- Máy đo chặng 2 và 3 của look-wb: số câu ghép khác nhau ở chặng U1 từ 12 lên ≥ 18; tỉ lệ gặp lại sau 5 lượt ghi vào PR.
- Scope Contract — **Changed**: 2 tệp nội dung, clip. **Impacted**: chặng 2, 3 của look-wb và mọi chặng sau (dùng lại câu, chưa mở). **Will verify**: test nội dung look-wb; test phủ clip; 3 e2e ở trên. **Deliberately skipped**: 18 chặng chưa mở (chỉ unit test); truyện tranh (Q33).

## Risk Assessment
- Từ của U1, U2 ít (đồ dùng học tập, đồ chơi) → câu dễ na ná nhau. Nếu không viết đủ câu tự nhiên: dừng ở số câu tốt, báo anh số thật.
- Luật "một thứ tự đúng ngữ pháp" loại nhiều câu ghép → viết dư 2–3 câu để chọn.

## Security Considerations
- Không mở sách, không mở vở. Kiểm trùng trước deploy (Q37).

## Next steps
- Khi anh mở thêm chặng: làm một đợt riêng cho truyện tranh và các chặng đó.
