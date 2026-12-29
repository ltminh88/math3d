# Phase 2: Dạng bài rẻ (đúng/sai, xếp tranh theo truyện, đánh vần, nối câu dài)

## Context links
- Parent: [plan.md](plan.md) (D5, D6) · Depends: Phase 1
- Research: [engine](research/researcher-01-english-engine-report.md) (9 chỗ phải nối khi thêm kind),
  [chạm](research/researcher-02-touch-workbook-ux-report.md)

## Overview
- Date: 2026-12-03
- Description:
  - Hai kind mới: `true-false` và `number-pictures`.
  - Ba biến thể dùng kind cũ:
    - đánh vần bằng thẻ chữ (`order-words`);
    - nối câu dài với hình (`match-pairs`);
    - ô chọn có hình (`fill-pattern`).
  - Bốn skill mới: `en-lwb-true-false`, `en-lwb-picture-order`, `en-lwb-spell`, `en-lwb-sentence-match`.
- Priority: P2
- Implementation status: done (#159, #160, #164) · Review status: done
- Owner: lane A muse-88 · Effort: 2d

## Key Insights
- Xếp theo giá trị so với công sức:
  1. Đúng/sai: hơn 30 lần trong vở, làm rẻ nhất.
  2. Đánh vần: dùng lại thẻ chữ.
  3. Nối câu dài: chỉ sửa CSS và dữ liệu.
  4. Xếp tranh: cần thêm một widget nhỏ.
- `read-and-answer` không có hình, nên đúng/sai cần kind riêng.
- `kindsForSkill` khớp theo tiền tố, nên đặt 4 id `en-lwb-*` lên đầu hàm.
- Vòng L5 của bài 1–6 dùng `letter-pick`, nên grade3 chỉ được khen (D7).

## Requirements
- `true-false`:
  - Hiện 1–4 hình, một câu và nút loa.
  - Hai nút ≥ 80 px: ✓ màu xanh, ✗ màu đỏ, có cả biểu tượng lẫn chữ, không dựa vào màu riêng.
  - Hai dạng: một hình (giống Starters P1) và một hàng hình làm "cảnh" (giống P2).
- `number-pictures`:
  - Chạm lần lượt các hình để gắn số 1-2-3. Chạm lại thì gỡ số, các số sau tự lùi.
  - "Kiểm tra" chỉ ra vị trí nào sai. Mỗi dòng truyện có nút loa.
  - Hai dạng: theo truyện, hoặc theo câu tả.
- Đánh vần (`en-lwb-spell`):
  - Từ 3–5 chữ; bài 7–12 dùng từ CVC. Có hình và nút loa.
  - Chữ thường. Sai 2 lần ở một ô thì tự đặt chữ đầu tiên.
- Nối câu dài: nhãn tối đa 6 từ, thẻ cao ≥ 64 px, tối đa 3 cặp.
- `fill-pattern.optionPictures?` cho ô chọn có hình.
- Mỗi generator có 2 dạng và một dòng trong repeat meter.
- `isEnglishItem` nhận 2 kind mới. Leak scan gom thêm `lines` và `sentence`.
- Nút ≥ 44 px (nút chính 64 px), dùng được ở chiều rộng 360 px.

## Architecture
```
english-types → pack-contract → item-planner → item-generators → items/*-item.ts
  → answer-check → wrong-feedback → widget-mount (+ glossesFor) → kind-traits → widget + css
```

## Related code files
- Create:
  - `src/english/engine/items/{true-false,number-pictures,spell-letters}-item.ts` (+ test)
  - `src/ui/english/{true-false-card,number-pictures-board}.{ts,css}`
- Modify:
  - `english-types.ts`, `english-pack-contract.ts`
  - `item-planner.ts` (vượt 200 dòng thì tách `kinds-for-skill.ts`), `item-generators.ts`
  - `answer-check.ts`, `english-wrong-feedback.ts`, `english-widget-mount.ts`, `english-kind-traits.ts`
  - `word-tile-order.ts`, `fill-choice.ts`, `tap-pair-matcher.ts`
  - `english-skill-entries.ts`, `look-skill-ids.ts`
  - `repeat-report.test.ts`, `pack-leak-scan.ts`

## Implementation Steps
1. Mỗi kind một commit, theo thứ tự: type → contract → planner → generator → check → feedback →
   mount → traits → widget.
2. Viết test trước:
   - generator có seed;
   - đúng/sai cân bằng 40–60%;
   - xếp tranh không có hai hình trùng;
   - đánh vần không ra một từ khác dùng cùng bộ chữ.
3. E2E trên 4 project: mỗi dạng một lần đúng, một lần sai, chỉ dùng `tap()`.
4. Chạy cổng kiểm, mở PR.

## Todo list
- [ ] `true-false` + widget
- [ ] `number-pictures` + widget
- [ ] Đánh vần bằng thẻ chữ
- [ ] Nối câu dài; ô chọn có hình
- [ ] 4 skill id + repeat meter + leak scan
- [ ] E2E; PR

## Success Criteria
- Mỗi dạng chạy được trong chặng có kịch bản. Trả lời sai có phản hồi nhẹ nhàng, sai 2 lần thì hiện đáp án.
- Leitner ghi đúng theo id `en-lwb-*`.

## Risk Assessment
- Câu dài tràn chỗ trên điện thoại → tối đa 6 từ và 3 cặp; e2e ở chiều rộng 360 px.
- Hai chữ giống nhau trong một từ → mỗi thẻ có id riêng, chấm theo chuỗi ghép lại.

## Security Considerations
- Chỉ dùng nội dung tự viết. Gói phải qua contract mới.

## Next steps
- Phase 3 viết nội dung thật; Phase 4 làm 2 kind lớn.

## Carry-over from the #157 review
- `src/ui/english/english-daily-outcome.ts:8` picks the book from the skill-id prefix (`en-look-` → look). When Phase 2 adds the `en-lwb-*` ids, switch this to a real book lookup (membership in `LOOK_SKILL_IDS` / a per-book registry). Without that, the grade-3 player would be wrongly halved on workbook items. Workbook items are kept out of daily practice, so the lookup is a guard rather than a live path, but it still needs a test.
- Fix the header comment in `src/learning/reward-policy.ts:4`. `payUnder` is now also called for the first-clear bonus.
