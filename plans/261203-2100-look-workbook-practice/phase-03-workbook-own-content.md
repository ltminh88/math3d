# Phase 3: Nội dung tự viết cho 21 chặng vở

## Context links
- Parent: [plan.md](plan.md) (D3, D4, D7) · Depends: phần câu chữ làm song song với Phase 0;
  kịch bản chặng làm sau Phase 1 + 2
- Tiền lệ: [2B LOOK](../261130-1445-english-island-expansion/phase-02b-look-per-unit-content.md)
- Danh mục hoạt động (chỉ có tên loại, không có câu của vở): [reviewer-01](reports/reviewer-01-workbook-activity-inventory.md)

## Overview
- Date: 2026-12-03
- Description: Làm bảng unit 21 chặng kèm kịch bản vòng. Viết câu đúng/sai, truyện để xếp tranh,
  câu nối, khung câu "về mình" và bộ đề Starters. Chỉ dùng từ và mẫu câu đã có trong ngân hàng LOOK,
  chính tả Mỹ.
- Priority: P2
- Implementation status: done (#168, #191; hoãn các dạng read-and-draw, colour-by-text, value check, cặp hoa/thường; bỏ truyện xếp tranh theo Q33) · Review status: done
- Owner: lane B muse-min · Effort: 3d

## Key Insights
- **Kịch bản một bài (8 vòng):**

  | Vòng | Tiết | Kind | Skill |
  |---|---|---|---|
  | 1 | L1 | `match-pairs` | `en-look-uN-words` |
  | 2 | L1 | `listen-pick-picture` | `en-look-uN-words` |
  | 3 | L2 | `fill-pattern` | `en-look-uN-pattern` |
  | 4 | L3 | `number-pictures` | `en-lwb-picture-order` |
  | 5 | L3 | `match-pairs` (câu dài) | `en-lwb-sentence-match` |
  | 6 | L4 | `true-false` | `en-lwb-true-false` |
  | 7 | L5 | `letter-pick` (bài 1–6, chỉ khen với grade3) / đánh vần (bài 7–12) | `en-look-phonics-initial` / `en-lwb-spell` |
  | 8 | L6 | `sentence-builder` (trước khi Phase 4 xong: tạm dùng `true-false` về giá trị sống) | `en-lwb-about-me` |

- **Chặng ôn (10 vòng):**
  - `word-search` ×2, đánh vần ×2, `letter-pick` chữ đầu ×1;
  - `true-false` ×2, nối câu hỏi với hình ×1;
  - `read-and-answer` ×1, `fill-pattern` ×1 (ôn 2, 4, 6 thay vòng này bằng `number-pictures`).
- **Starter (8 vòng):** số, màu, chào hỏi.
- **Starters A:** `true-false` một hình ×3, `true-false` hàng hình ×2, đánh vần ×3.
- **Starters B:** `fill-pattern` ô có hình ×3, `read-and-answer` trả lời một từ ×3, `listen-pick-picture` ×2.

## Requirements
- Thư mục `content/look-wb/`:
  - `look-wb-units.ts` (chia file theo khối nếu quá 200 dòng);
  - `look-wb-true-false.ts`: 12 bài × 8 câu. Nửa đúng, nửa sai; câu sai chỉ khác câu đúng một từ
    dễ thấy trên hình;
  - `look-wb-stories.ts`: 12 truyện, mỗi truyện 3–4 dòng, bài 1–4 tối đa 3 dòng;
  - `look-wb-sentence-match.ts`: 12 bài × 4 câu, mỗi câu tối đa 6 từ;
  - `look-wb-about-me.ts`: 6 khung câu, mỗi chỗ trống có 4–6 lựa chọn kèm hình, không có chỗ điền tên;
  - `look-wb-starters.ts`.
- Test schema:
  - chỉ dùng từ đã học (bài hiện tại và các bài trước);
  - mỗi câu hỏi có đúng một đáp án;
  - kịch bản dài đúng bằng `rounds`.
- Bảng coverage theo từng bài: số hoạt động trong vở theo loại → dạng bài tương ứng trong game.
  - Chỉ ghi số đếm, không chép câu của vở.
  - Dạng đang hoãn (tô màu, dán hình) ghi rõ lý do.

## Architecture
```
look-word-bank-* + look-patterns* (có sẵn) → content/look-wb/*.ts → look-wb-units.ts (script)
  → ENGLISH_BOOKS['look-wb']
```

## Related code files
- Create: `src/english/content/look-wb/*.ts`, `look-wb-content-schema.test.ts`, `reports/coverage-look-wb.md`
- Modify: `look-svg-pictures.ts` (chỉ khi truyện cần hình mới; hình tự vẽ)
- Không bao giờ mở: `English /`

## Implementation Steps
1. Mở nhánh `muse-min/look-wb-content`. Viết câu, truyện và khung câu song song với Phase 0.
2. Viết test schema.
3. Ghép 21 unit sau khi Phase 1 và Phase 2 đã merge.
4. Reviewer đọc từng câu (tự nhiên, đúng chính tả Mỹ), rồi chạy `check-overlap --book look-wb`.
5. Chơi thử chặng 2, 4 và 20 trên tablet. PR kèm bảng coverage.

## Todo list
- [ ] 96 câu đúng/sai
- [ ] 12 truyện xếp tranh
- [ ] 48 câu nối
- [ ] 6 khung câu "về mình"
- [ ] Bộ đề Starters A/B
- [ ] 21 unit + kịch bản
- [ ] Bảng coverage; PR

## Success Criteria
- Cả 21 chặng chơi được chỉ bằng nội dung tự viết.
- Mọi loại hoạt động trong vở đều có dạng bài tương ứng, hoặc có lý do ghi rõ.
- `check-overlap` không báo trùng.

## Risk Assessment
- Câu sai khó nhận ra với bé 8 tuổi → chỉ đổi một từ thấy rõ trên hình (màu, số, đồ vật).

## Security Considerations
- Không chép, không dịch sát câu chữ của vở.

## Next steps
- Phase 5 xếp item của gói theo kịch bản này; Phase 6 thu âm clip cho câu mới.

## Carry-over from the Phase 1 review
- R8 is not yet true. `LOOK_WB_UNITS` loads eagerly in the `level-gates` chunk, through `english-books.ts` → `look-wb-readiness.ts` → `visible-level-gates.ts`. Before Phase 3 adds the real content, split the content out of that path. Readiness should read a tiny per-stage `ready` table, with the units loaded lazily. Add a chunk-size test.
