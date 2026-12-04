# Coverage P08: table facts: ×/÷ by 0 and 1, compare two facts, filter, factor pair, grid (Math plan Phase 8)

Phase: 8 of "Toán 3 đủ dạng bài" (`plans/261130-1530-math3-full-exercise-types/`).
Branch: `reviewer/math3-p08-tables`, stacked on `reviewer/math3-p06-time` (PR #161).
Phases 1–3 and 7 are already in `main`.
Audit: `research/audit-math-sgk-coverage.md` §1 B4, B8, B10, B12, B15; §2 (tables); §4 gap 10.
Counts and generic type names only. No book sentences, numbers or pictures.

## What this phase adds

The topic had no skill ids, because table lessons drill facts and facts have no form hook. M5
therefore allows two new ids, appended at the end of `ARITHMETIC_ENTRIES`:

| Skill (new id) | Lessons | Form | Tier | What the child does |
|---|---|---|---|---|
| `mul-div-zero-one` | B8 (B44 through its mix) | rule-calc | T1+ | `n × 1`, `1 × n`, `n : 1`, `n × 0`, `0 × n`, `0 : n` (n = 2..10): pick the result from 3 options |
| same | | rule-true-false | T2+ | "Bạn X tính: 7 × 0 = 7", Đúng/Sai, then the right result when false. The false value is a real slip (n or 1 for a 0 rule; 1, n ± 1 or 0 for a 1 rule) |
| same | | missing | T3 | `□ × 1 = 7`, `7 × □ = 7`, `□ × 5 = 0`, `□ : 4 = 0`, `8 : □ = 8` … on the number pad. Only blanks with exactly one solution are used: `□ × 0 = 0`, `0 × □ = 0` and `0 : □ = 0` are never generated |
| `table-facts-compare` | B4, B10, B12 (B15, B41, B44 through mixes) | compare-two | T1+ | `3 × 4 ? 2 × 6`, choose < = >. It is equal on purpose 1 draw in 4, two times in three with different factors (`2 × 6 ? 3 × 4`) rather than a swapped pair; from T2 one side may be a division fact |
| same | | filter-threshold | T2+ | four facts, select every one whose result is greater (or smaller) than a round X (a multiple of 5). Exactly two pass, and X is never a result |
| same | | factor-pair | T2+ | "only one of these multiplications has the product p": pick it. The other options are one factor off, or two numbers that add up to p. Every option keeps one factor in the tier's tables and both factors in 2..10. Always 4 options, no two the same pair swapped |
| same | | grid-read | T3 | a 4×4 slice of the times table (`data-table` scene, row and column numbers) with one inner cell hidden. Pick its value. The answer never appears in another cell. Always 4 options: neighbouring cells (one row or column off) mixed with 1–2 values not printed in the slice (the next row or column just outside it, or row + column), so the answer is never the only option missing from the grid |

- **Tables by tier:** T1 uses tables 2 and 5 (B4's), T2 uses 2–5, T3 uses 2–9. Factors run 2..10, and every number is ≤ 100. A fresh skill at B10/B12 starts below the lesson's table (under-scope, the same rule as the arithmetic ranges). Facts for tables 7 and 9 arrive at T3.
- **Division by 0:** never generated. Tests cover 2 000 seeds per tier, plus a fault injection: making the zero-division shape `n : 0`, or adding `n : □ = 0`, turns two tests red.
- **Wrong-answer explainers:** six new misconceptions, each with its own explainer (`src/practice/wrong-answer-table-facts.ts`), registered through the bug registry:
  - `zero-rule` / `one-rule`: the rule of the shape shown, worded as a question. Example: "{n} × 0 nghĩa là {n} được lấy 0 lần. Không lấy lần nào thì được bao nhiêu nhỉ?". Division is a sharing story, e.g. "0 : 5 giống như chia 0 cái kẹo cho 5 bạn…".
  - `compare-factors`: "Bạn mới so sánh hai số đứng đầu thôi…". It is tagged only on the sign a child gets by comparing the first numbers.
  - `sum-not-product`: "Bạn đang cộng: a + b = p…".
  - `grid-wrong-row` / `grid-wrong-column`: name the row or column of the hidden cell, read from the scene.
  - Other wrong signs (`wrong-sign`), one-factor-off pairs, filter misses and off-grid values (`near-miss`) keep the generic sentence. No explanation states the answer.
- **Renderer:** the data-table scene shows `n:7` header refs as the number. Row labels now go through the same `headerText`, which renders `l:` refs exactly as before, so data skills are unchanged. A times-table slice (numbers on both edges) shows `×` in its top-left corner and has the aria label "Bảng nhân"; other data tables keep a blank corner and "Bảng số liệu". Covered by a node SVG test. There is no new scene kind and no layout change, so no e2e was added; see the gates for the existing `lesson-practice.spec.ts`.

## Coverage table

| Lesson | SGK exercise types (generic, count ≈) | Game forms before | Game forms after |
|---|---|---|---|
| B4 (tables 2, 5) | ≈5: complete the table, skip counting, compare two calculations, × / : word problems | table facts 2, 5 + skip count | + compare-two (T1), filter-threshold and factor-pair (T2+), grid-read (T3) |
| B8 (mixed practice) | ≈9: order numbers, write as a sum, column method, components table, **×1, :1, ×0, 0 : n rules**, pairs, word problems, polyline | mix B1–B7 + pattern add/sub; polyline since P10 | + `mul-div-zero-one`: rule-calc, rule-true-false, missing |
| B10 (table 7) | ≈6: + filter facts by a threshold, compare two calculations | table 7 facts + skip count | + compare-two, filter-threshold (table 7 facts from T3) |
| B12 (table 9) | ≈7: + read the × / : grid, find two numbers with a given product | table 9 facts + skip count | + grid-read (T3), factor-pair (T2+) |
| B15 (mixed practice) | ≈6 (filter by threshold, small) | mix B9–B14 | + every `table-facts-compare` form through mixOf(10, 12) |

B41 (review mul/div) gets `table-facts-compare` through mixOf(4, 10, 12). B44 gets both skills through mixOf(8, 15).

## What stays open in these lessons

- "Complete the table" (fill a whole row of a table) and "pairs of calculations with the same result" as match items. The table-fact forms (R188) and `factor-pair` cover most of this. A fill-the-row form needs a multi-blank widget and is left for Phase 12's re-audit.
- The B10 and B12 forms use tables 7 and 9 only from T3 (see tables by tier). This is a deliberate under-scope at T1/T2.

## Fingerprints, meter, golden

- **Fingerprints (M5):** each form has its own story key (`zeroOneCalc`, `errorMul`/`errorDiv`, `zeroOneMissing`; `tableCompare`, `filterThresholdStory`, `factorPairStory`, `gridReadStory`). Tests prove the forms never share a fingerprint, with at least 40/60/40 distinct per zero-one form and at least 80 (grid 50) per compare form.
- **Meter** (`repeat-report.test.ts`, "Toán P8", 2000 draws):

  | Skill | T1 | T2 | T3 |
  |---|---|---|---|
  | `mul-div-zero-one` | 54 | 918 | 732 |
  | `table-facts-compare` | 304 | 1237 | 1108 |

  Bars: 54/850/680 and 280/1150/1000. The T1 pool of `mul-div-zero-one` is curriculum-bound: 6 rules × n = 2..10, rule-calc only. It is pinned as its ceiling.
- **Lesson repeat (forms off):** B4 drops from 0.633 to 0.583, because the new skill joins its keys. The >2% count stays at 17. With box advance, the table lessons stay at 0.
- **Golden / seed-equal:** `arithmetic-seed-equal.test.ts` pins a digest of every existing arithmetic skill (46 skills, tiers 1–3, seeds 0–99), measured on the P6 branch before this phase. All 46 still match, so no existing skill draws a different item. `generate-golden-traces.mjs --check` is byte-identical.

## Effect on stars

B4, B8, B10 and B12 each gain a skill, and B15, B41 and B44 reach them through their mixes. A child who already has stars there must attempt the new skill before the lesson shows its stars again. This is the same trade-off accepted in Math P5, P6 and P10. The new ids join daily practice only after their first attempt, per the daily pool rule.

## Samples (12 per form, vi, generated; ✓ = correct, [tag] = trap, → the explanation shown for a wrong pick)

### rule-calc (`mul-div-zero-one`)

1. T3 Tính nhẩm: 1 × 2. Kết quả là bao nhiêu? → {3 | 1 | ✓2}
    ✗ 3 [one-rule] → 1 × 2 nghĩa là 1 được lấy 2 lần: cộng 2 số 1 với nhau. Được bao nhiêu nhỉ?
    ✗ 1 [one-rule] → 1 × 2 nghĩa là 1 được lấy 2 lần: cộng 2 số 1 với nhau. Được bao nhiêu nhỉ?
2. T1 Tính nhẩm: 5 × 0. Kết quả là bao nhiêu? → {1 | ✓0 | 5}
    ✗ 1 [zero-rule] → 5 × 0 nghĩa là 5 được lấy 0 lần. Không lấy lần nào thì được bao nhiêu nhỉ?
    ✗ 5 [zero-rule] → 5 × 0 nghĩa là 5 được lấy 0 lần. Không lấy lần nào thì được bao nhiêu nhỉ?
3. T2 Tính nhẩm: 1 × 10. Kết quả là bao nhiêu? → {✓10 | 1 | 11}
    ✗ 1 [one-rule] → 1 × 10 nghĩa là 1 được lấy 10 lần: cộng 10 số 1 với nhau. Được bao nhiêu nhỉ?
    ✗ 11 [one-rule] → 1 × 10 nghĩa là 1 được lấy 10 lần: cộng 10 số 1 với nhau. Được bao nhiêu nhỉ?
4. T3 Tính nhẩm: 1 × 6. Kết quả là bao nhiêu? → {✓6 | 7 | 1}
    ✗ 7 [one-rule] → 1 × 6 nghĩa là 1 được lấy 6 lần: cộng 6 số 1 với nhau. Được bao nhiêu nhỉ?
    ✗ 1 [one-rule] → 1 × 6 nghĩa là 1 được lấy 6 lần: cộng 6 số 1 với nhau. Được bao nhiêu nhỉ?
5. T1 Tính nhẩm: 0 × 6. Kết quả là bao nhiêu? → {✓0 | 1 | 6}
    ✗ 1 [zero-rule] → 0 × 6 nghĩa là 0 được lấy 6 lần: 0 + 0 + … Cộng toàn số 0 thì được bao nhiêu nhỉ?
    ✗ 6 [zero-rule] → 0 × 6 nghĩa là 0 được lấy 6 lần: 0 + 0 + … Cộng toàn số 0 thì được bao nhiêu nhỉ?
6. T2 Tính nhẩm: 1 × 10. Kết quả là bao nhiêu? → {✓10 | 1 | 11}
    ✗ 1 [one-rule] → 1 × 10 nghĩa là 1 được lấy 10 lần: cộng 10 số 1 với nhau. Được bao nhiêu nhỉ?
    ✗ 11 [one-rule] → 1 × 10 nghĩa là 1 được lấy 10 lần: cộng 10 số 1 với nhau. Được bao nhiêu nhỉ?
7. T1 Tính nhẩm: 0 × 6. Kết quả là bao nhiêu? → {6 | ✓0 | 1}
    ✗ 6 [zero-rule] → 0 × 6 nghĩa là 0 được lấy 6 lần: 0 + 0 + … Cộng toàn số 0 thì được bao nhiêu nhỉ?
    ✗ 1 [zero-rule] → 0 × 6 nghĩa là 0 được lấy 6 lần: 0 + 0 + … Cộng toàn số 0 thì được bao nhiêu nhỉ?
8. T1 Tính nhẩm: 0 × 10. Kết quả là bao nhiêu? → {10 | ✓0 | 1}
    ✗ 10 [zero-rule] → 0 × 10 nghĩa là 0 được lấy 10 lần: 0 + 0 + … Cộng toàn số 0 thì được bao nhiêu nhỉ?
    ✗ 1 [zero-rule] → 0 × 10 nghĩa là 0 được lấy 10 lần: 0 + 0 + … Cộng toàn số 0 thì được bao nhiêu nhỉ?
9. T2 Tính nhẩm: 6 × 0. Kết quả là bao nhiêu? → {✓0 | 6 | 1}
    ✗ 6 [zero-rule] → 6 × 0 nghĩa là 6 được lấy 0 lần. Không lấy lần nào thì được bao nhiêu nhỉ?
    ✗ 1 [zero-rule] → 6 × 0 nghĩa là 6 được lấy 0 lần. Không lấy lần nào thì được bao nhiêu nhỉ?
10. T3 Tính nhẩm: 1 × 8. Kết quả là bao nhiêu? → {1 | ✓8 | 9}
    ✗ 1 [one-rule] → 1 × 8 nghĩa là 1 được lấy 8 lần: cộng 8 số 1 với nhau. Được bao nhiêu nhỉ?
    ✗ 9 [one-rule] → 1 × 8 nghĩa là 1 được lấy 8 lần: cộng 8 số 1 với nhau. Được bao nhiêu nhỉ?
11. T1 Tính nhẩm: 0 × 9. Kết quả là bao nhiêu? → {✓0 | 9 | 1}
    ✗ 9 [zero-rule] → 0 × 9 nghĩa là 0 được lấy 9 lần: 0 + 0 + … Cộng toàn số 0 thì được bao nhiêu nhỉ?
    ✗ 1 [zero-rule] → 0 × 9 nghĩa là 0 được lấy 9 lần: 0 + 0 + … Cộng toàn số 0 thì được bao nhiêu nhỉ?
12. T2 Tính nhẩm: 0 : 5. Kết quả là bao nhiêu? → {5 | ✓0 | 1}
    ✗ 5 [zero-rule] → 0 : 5 giống như chia 0 cái kẹo cho 5 bạn. Mỗi bạn được mấy cái nhỉ?
    ✗ 1 [zero-rule] → 0 : 5 giống như chia 0 cái kẹo cho 5 bạn. Mỗi bạn được mấy cái nhỉ?

### rule-true-false (`mul-div-zero-one`)

1. T2 Hoa tính: 0 × 8 = 8. Bạn Hoa tính đúng hay sai? «0 × 8 = 8» → Sai, sửa: 0
2. T2 Hà tính: 5 × 0 = 0. Bạn Hà tính đúng hay sai? «5 × 0 = 0» → Đúng
3. T3 Lan tính: 0 × 9 = 0. Bạn Lan tính đúng hay sai? «0 × 9 = 0» → Đúng
4. T2 Thu tính: 0 : 5 = 1. Bạn Thu tính đúng hay sai? «0 : 5 = 1» → Sai, sửa: 0
5. T2 Khang tính: 0 : 4 = 1. Bạn Khang tính đúng hay sai? «0 : 4 = 1» → Sai, sửa: 0
6. T2 Quân tính: 1 × 10 = 10. Bạn Quân tính đúng hay sai? «1 × 10 = 10» → Đúng
7. T2 An tính: 0 × 10 = 0. Bạn An tính đúng hay sai? «0 × 10 = 0» → Đúng
8. T2 Quân tính: 0 : 6 = 1. Bạn Quân tính đúng hay sai? «0 : 6 = 1» → Sai, sửa: 0
9. T3 An tính: 5 : 1 = 4. Bạn An tính đúng hay sai? «5 : 1 = 4» → Sai, sửa: 5
10. T2 Lan tính: 8 : 1 = 0. Bạn Lan tính đúng hay sai? «8 : 1 = 0» → Sai, sửa: 8
11. T3 Vy tính: 10 × 0 = 0. Bạn Vy tính đúng hay sai? «10 × 0 = 0» → Đúng
12. T3 Phong tính: 1 × 3 = 3. Bạn Phong tính đúng hay sai? «1 × 3 = 3» → Đúng

### missing (`mul-div-zero-one`)

1. T3 Tìm số còn thiếu: 1 × □ = 2. Số còn thiếu là bao nhiêu? → 2
2. T3 Tìm số còn thiếu: □ : 4 = 0. Số còn thiếu là bao nhiêu? → 0
3. T3 Tìm số còn thiếu: □ × 7 = 0. Số còn thiếu là bao nhiêu? → 0
4. T3 Tìm số còn thiếu: 5 × □ = 0. Số còn thiếu là bao nhiêu? → 0
5. T3 Tìm số còn thiếu: 6 : □ = 6. Số còn thiếu là bao nhiêu? → 1
6. T3 Tìm số còn thiếu: 9 : □ = 9. Số còn thiếu là bao nhiêu? → 1
7. T3 Tìm số còn thiếu: 9 : □ = 9. Số còn thiếu là bao nhiêu? → 1
8. T3 Tìm số còn thiếu: □ : 1 = 6. Số còn thiếu là bao nhiêu? → 6
9. T3 Tìm số còn thiếu: 8 : □ = 8. Số còn thiếu là bao nhiêu? → 1
10. T3 Tìm số còn thiếu: 1 × □ = 3. Số còn thiếu là bao nhiêu? → 3
11. T3 Tìm số còn thiếu: 5 × □ = 5. Số còn thiếu là bao nhiêu? → 1
12. T3 Tìm số còn thiếu: □ × 6 = 0. Số còn thiếu là bao nhiêu? → 0

### compare-two (`table-facts-compare`)

1. T1 So sánh: 2 × 10 ? 5 × 4. Điền dấu <, = hay >? → {> | ✓= | <}
    ✗ > [wrong-sign] → (câu chung)
    ✗ < [compare-factors] → Bạn mới so sánh hai số đứng đầu thôi. Mình tính kết quả mỗi bên trước rồi mới so sánh nhé.
2. T2 So sánh: 20 : 4 ? 25 : 5. Điền dấu <, = hay >? → {✓= | < | >}
    ✗ < [compare-factors] → Bạn mới so sánh hai số đứng đầu thôi. Mình tính kết quả mỗi bên trước rồi mới so sánh nhé.
    ✗ > [wrong-sign] → (câu chung)
3. T3 So sánh: 6 × 3 ? 3 × 4. Điền dấu <, = hay >? → {✓> | < | =}
    ✗ < [wrong-sign] → (câu chung)
    ✗ = [wrong-sign] → (câu chung)
4. T1 So sánh: 5 × 4 ? 2 × 10. Điền dấu <, = hay >? → {< | ✓= | >}
    ✗ < [wrong-sign] → (câu chung)
    ✗ > [compare-factors] → Bạn mới so sánh hai số đứng đầu thôi. Mình tính kết quả mỗi bên trước rồi mới so sánh nhé.
5. T2 So sánh: 3 × 2 ? 2 × 3. Điền dấu <, = hay >? → {< | ✓= | >}
    ✗ < [wrong-sign] → (câu chung)
    ✗ > [compare-factors] → Bạn mới so sánh hai số đứng đầu thôi. Mình tính kết quả mỗi bên trước rồi mới so sánh nhé.
6. T3 So sánh: 9 × 5 ? 60 : 6. Điền dấu <, = hay >? → {< | ✓> | =}
    ✗ < [compare-factors] → Bạn mới so sánh hai số đứng đầu thôi. Mình tính kết quả mỗi bên trước rồi mới so sánh nhé.
    ✗ = [wrong-sign] → (câu chung)
7. T1 So sánh: 2 × 10 ? 5 × 4. Điền dấu <, = hay >? → {> | < | ✓=}
    ✗ > [wrong-sign] → (câu chung)
    ✗ < [compare-factors] → Bạn mới so sánh hai số đứng đầu thôi. Mình tính kết quả mỗi bên trước rồi mới so sánh nhé.
8. T2 So sánh: 4 × 6 ? 6 : 3. Điền dấu <, = hay >? → {= | ✓> | <}
    ✗ = [wrong-sign] → (câu chung)
    ✗ < [compare-factors] → Bạn mới so sánh hai số đứng đầu thôi. Mình tính kết quả mỗi bên trước rồi mới so sánh nhé.
9. T3 So sánh: 6 × 9 ? 20 : 4. Điền dấu <, = hay >? → {= | ✓> | <}
    ✗ = [wrong-sign] → (câu chung)
    ✗ < [compare-factors] → Bạn mới so sánh hai số đứng đầu thôi. Mình tính kết quả mỗi bên trước rồi mới so sánh nhé.
10. T1 So sánh: 2 × 5 ? 5 × 2. Điền dấu <, = hay >? → {✓= | > | <}
    ✗ > [wrong-sign] → (câu chung)
    ✗ < [compare-factors] → Bạn mới so sánh hai số đứng đầu thôi. Mình tính kết quả mỗi bên trước rồi mới so sánh nhé.
11. T2 So sánh: 10 : 2 ? 35 : 5. Điền dấu <, = hay >? → {= | ✓< | >}
    ✗ = [wrong-sign] → (câu chung)
    ✗ > [wrong-sign] → (câu chung)
12. T3 So sánh: 3 × 4 ? 2 × 6. Điền dấu <, = hay >? → {> | ✓= | <}
    ✗ > [compare-factors] → Bạn mới so sánh hai số đứng đầu thôi. Mình tính kết quả mỗi bên trước rồi mới so sánh nhé.
    ✗ < [wrong-sign] → (câu chung)

### filter-threshold (`table-facts-compare`)

1. T2 Bốn phép tính: 5 × 9; 4 × 9; 2 × 5; 3 × 2. Chọn tất cả các phép tính có kết quả nhỏ hơn 30. → {5 × 9 | 4 × 9 | ✓2 × 5 | ✓3 × 2}
2. T3 Bốn phép tính: 6 × 5; 5 × 10; 4 × 3; 2 × 2. Chọn tất cả các phép tính có kết quả nhỏ hơn 20. → {6 × 5 | 5 × 10 | ✓4 × 3 | ✓2 × 2}
3. T2 Bốn phép tính: 4 × 3; 5 × 3; 3 × 7; 4 × 6. Chọn tất cả các phép tính có kết quả lớn hơn 20. → {4 × 3 | 5 × 3 | ✓3 × 7 | ✓4 × 6}
4. T3 Bốn phép tính: 8 × 10; 3 × 7; 8 × 8; 7 × 6. Chọn tất cả các phép tính có kết quả nhỏ hơn 60. → {8 × 10 | ✓3 × 7 | 8 × 8 | ✓7 × 6}
5. T2 Bốn phép tính: 3 × 8; 4 × 10; 4 × 7; 2 × 10. Chọn tất cả các phép tính có kết quả lớn hơn 25. → {3 × 8 | ✓4 × 10 | ✓4 × 7 | 2 × 10}
6. T3 Bốn phép tính: 9 × 5; 8 × 7; 9 × 2; 9 × 6. Chọn tất cả các phép tính có kết quả nhỏ hơn 50. → {✓9 × 5 | 8 × 7 | ✓9 × 2 | 9 × 6}
7. T2 Bốn phép tính: 2 × 2; 4 × 3; 3 × 3; 3 × 5. Chọn tất cả các phép tính có kết quả nhỏ hơn 10. → {✓2 × 2 | 4 × 3 | ✓3 × 3 | 3 × 5}
8. T3 Bốn phép tính: 7 × 6; 9 × 4; 2 × 2; 4 × 3. Chọn tất cả các phép tính có kết quả lớn hơn 30. → {✓7 × 6 | ✓9 × 4 | 2 × 2 | 4 × 3}
9. T2 Bốn phép tính: 4 × 9; 5 × 4; 3 × 4; 5 × 2. Chọn tất cả các phép tính có kết quả lớn hơn 15. → {✓4 × 9 | ✓5 × 4 | 3 × 4 | 5 × 2}
10. T3 Bốn phép tính: 8 × 10; 8 × 6; 2 × 10; 3 × 4. Chọn tất cả các phép tính có kết quả lớn hơn 40. → {✓8 × 10 | ✓8 × 6 | 2 × 10 | 3 × 4}
11. T2 Bốn phép tính: 4 × 9; 2 × 8; 3 × 10; 4 × 10. Chọn tất cả các phép tính có kết quả lớn hơn 35. → {✓4 × 9 | 2 × 8 | 3 × 10 | ✓4 × 10}
12. T3 Bốn phép tính: 5 × 2; 5 × 10; 8 × 9; 3 × 3. Chọn tất cả các phép tính có kết quả lớn hơn 40. → {5 × 2 | ✓5 × 10 | ✓8 × 9 | 3 × 3}

### factor-pair (`table-facts-compare`)

1. T2 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 45. Đó là phép nhân nào? → {5 × 8 | 5 × 10 | ✓5 × 9 | 4 × 9}
    ✗ 5 × 8 [near-miss] → (câu chung)
    ✗ 5 × 10 [near-miss] → (câu chung)
    ✗ 4 × 9 [near-miss] → (câu chung)
2. T3 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 30. Đó là phép nhân nào? → {6 × 4 | 5 × 5 | 6 × 6 | ✓6 × 5}
    ✗ 6 × 4 [near-miss] → (câu chung)
    ✗ 5 × 5 [near-miss] → (câu chung)
    ✗ 6 × 6 [near-miss] → (câu chung)
3. T2 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 12. Đó là phép nhân nào? → {4 × 2 | ✓4 × 3 | 4 × 8 | 5 × 3}
    ✗ 4 × 2 [near-miss] → (câu chung)
    ✗ 4 × 8 [sum-not-product] → Bạn đang cộng: 4 + 8 = 12. Đề hỏi phép nhân có tích bằng 12 nhé.
    ✗ 5 × 3 [near-miss] → (câu chung)
4. T3 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 80. Đó là phép nhân nào? → {✓8 × 10 | 8 × 9 | 7 × 10 | 9 × 10}
    ✗ 8 × 9 [near-miss] → (câu chung)
    ✗ 7 × 10 [near-miss] → (câu chung)
    ✗ 9 × 10 [near-miss] → (câu chung)
5. T2 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 24. Đó là phép nhân nào? → {3 × 9 | 2 × 8 | ✓3 × 8 | 4 × 8}
    ✗ 3 × 9 [near-miss] → (câu chung)
    ✗ 2 × 8 [near-miss] → (câu chung)
    ✗ 4 × 8 [near-miss] → (câu chung)
6. T3 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 45. Đó là phép nhân nào? → {10 × 5 | 8 × 5 | 9 × 4 | ✓9 × 5}
    ✗ 10 × 5 [near-miss] → (câu chung)
    ✗ 8 × 5 [near-miss] → (câu chung)
    ✗ 9 × 4 [near-miss] → (câu chung)
7. T2 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 6. Đó là phép nhân nào? → {3 × 3 | ✓3 × 2 | 2 × 2 | 2 × 4}
    ✗ 3 × 3 [near-miss] → (câu chung)
    ✗ 2 × 2 [near-miss] → (câu chung)
    ✗ 2 × 4 [sum-not-product] → Bạn đang cộng: 2 + 4 = 6. Đề hỏi phép nhân có tích bằng 6 nhé.
8. T3 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 42. Đó là phép nhân nào? → {7 × 5 | 6 × 6 | 8 × 6 | ✓7 × 6}
    ✗ 7 × 5 [near-miss] → (câu chung)
    ✗ 6 × 6 [near-miss] → (câu chung)
    ✗ 8 × 6 [near-miss] → (câu chung)
9. T2 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 36. Đó là phép nhân nào? → {3 × 9 | ✓4 × 9 | 4 × 8 | 5 × 9}
    ✗ 3 × 9 [near-miss] → (câu chung)
    ✗ 4 × 8 [near-miss] → (câu chung)
    ✗ 5 × 9 [near-miss] → (câu chung)
10. T3 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 80. Đó là phép nhân nào? → {8 × 9 | 7 × 10 | ✓8 × 10 | 9 × 10}
    ✗ 8 × 9 [near-miss] → (câu chung)
    ✗ 7 × 10 [near-miss] → (câu chung)
    ✗ 9 × 10 [near-miss] → (câu chung)
11. T2 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 10. Đó là phép nhân nào? → {3 × 7 | ✓2 × 5 | 3 × 5 | 2 × 6}
    ✗ 3 × 7 [sum-not-product] → Bạn đang cộng: 3 + 7 = 10. Đề hỏi phép nhân có tích bằng 10 nhé.
    ✗ 3 × 5 [near-miss] → (câu chung)
    ✗ 2 × 6 [near-miss] → (câu chung)
12. T3 Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng 10. Đó là phép nhân nào? → {5 × 5 | 4 × 2 | 5 × 3 | ✓5 × 2}
    ✗ 5 × 5 [sum-not-product] → Bạn đang cộng: 5 + 5 = 10. Đề hỏi phép nhân có tích bằng 10 nhé.
    ✗ 4 × 2 [near-miss] → (câu chung)
    ✗ 5 × 3 [near-miss] → (câu chung)

### grid-read (`table-facts-compare`)

1. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [4 5 6 7] rows: 6| 24 30 36 42 / 7| 28 35 42 49 / 8| 32 ? 48 56 / 9| 36 45 54 63 Ô có dấu ? là số nào? → {32 | 64 | ✓40 | 50}
    ✗ 32 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 5 ở trên cùng nhé.
    ✗ 64 [near-miss] → (câu chung)
    ✗ 50 [near-miss] → (câu chung)
2. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [3 4 5 6] rows: 4| 12 16 20 24 / 5| 15 20 ? 30 / 6| 18 24 30 36 / 7| 21 28 35 42 Ô có dấu ? là số nào? → {20 | 40 | 30 | ✓25}
    ✗ 20 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 5 ở trên cùng nhé.
    ✗ 40 [near-miss] → (câu chung)
    ✗ 30 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 5 ở trên cùng nhé.
3. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [2 3 4 5] rows: 4| 8 12 16 20 / 5| 10 15 20 25 / 6| 12 ? 24 30 / 7| 14 21 28 35 Ô có dấu ? là số nào? → {36 | 15 | 12 | ✓18}
    ✗ 36 [near-miss] → (câu chung)
    ✗ 15 [grid-wrong-row] → Số đó cùng cột nhưng khác hàng. Bạn dò theo hàng có số 6 ở đầu nhé.
    ✗ 12 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 3 ở trên cùng nhé.
4. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [7 8 9 10] rows: 5| 35 40 45 50 / 6| 42 48 ? 60 / 7| 49 56 63 70 / 8| 56 64 72 80 Ô có dấu ? là số nào? → {45 | 15 | ✓54 | 36}
    ✗ 45 [grid-wrong-row] → Số đó cùng cột nhưng khác hàng. Bạn dò theo hàng có số 6 ở đầu nhé.
    ✗ 15 [near-miss] → (câu chung)
    ✗ 36 [near-miss] → (câu chung)
5. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [6 7 8 9] rows: 3| 18 21 24 27 / 4| 24 28 32 36 / 5| 30 35 ? 45 / 6| 36 42 48 54 Ô có dấu ? là số nào? → {32 | 45 | 16 | ✓40}
    ✗ 32 [grid-wrong-row] → Số đó cùng cột nhưng khác hàng. Bạn dò theo hàng có số 5 ở đầu nhé.
    ✗ 45 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 8 ở trên cùng nhé.
    ✗ 16 [near-miss] → (câu chung)
6. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [3 4 5 6] rows: 6| 18 24 30 36 / 7| 21 28 35 42 / 8| 24 32 ? 48 / 9| 27 36 45 54 Ô có dấu ? là số nào? → {✓40 | 32 | 25 | 45}
    ✗ 32 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 5 ở trên cùng nhé.
    ✗ 25 [near-miss] → (câu chung)
    ✗ 45 [grid-wrong-row] → Số đó cùng cột nhưng khác hàng. Bạn dò theo hàng có số 8 ở đầu nhé.
7. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [1 2 3 4] rows: 4| 4 8 12 16 / 5| 5 ? 15 20 / 6| 6 12 18 24 / 7| 7 14 21 28 Ô có dấu ? là số nào? → {12 | 25 | 5 | ✓10}
    ✗ 12 [grid-wrong-row] → Số đó cùng cột nhưng khác hàng. Bạn dò theo hàng có số 5 ở đầu nhé.
    ✗ 25 [near-miss] → (câu chung)
    ✗ 5 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 2 ở trên cùng nhé.
8. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [2 3 4 5] rows: 4| 8 12 16 20 / 5| 10 ? 20 25 / 6| 12 18 24 30 / 7| 14 21 28 35 Ô có dấu ? là số nào? → {20 | 9 | ✓15 | 5}
    ✗ 20 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 3 ở trên cùng nhé.
    ✗ 9 [near-miss] → (câu chung)
    ✗ 5 [near-miss] → (câu chung)
9. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [7 8 9 10] rows: 4| 28 32 36 40 / 5| 35 40 45 50 / 6| 42 ? 54 60 / 7| 49 56 63 70 Ô có dấu ? là số nào? → {54 | 42 | 64 | ✓48}
    ✗ 54 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 8 ở trên cùng nhé.
    ✗ 42 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 8 ở trên cùng nhé.
    ✗ 64 [near-miss] → (câu chung)
10. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [7 8 9 10] rows: 6| 42 48 54 60 / 7| 49 56 63 70 / 8| 56 ? 72 80 / 9| 63 72 81 90 Ô có dấu ? là số nào? → {16 | 72 | 56 | ✓64}
    ✗ 16 [near-miss] → (câu chung)
    ✗ 72 [grid-wrong-row] → Số đó cùng cột nhưng khác hàng. Bạn dò theo hàng có số 8 ở đầu nhé.
    ✗ 56 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 8 ở trên cùng nhé.
11. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [4 5 6 7] rows: 2| 8 10 12 14 / 3| 12 15 ? 21 / 4| 16 20 24 28 / 5| 20 25 30 35 Ô có dấu ? là số nào? → {12 | 36 | ✓18 | 21}
    ✗ 12 [grid-wrong-row] → Số đó cùng cột nhưng khác hàng. Bạn dò theo hàng có số 3 ở đầu nhé.
    ✗ 36 [near-miss] → (câu chung)
    ✗ 21 [grid-wrong-column] → Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số 6 ở trên cùng nhé.
12. T3 Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.
    grid cols [1 2 3 4] rows: 4| 4 8 12 16 / 5| 5 10 ? 20 / 6| 6 12 18 24 / 7| 7 14 21 28 Ô có dấu ? là số nào? → {12 | 25 | 18 | ✓15}
    ✗ 12 [grid-wrong-row] → Số đó cùng cột nhưng khác hàng. Bạn dò theo hàng có số 5 ở đầu nhé.
    ✗ 25 [near-miss] → (câu chung)
    ✗ 18 [grid-wrong-row] → Số đó cùng cột nhưng khác hàng. Bạn dò theo hàng có số 5 ở đầu nhé.

## Review round (review-p08-tables.md)

- **grid-read elimination (SHOULD-FIX 1, 2):** wrong options were all neighbour cells, so "pick the number not in the grid" always won, and r = c left only 3 options. Now 1–2 options are values not printed in the slice, tagged `near-miss` (generic sentence); the grid tags stay only on printed neighbour cells. Tests over 3 000 seeds × 3 tiers: always 4 distinct options, and at least two options are missing from the grid.
- **factor-pair tables (SHOULD-FIX 3):** every option, including the sum pair, keeps one factor in the tier's tables and both in 2..10 (no `7 × 9` at T2). Two more one-factor-off pairs (b ± 3) keep 4 options when p is small. Tested over 3 000 seeds at T2 and T3.
- **Round thresholds (NIT 4):** X is a multiple of 10, else of 5, strictly between the 2nd and 3rd result; the draw retries up to 50 times, then falls back to a fixed spaced set (never needed in 6 000 seeds).
- **Equal comparisons (NIT 6):** equal draws take a pair with different factors two times in three when the tier has one (T1 has only `2 × 10 / 5 × 4`). Tested: at T2 and T3 at least half of the equal items are not a swapped pair.
- **Grid picture (NIT 8):** `×` in the corner, aria label "Bảng nhân". No parity screenshot shows this scene (the parity `book-table-7` is the book menu, not the dialog scene).
- **Test file size (NIT 10):** the new checks live in `table-facts-compare-distractor-quality.test.ts`; `table-facts-compare-generators.test.ts` is under 200 lines.
- **Seed-equal:** the 46 pinned skills still match; only `table-facts-compare` draws change.
