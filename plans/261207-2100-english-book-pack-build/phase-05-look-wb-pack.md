# Phase 05 — Gói LOOK-WB (21 chặng, có kịch bản)

## Context links
- `plan.md` (Q4) · `phase-01-code-pr-pack-images-and-kinds.md` · `phase-02-local-extractor-tooling.md`
- Kịch bản chặng: `src/english/content/look-wb/*`, `src/english/look-skill-ids.ts`

## Overview
- Ưu tiên: P2 · Trạng thái: done (APPROVE) · Công: 2 ngày · Phụ thuộc: 01 (sentence-builder, bố cục true-false), 02

## Key Insights (ô kịch bản theo đếm từ code)
- 21 chặng đều có `script` cố định: 12 chặng bài (8 vòng), 6 Ôn tập (10 vòng), 2 Starters (8 vòng), Starter (8 vòng).
- Ô xuất hiện: words (listen-pick-picture, match-pairs), `-pattern` fill-pattern có hình, `en-lwb-spell` (order-words 3–5 chữ + hình), `en-lwb-sentence-match` (match-pairs 3 cặp, câu ≤ 6 từ, hình khác nhau), `en-lwb-true-false` (1–4 hình), `en-lwb-picture-order` (number-pictures 3–4 hình), `en-lwb-word-search` (lưới 6×6/7×7), `en-look-read-answer`, phonics letter-pick, `en-lwb-sentence-builder` (8 chặng, cần PR 01).
- Câu của gói LOOK-WB cũng lấp các ô words/pattern dùng chung kỹ năng với LOOK? Không — mỗi cuốn có gói riêng theo `packKey`; chỉ lấp trong lượt LOOK-WB.
- Sách bài tập là ảnh chụp trang đôi, hình nét đen trắng, có bóng chữ trang sau: chất lượng hình kém → Q4.
- Bìa trước có thông tin cá nhân của bé → không render, không cắt. Trang nào có chữ viết tay → bỏ cả trang.

## Requirements
1. Mỗi chặng bài: 1 câu gói cho mỗi ô kịch bản có tư liệu (≈ 6–8 câu), ưu tiên true-false, sentence-match, spell, picture-order, sentence-builder (chỉ sau PR 01).
2. Ôn tập: word-search (từ của sách, lưới dựng bằng `word-search-grid.ts` để qua `wordSearchOk`), true-false, spell.
3. Hình: theo Q4 (mặc định (b): ảnh màu cùng từ trong LOOK; không có thì cắt + làm phẳng ảnh sách bài tập; không được thì emoji của mình).
4. Tổng ước tính ≈ 140 câu, ≈ 120 hình, tệp gói ≈ 0,8 MB.

## Architecture
manifest LOOK-WB → build-src → `pack:build --book look-wb` → `tsx tools/english-pack/check-overlap.mjs --book look-wb` (tới khi PR 01 thêm vào `pack:check-overlap`) → emit nháp + harness.

## Related code files
Không sửa tệp được theo dõi.

## Implementation Steps
1. Render 50 dpi toàn bộ trang trừ bìa; đánh dấu trang có chữ viết tay hay dữ liệu cá nhân → danh sách bỏ.
2. Điền manifest theo kịch bản từng chặng.
3. Cổng + harness; báo cáo `reports/look-wb-pack-coverage.md` (chỉ số).

## Todo list
- [ ] Rà trang (bìa, chữ viết tay)
- [ ] 21 chặng
- [ ] Cổng + harness xanh
- [ ] Báo cáo phủ (chỉ số)

## Success Criteria
- Mã thoát 0 ở cả ba cổng; ngân sách kích thước; danh sách trang bỏ được ghi (chỉ số trang, không nội dung).

## Risk Assessment
- Ô true-false có bố cục cố định: trước PR 01, câu một hình có thể vào ô "row" → làm phase này sau PR 01.
- Lưới tìm từ có "từ lạc": dùng bộ dựng lưới sẵn có + `wordSearchOk`.

## Security Considerations
- Không render bìa; trang có thông tin cá nhân không vào `.english-pack/work/` dưới dạng ảnh cắt.

## Next steps
- Phase 06.
