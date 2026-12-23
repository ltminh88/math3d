# Phase 02 — Bộ nhớ lượt gần nhất + nối vào toán

Hai PR: **02a** bộ nhớ + Luyện tập hôm nay + Ôn theo bài; **02b** màn trên bản đồ toán.

## Context links
- `research/researcher-01-anti-repeat-machinery.md` §1, §2, §4
- `src/learning/run-start-seed.ts` (khuôn mẫu localStorage, giới hạn 200 phạm vi, dự phòng trong bộ nhớ)
- `src/learning/fresh-draw.ts` (`drawFresh`: chỉ số nhỏ trong `seen` = ít gần đây nhất), `src/practice/fresh-item-draw.ts`
- `src/ui/practice-run.ts` (`run.shown`), `src/ui/daily-skill-item.ts:44-58` (`skillPlan`), `src/ui/daily-practice.ts:97`, `src/ui/lesson-practice.ts:47-57`
- `src/quiz/table-question-forms.ts` (`pickTableForm`), `src/quiz/daily-question.ts`, `src/quiz/learning-quiz-adapter.ts`
- `src/levels/shared/level-host-ports.ts:87`, `src/levels/shared/reasoning-round-slot.ts:82`, `src/levels/shared/level-types.ts:60`

## Overview
- Priority: P2 · Status: completed (#214, #216, #221, #222) · Effort: 2,5 ngày (02a 1,5 + 02b 1)
- Ghi dấu vân tay mỗi câu **lúc câu hiện ra** vào một danh sách theo phạm vi (chặng / bài / hôm nay, theo từng bé). Lượt sau đọc danh sách đó và nối vào `seen` để bộ rút tránh chúng.

## Key Insights
- Không có chỗ nào ghi "câu của lượt trước theo chặng". `FactStat.seen` (24 câu / kỹ năng) dùng chung mọi nơi nên bị đẩy trôi.
- Một chỗ cắm duy nhất: mọi lần rút đi qua `drawFresh(draw, fp, seen, tries)`. Đặt thứ tự `seen` = `[...stat.seen, ...lượtTrước, ...shownLượtNày]`: rút lại khi trùng, hết lượt thử thì lấy câu ít gần đây nhất → câu của lượt trước bị dùng lại sau cùng, câu trong lượt này không bao giờ trước. Kho nhỏ tự rơi về "ít gặp gần đây nhất" — không cần mã riêng.
- `pickTableForm` khi mọi cách hỏi đều đã thấy thì chọn ngẫu nhiên, không ưu tiên → cần thêm tham số `avoid` (lượt trước) với thứ tự lọc: chưa thấy ở đâu → chưa có trong lượt trước → bất kỳ.
- Danh tính câu bảng = khoá phép giao hoán + cách hỏi (quyết định a) = `tableFormFingerprint`. Không đổi gì ở dấu vân tay.
- `planLessonRun` đã xếp, trong cùng hộp, phép lâu không gặp lên trước (`lastSeenAt`) → không cần sửa bộ chọn khoá (đánh nhau với Leitner). Đích cho bài bảng đạt nhờ (phép, cách hỏi).
- Kho trống → `seen` giống hệt hôm nay → lượt đầu, parity, e2e theo hạt giống không đổi.
- `practice-run.ts` đã 270 dòng: không thêm logic vào đó, chỉ một dòng ghi lúc `shown.push`; nếu phải thêm hơn 5 dòng thì tách trước trong commit riêng không đổi hành vi.

## Requirements
- Chức năng:
  - Module mới `src/learning/last-run-items.ts`: `createLastRunItems(storage)` → `begin(scope)` trả `{ previous: readonly number[]; record(fp): void }`. Khoá localStorage `math3d.lastRunItems`, tối đa 200 phạm vi (bỏ phạm vi cũ nhất), tối đa 40 dấu vân tay / phạm vi. Lần `record` đầu tiên của một lượt mới thay danh sách cũ; lượt chưa hiện câu nào giữ nguyên danh sách cũ.
  - Hàm `mergeAvoid(seen, previous, shown)` (cùng tệp) giữ thứ tự cũ → mới, bỏ trùng giữ vị trí mới nhất.
  - Phạm vi: `${profile}:daily`, `${profile}:lesson:${n}`, `${profile}:level:${levelId}:${stage}` (không có `sessionNo`, không có ngày).
  - Mọi nơi rút câu của ba luồng (kỹ năng qua `skillPlan`/`levelSkillItem`, phép bảng qua `buildDailyQuestion`/`buildQuizQuestion`, vườn) nhận `previous`.
- Không phi chức năng: localStorage hỏng/bị chặn → chạy như hôm nay (ghi trong bộ nhớ). Mã lưu, IndexedDB, outbox, Supabase không đổi. Mỗi tệp < 200 dòng.

## Architecture
```
start run (daily | lesson | level stage)
   └─ lastRunItems.begin(scope) ─► previous[]  (đọc localStorage)
each item:
   seen' = mergeAvoid(stat.seen, previous, run.shown)
   ├─ skill:  drawFreshItem(id, rng, tier, seen')
   └─ table:  pickTableForm(op, box, count, key, stat.seen, rng, avoid = previous+shown)
   on show:   run.shown.push(fp); session.record(fp)  ─► localStorage (lần đầu: thay list cũ)
```

## Related code files
- Tạo: `src/learning/last-run-items.ts`, `src/learning/last-run-items.test.ts`, `src/learning/last-run-items-storage.test.ts`
- Sửa 02a: `src/ui/practice-run.ts` (nhận `lastRun` qua options, ghi lúc hiện), `src/ui/daily-skill-item.ts`, `src/ui/daily-practice.ts`, `src/ui/lesson-practice.ts`, `src/quiz/table-question-forms.ts` (`avoid`), `src/quiz/daily-question.ts`, `src/quiz/learning-quiz-adapter.ts` (ctx `avoid`), `tools/practice/repeat-run-simulators.ts` (`createFreshDraw` nhớ lượt trước theo phạm vi)
- Sửa 02b: `src/levels/shared/level-host-ports.ts`, `src/levels/shared/level-types.ts`, `src/levels/shared/reasoning-round-slot.ts`, nơi Milo hỏi phép bảng trong màn (grep `buildQuizQuestion`/`createQuizPlanner`, xác nhận trong PR)

## Implementation Steps
1. (02a) Test đỏ `last-run-items.test.ts`: `begin` lần đầu → `previous = []`; ghi 3 câu, `begin` lại → đúng 3 câu; lượt không ghi gì không xoá; vượt 40 câu giữ 40 mới nhất; 201 phạm vi bỏ cái cũ nhất; JSON hỏng → coi như trống; storage ném lỗi → dùng bộ nhớ; hai bé khác phạm vi.
2. Viết module theo khuôn `run-start-seed.ts` (đọc lại localStorage mỗi lần `begin`/`record` để hai tab không ghi đè nhau).
3. Test đỏ `mergeAvoid` + `pickTableForm` có `avoid`: mọi cách hỏi đã thấy, một cách hỏi không trong `avoid` → chọn đúng nó; `avoid` rỗng → kết quả **giống hệt** khi không truyền (cùng rng).
4. Nối vào `practice-run` (daily + lesson) và `skillPlan`, `buildDailyQuestion`.
5. Test đỏ ở mức giả lập: chơi lại B5 (10 câu) hai lần với hộp 2 → (phép, cách hỏi) trùng = 0; chơi lại một bài kỹ năng có kho lớn → trùng = 0; `money-recognize` → trùng ≤ bắt buộc. Cập nhật `createFreshDraw` để giả lập dùng cùng `mergeAvoid`.
6. `npm run typecheck`, `npx vitest run src/learning src/quiz src/ui tools/practice`, `npm run test:parity` (phải không đổi), `npm run test:e2e` cho `lesson-practice.spec.ts` + daily trên máy tính bảng.
7. (02b) Màn: `learning.lastRun` trong context màn, mở ở đầu chặng, nối ở `reasoning-round-slot.ts:82`, vườn và câu Milo. Test đỏ: chơi lại một chặng hai lần trong giả lập → trùng = 0 ở các kỹ năng kho lớn.
8. PR body: bảng trước/sau của báo cáo phase 01 cho các bài/màn bị ảnh hưởng.

## Todo list
- [ ] 02a: `last-run-items.ts` + test (cả storage hỏng)
- [ ] 02a: `mergeAvoid` + `pickTableForm(avoid)` + test "avoid rỗng = như cũ"
- [ ] 02a: nối daily + lesson + giả lập
- [ ] 02a: parity không đổi, e2e lesson/daily xanh (cả tablet)
- [ ] 02b: nối màn (vòng suy luận, vườn, Milo)
- [ ] 02b: test giả lập chơi lại chặng

## Success Criteria
- Báo cáo máy đo (chạy tay, không ghi đè báo cáo nền): bài, hôm nay, màn có trùng = 0% ở mọi kỹ năng có kho ≥ 2 × phần; còn lại ≤ bắt buộc. Bài bảng một bảng: (phép, cách hỏi) trùng = 0% ở hộp ≥ 2.
- Kho trống: mọi test theo hạt giống, parity, e2e giữ nguyên không sửa.
- **Scope Contract**
  - Changed: module mới; đường rút câu của daily, lesson, màn; `pickTableForm` (tham số tuỳ chọn).
  - Impacted: mọi nơi gọi `drawFreshItem`/`pickTableForm`; `seen` vẫn ghi như cũ; localStorage có thêm một khoá.
  - Will verify: unit cho module + storage hỏng (vùng an toàn: dữ liệu học trên máy, nhiều tab → chạy trọn nhóm `run-start-seed*`, `recent-items`, `fresh-draw`, `fresh-item-draw`, `session-recorder`, `table-question-forms`, `daily-question`); giả lập máy đo cho đích; e2e `lesson-practice.spec.ts` + daily ở dự án tablet vì đổi luồng chạm (không đổi giao diện, nhưng đường rút đổi); parity để chứng minh không đổi.
  - Deliberately skipped: mã lưu và sync (không đụng, kiểm bằng grep: khoá mới không xuất hiện trong `src/save/`, outbox); tiếng Anh (phase 03).
  - Độ phủ: 90% dòng / 80% nhánh trên `last-run-items.ts`.

## Risk Assessment
- Hai tab cùng chơi → ghi đè lẫn nhau: đọc lại trước mỗi lần ghi như `run-start-seed`; tệ nhất là mất một lượt ghi nhớ, không hỏng gì.
- localStorage đầy → bắt lỗi, chạy trong bộ nhớ.
- Lượt dài hơn 40 câu (màn nhiều vòng) → giữ 40 mới nhất; ghi trong báo cáo nếu có chặng > 40 câu.
- e2e chơi lại cùng chặng hai lần trong một trình duyệt có thể đổi câu ở lượt 2 → chỉ sửa theo `tests-to-edit.md` T40 (chỉ khi đỏ, đổi sang câu mới, không nới điều kiện).
- Hôm nay: chơi lại trong ngày sẽ tránh câu vừa chơi — đúng ý anh; tập khoá trong ngày vẫn cố định.

## Security Considerations
- Chỉ lưu số dấu vân tay, không có tên, không có câu trả lời. Không vào mã lưu, outbox, `window.__game`, WebMCP.

## Next steps
- Phase 03 dùng lại `last-run-items.ts` cho tiếng Anh; phase 04 thêm cách hỏi để bài bảng có thêm chỗ né.
