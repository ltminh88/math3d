# Coverage P09: gấp/giảm one step, choose the sign, compare expressions, convenient computation, missing digit in × and : (Math plan Phase 9)

Phase: 9 of "Toán 3 đủ dạng bài" (`plans/261130-1530-math3-full-exercise-types/`).
Branch: `reviewer/math3-p09-expressions` (review fixes on `reviewer/math3-p09-expressions-fix`, see "Review round" at the end), stacked on `reviewer/math3-p08-tables` (PR #162), which stacks on #161 (P6).
Audit: `research/audit-math-sgk-coverage.md` §1 B24, B27, B29, B38, B40–B42, B72, B78; §3 items 5, 9, 10, 13; §4 gaps 8–9.
Counts and generic type names only. No book sentences, numbers or pictures.

## What this phase adds

Two new ids (M5: the topics had none), appended at the end of `SKILL_CATALOG` (`MATH_P9_ENTRIES`), and forms inside six existing skills.

| Skill | Lessons | Form | Tier | What the child does |
|---|---|---|---|---|
| `times-more-vs-times` (new, word-problem family) | B24, B27 (B29 through its mix) | gap-one-step | T1+ | "Gấp 6 lên 4 lần. Được bao nhiêu?", or two children: "Số viên bi của Nam gấp 4 lần số viên bi của Mai". Number pad. a 2–10 at T1 (2–20, 2–25 later), n from the tier's tables. Bare form ≤ 100; a story keeps the start count and the answer ≤ 40, with nouns a child owns many of (viên bi, cái kẹo, bông hoa, bút sáp) |
| same | | them-vs-gap | T2+ | "Bắt đầu từ số a": two questions, "thêm n" and "gấp lên n lần", in a random order. Both show the same four numbers a + n, a × n, a − n, a : n (distinct, ≥ 1, ≤ 100), so the second question cannot be answered by elimination |
| same | | chain | T3 | "a → gấp lên n lần → ? → bớt đi d → ?" (gấp or giảm, then thêm or bớt), two number pads; every box a whole number 1–100 |
| same | | giam-one-step | T1+ | "Giảm 48 đi 6 lần", or "Số viên bi của Khang bằng số viên bi của Ngọc giảm đi 7 lần". Bare ≤ 100; a story keeps the start count ≤ 40 |
| same | | bot-vs-giam | T2+ | the mirror of them-vs-gap: "bớt đi n" and "giảm đi n lần" over the same four numbers |
| `expr-choose-sign` (new, expression family) | B42, B78 | choose-sign | T1–T2 | "a ? b = c": tap + − × or :. T1: b 2–5, a ≤ 20, c ≤ 50; T2: b 2–9, numbers to 100. All four signs are tried: exactly one is right; : only when exact; no ×1, :1 or :0 |
| same | | choose-sign-two | T3 | "a ? b ? c = d", one sign per blank, usual order of operations; all 16 sign pairs are tried (exact values), exactly one is right |
| `expr-order` | B38 (B40, B42 through mixes) | compare-expr | T2+ | "So sánh hai biểu thức: 4 + 5 × 3 ? (4 + 5) × 3", choose < = >. Half the items are the same numbers with and without brackets (half of those `m × s − u ? m × (s − u)`, where the brackets make it smaller), half are two order expressions (equal on purpose 1 in 3) |
| `expr-brackets` | B38 (B40, B42) | convenient | T2+ | "Tính bằng cách thuận tiện: 9 + 38 + 22" or "5 × 3 × 2": first pick the quick grouping (3 options; exactly one pair makes a round ten, never the first two numbers), then the value |
| `mul-3d-1d`, `div-3d-1d` | B36, B37 (B41 through its mix) | missing-digit | T2+ | "Tìm chữ số thích hợp thay cho dấu ?: 2?3 × 4 = 812" (T2: one digit of the long factor, product, dividend or quotient) or one digit on each side of "=" (T3). Every filling 0–9 is tried (no leading zero); only one-solution equations are used |
| `mul-4d-1d`, `div-4d-1d`, `mul-5d-1d`, `div-5d-1d` | B56, B57, B70, B71 (B72, B78 through mixes) | missing-digit | T2+ | the same in the lesson's range (10 000, 100 000); numbers render SGK-grouped (`1 4?5 × 7 = ? 835`) |

- **Weights:** the mul/div skills draw calc 2 : missing-digit 1 from T2; `times-more-vs-times` draws its eligible forms uniformly (T1: gấp, giảm; T2: + both contrasts; T3: + chain); `expr-order` and `expr-brackets` draw legacy / new form 1 : 1 from T2. T1 of the expression skills and of the mul/div skills keeps the legacy item only.
- **Garden:** the seed-bag round of the garden level splits an expression's value into steps (first part, its value, the rest), so it keeps drawing the legacy value item (`BAG_VALUE_ITEMS` in `garden-expression-steps.ts`). Garden items are byte-identical to before. The tower and cave reasoning rounds use the generic step kit and can draw the new expression forms at T2+.
- **Wrong-answer explainers** (`src/practice/wrong-answer-times-signs.ts`, through the bug registry): `them-not-gap` / `gap-not-them` and `bot-not-giam` / `giam-not-bot` name the operation the child picked and the one asked ("Bạn đang thêm 2. Gấp 20 lên 2 lần là lấy 20 nhân với 2 nhé."). The same two hints fire on the number pad of the one-step forms when the child types a + n (gấp) or a − n (giảm). `sign-mismatch` asks the child to try the sign they picked ("Thử tính 12 × 4 xem được bao nhiêu. Có bằng 16 không nhỉ?"), only when that value is a whole number 0–100, else the generic sentence; T3 keeps the generic sentence. `not-round-pair` says the slower grouping is right but slow (+ and × worded apart). The opposite operation (`wrong-inverse`), an unrelated one (`wrong-step`), a left-to-right slip (`left-to-right`) and other wrong signs (`wrong-sign`) keep the generic sentence. No explanation states the answer.
- **Content rules:** every number in the reasoning forms is ≤ 100 (gấp/giảm stories ≤ 40); the mul/div forms stay in the lesson's range. No division by 0, no remainder.
- **Strings:** new keys in `src/reasoning/reasoning-format-strings.ts` (vi + en); the arithmetic renderer falls back to them. `Misconception` moved to `src/reasoning/reasoning-misconceptions.ts` to keep `reasoning-types.ts` under 200 lines (re-exported, no import changed).

## Coverage table

| Lesson | SGK exercise types (generic, count ≈) | Game forms before | Game forms after |
|---|---|---|---|
| B24 (gấp lên nhiều lần) | ≈5: table "thêm n" vs "gấp n lần", chain diagram, gấp word problems | `wp-times-then-add/sub` (two steps) | + `times-more-vs-times`: gấp one step (bare + story, T1+), thêm–gấp contrast (T2+), chain (T3) |
| B27 (giảm đi nhiều lần) | ≈5: gấp/giảm table, diagram, giảm word problems, find the divisor | `wp-divide-then-add/sub` (`div-reduce-times` linked to B37 only) | + `times-more-vs-times` linked here: giảm one step ≤ 100 (T1+), both contrasts (T2+). `div-reduce-times` stays B37 only |
| B29 (mixed practice) | ≈5: + chains of gấp/giảm/thêm/bớt | mix B23–B28 | + chain (T3) and both contrasts through mixOf(24, 27) |
| B38 (number expressions) | ≈6: value, order, brackets, pick the value, larger/smaller expression, convenient | `expr-*`, logic | + compare-expr (T2+), convenient + and × (T2+) |
| B40 (mixed practice) | ≈6: + convenient × of three numbers | mix B36–B39 | + convenient (`2 × 7 × 5`), missing-digit in 3-digit × and : through mixOf(36, 37, 38) |
| B41 (review × :) | ≈9: + missing digit in × / :, choose the answer | mix | + missing-digit (`mul-3d-1d`, `div-3d-1d`, T2+) |
| B42 (review expressions) | ≈7: + choose the sign, expressions above a number | mix B38 | + `expr-choose-sign` (T1–T3), compare-expr and convenient through mixOf(38) |
| B72 (mixed practice) | ≈7 | mix B70–B71 | + missing-digit in 5-digit × and : (T2+) |
| B78 (review × : to 100 000) | ≈10: + unit-price problems, choose the sign | mix B56, B57, B70, B71 | + `expr-choose-sign`, missing-digit in 4–5-digit × and : |

## What stays open in these lessons

- "Expressions above a number" (filter expressions by a threshold) in B42: not built; P3's filter form covers large add/sub only. Left for Phase 12's re-audit.
- "Find the divisor" in B27 is covered by `unknown-mul-div`, not by a giảm form.
- The contrast pool is curriculum-bound: (a, n) with a = k · n, 2 ≤ k ≤ ⌊100 / n²⌋ and four distinct results 1–100 gives exactly 43 pairs at T2/T3 (n = 2: 23, n = 3: 10, n = 4: 5, n = 5: 3, n = 6: 1, n = 7: 1; n = 8, 9 none) and 41 at T1. Tested.
- B24 and B27 share `times-more-vs-times`, so a B24 run can draw a giảm item (B27 content, 3 lessons later; numbers ≤ 100 and division by the tables, which the child already has from B13). The generator does not know the lesson.
- `expr-choose-sign` T3 rarely sets a left-to-right trap (about 2 % of items): it appears only when another sign pair works when read left to right.

## Fingerprints, meter, golden

- **Fingerprints (M5):** every form has its own story key (`gapBare`/`gapStory`, `contrastStart`, `chain*`; `giamBare`/`giamStory`; `chooseSign`, `chooseSignTwo`; `compareExpr`; `convenientCalc`; `missingDigitEq`, `missingDigitsEq`). Tests prove the `times-more-vs-times` forms never share a fingerprint (gap ≥ 300, contrast ≥ 60, chain ≥ 300 distinct) and check pool floors for every other form over 2 000 seeds per tier.
- **Meter** (`repeat-report.test.ts`, "Toán P9", 2000 draws):

  | Skill | before (T1 / T2 / T3) | after | bars |
  |---|---|---|---|
  | `times-more-vs-times` | new | 926 / 842 / 1104 | 900 / 800 / 1050 |
  | `expr-choose-sign` | new | 166 / 1031 / 1756 | 150 / 950 / 1650 |
  | `div-reduce-times` | 48 / 1336 / 801 | 48 / 1336 / 801 (unchanged, B37 only) | none |
  | `mul-3d-1d` | 178 / 447 / 528 | 178 / 1001 / 1083 | 170 / 900 / 1000 |
  | `div-3d-1d` | 425 / 593 / 224 | 423 / 1144 / 749 | 400 / 1050 / 680 |
  | `expr-order` | 1729 / 1729 / 1995 | 1740 / 1895 / 1966 | (table A only) |
  | `expr-brackets` | 1778 / 1717 / 1886 | 1720 / 1646 / 1683 | (table A only) |

  `expr-brackets` T3 dips the same way (the convenient pool is smaller than the bracket pool).
- **Lesson repeat (forms off):** B78 drops out of the > 2 % list (now 0.000): `expr-choose-sign` joins it and the missing-digit forms widen the pools it mixes. The count goes 17 → 16. With box advance, every listed lesson keeps its value.
- **Seed-equal:** `arithmetic-seed-equal.test.ts` keeps its pins for every arithmetic skill except the six P9 changes on purpose (`mul-3d-1d`, `div-3d-1d`, `mul-4d-1d`, `div-4d-1d`, `mul-5d-1d`, `div-5d-1d`; the form draw shifts T1 too). A new `src/practice/catalog-seed-equal.test.ts` pins every other non-English catalog skill (110 skills, all families), measured on the P8 branch before this phase; only `expr-order` and `expr-brackets` were re-pinned. `div-reduce-times` keeps its old pin `ae6ec4fd`. `generate-golden-traces.mjs --check`: byte-identical.

## Effect on stars

B24 and B42 gain a skill; B27 gains `times-more-vs-times`; B78 gains `expr-choose-sign`; B29 and B40 reach them through their mixes. A child who already has stars there must attempt the new skill before the lesson shows its stars again (same trade-off as P5, P6, P8, P10). The new ids join daily practice only after their first attempt.

## Samples (12 per form, vi, generated; ✓ = correct, [tag] = trap, → the explanation shown for a wrong pick)

### gap-one-step (`times-more-vs-times`)

Re-sampled after the review (story counts ≤ 40, new nouns): see "Review round" → gapBare / gapStory.

### them-vs-gap (`times-more-vs-times`)

1. T2 Bắt đầu từ số 20.
    Gấp lên 2 lần thì được số nào? → {10 | 22 | ✓40 | 18}
      ✗ 10 [wrong-inverse] → (câu chung)
      ✗ 22 [them-not-gap] → Bạn đang thêm 2. Gấp 20 lên 2 lần là lấy 20 nhân với 2 nhé.
      ✗ 18 [wrong-step] → (câu chung)
    Thêm 2 đơn vị thì được số nào? → {10 | ✓22 | 40 | 18}
      ✗ 10 [wrong-step] → (câu chung)
      ✗ 40 [gap-not-them] → Bạn đang gấp lên 2 lần. Thêm 2 đơn vị chỉ là cộng thêm 2 thôi nhé.
      ✗ 18 [wrong-inverse] → (câu chung)
2. T3 Bắt đầu từ số 15.
    Gấp lên 3 lần thì được số nào? → {12 | 5 | ✓45 | 18}
      ✗ 12 [wrong-step] → (câu chung)
      ✗ 5 [wrong-inverse] → (câu chung)
      ✗ 18 [them-not-gap] → Bạn đang thêm 3. Gấp 15 lên 3 lần là lấy 15 nhân với 3 nhé.
    Thêm 3 đơn vị thì được số nào? → {45 | 12 | ✓18 | 5}
      ✗ 45 [gap-not-them] → Bạn đang gấp lên 3 lần. Thêm 3 đơn vị chỉ là cộng thêm 3 thôi nhé.
      ✗ 12 [wrong-inverse] → (câu chung)
      ✗ 5 [wrong-step] → (câu chung)
3. T3 Bắt đầu từ số 16.
    Thêm 4 đơn vị thì được số nào? → {12 | 64 | ✓20 | 4}
      ✗ 12 [wrong-inverse] → (câu chung)
      ✗ 64 [gap-not-them] → Bạn đang gấp lên 4 lần. Thêm 4 đơn vị chỉ là cộng thêm 4 thôi nhé.
      ✗ 4 [wrong-step] → (câu chung)
    Gấp lên 4 lần thì được số nào? → {20 | 4 | 12 | ✓64}
      ✗ 20 [them-not-gap] → Bạn đang thêm 4. Gấp 16 lên 4 lần là lấy 16 nhân với 4 nhé.
      ✗ 4 [wrong-inverse] → (câu chung)
      ✗ 12 [wrong-step] → (câu chung)
4. T2 Bắt đầu từ số 20.
    Gấp lên 2 lần thì được số nào? → {✓40 | 10 | 22 | 18}
      ✗ 10 [wrong-inverse] → (câu chung)
      ✗ 22 [them-not-gap] → Bạn đang thêm 2. Gấp 20 lên 2 lần là lấy 20 nhân với 2 nhé.
      ✗ 18 [wrong-step] → (câu chung)
    Thêm 2 đơn vị thì được số nào? → {10 | 40 | ✓22 | 18}
      ✗ 10 [wrong-step] → (câu chung)
      ✗ 40 [gap-not-them] → Bạn đang gấp lên 2 lần. Thêm 2 đơn vị chỉ là cộng thêm 2 thôi nhé.
      ✗ 18 [wrong-inverse] → (câu chung)
5. T2 Bắt đầu từ số 20.
    Gấp lên 4 lần thì được số nào? → {✓80 | 24 | 5 | 16}
      ✗ 24 [them-not-gap] → Bạn đang thêm 4. Gấp 20 lên 4 lần là lấy 20 nhân với 4 nhé.
      ✗ 5 [wrong-inverse] → (câu chung)
      ✗ 16 [wrong-step] → (câu chung)
    Thêm 4 đơn vị thì được số nào? → {16 | 5 | 80 | ✓24}
      ✗ 16 [wrong-inverse] → (câu chung)
      ✗ 5 [wrong-step] → (câu chung)
      ✗ 80 [gap-not-them] → Bạn đang gấp lên 4 lần. Thêm 4 đơn vị chỉ là cộng thêm 4 thôi nhé.
6. T2 Bắt đầu từ số 14.
    Gấp lên 7 lần thì được số nào? → {7 | ✓98 | 2 | 21}
      ✗ 7 [wrong-step] → (câu chung)
      ✗ 2 [wrong-inverse] → (câu chung)
      ✗ 21 [them-not-gap] → Bạn đang thêm 7. Gấp 14 lên 7 lần là lấy 14 nhân với 7 nhé.
    Thêm 7 đơn vị thì được số nào? → {98 | ✓21 | 2 | 7}
      ✗ 98 [gap-not-them] → Bạn đang gấp lên 7 lần. Thêm 7 đơn vị chỉ là cộng thêm 7 thôi nhé.
      ✗ 2 [wrong-step] → (câu chung)
      ✗ 7 [wrong-inverse] → (câu chung)
7. T2 Bắt đầu từ số 16.
    Gấp lên 2 lần thì được số nào? → {✓32 | 14 | 18 | 8}
      ✗ 14 [wrong-step] → (câu chung)
      ✗ 18 [them-not-gap] → Bạn đang thêm 2. Gấp 16 lên 2 lần là lấy 16 nhân với 2 nhé.
      ✗ 8 [wrong-inverse] → (câu chung)
    Thêm 2 đơn vị thì được số nào? → {14 | 8 | ✓18 | 32}
      ✗ 14 [wrong-inverse] → (câu chung)
      ✗ 8 [wrong-step] → (câu chung)
      ✗ 32 [gap-not-them] → Bạn đang gấp lên 2 lần. Thêm 2 đơn vị chỉ là cộng thêm 2 thôi nhé.
8. T3 Bắt đầu từ số 15.
    Thêm 3 đơn vị thì được số nào? → {5 | 12 | 45 | ✓18}
      ✗ 5 [wrong-step] → (câu chung)
      ✗ 12 [wrong-inverse] → (câu chung)
      ✗ 45 [gap-not-them] → Bạn đang gấp lên 3 lần. Thêm 3 đơn vị chỉ là cộng thêm 3 thôi nhé.
    Gấp lên 3 lần thì được số nào? → {✓45 | 12 | 5 | 18}
      ✗ 12 [wrong-step] → (câu chung)
      ✗ 5 [wrong-inverse] → (câu chung)
      ✗ 18 [them-not-gap] → Bạn đang thêm 3. Gấp 15 lên 3 lần là lấy 15 nhân với 3 nhé.
9. T3 Bắt đầu từ số 27.
    Gấp lên 3 lần thì được số nào? → {9 | 24 | 30 | ✓81}
      ✗ 9 [wrong-inverse] → (câu chung)
      ✗ 24 [wrong-step] → (câu chung)
      ✗ 30 [them-not-gap] → Bạn đang thêm 3. Gấp 27 lên 3 lần là lấy 27 nhân với 3 nhé.
    Thêm 3 đơn vị thì được số nào? → {24 | 9 | ✓30 | 81}
      ✗ 24 [wrong-inverse] → (câu chung)
      ✗ 9 [wrong-step] → (câu chung)
      ✗ 81 [gap-not-them] → Bạn đang gấp lên 3 lần. Thêm 3 đơn vị chỉ là cộng thêm 3 thôi nhé.
10. T2 Bắt đầu từ số 14.
    Thêm 7 đơn vị thì được số nào? → {2 | 7 | 98 | ✓21}
      ✗ 2 [wrong-step] → (câu chung)
      ✗ 7 [wrong-inverse] → (câu chung)
      ✗ 98 [gap-not-them] → Bạn đang gấp lên 7 lần. Thêm 7 đơn vị chỉ là cộng thêm 7 thôi nhé.
    Gấp lên 7 lần thì được số nào? → {7 | 21 | ✓98 | 2}
      ✗ 7 [wrong-step] → (câu chung)
      ✗ 21 [them-not-gap] → Bạn đang thêm 7. Gấp 14 lên 7 lần là lấy 14 nhân với 7 nhé.
      ✗ 2 [wrong-inverse] → (câu chung)
11. T2 Bắt đầu từ số 20.
    Thêm 4 đơn vị thì được số nào? → {80 | 16 | ✓24 | 5}
      ✗ 80 [gap-not-them] → Bạn đang gấp lên 4 lần. Thêm 4 đơn vị chỉ là cộng thêm 4 thôi nhé.
      ✗ 16 [wrong-inverse] → (câu chung)
      ✗ 5 [wrong-step] → (câu chung)
    Gấp lên 4 lần thì được số nào? → {✓80 | 24 | 16 | 5}
      ✗ 24 [them-not-gap] → Bạn đang thêm 4. Gấp 20 lên 4 lần là lấy 20 nhân với 4 nhé.
      ✗ 16 [wrong-step] → (câu chung)
      ✗ 5 [wrong-inverse] → (câu chung)
12. T2 Bắt đầu từ số 33.
    Gấp lên 3 lần thì được số nào? → {✓99 | 11 | 30 | 36}
      ✗ 11 [wrong-inverse] → (câu chung)
      ✗ 30 [wrong-step] → (câu chung)
      ✗ 36 [them-not-gap] → Bạn đang thêm 3. Gấp 33 lên 3 lần là lấy 33 nhân với 3 nhé.
    Thêm 3 đơn vị thì được số nào? → {30 | ✓36 | 11 | 99}
      ✗ 30 [wrong-inverse] → (câu chung)
      ✗ 11 [wrong-step] → (câu chung)
      ✗ 99 [gap-not-them] → Bạn đang gấp lên 3 lần. Thêm 3 đơn vị chỉ là cộng thêm 3 thôi nhé.

### chain (`times-more-vs-times`)

1. T3 Điền số vào dấu ?: 16 → gấp lên 4 lần → ? → bớt đi 14 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 64
    Số ở dấu ? thứ hai là bao nhiêu? → 50
2. T3 Điền số vào dấu ?: 10 → gấp lên 3 lần → ? → thêm 2 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 30
    Số ở dấu ? thứ hai là bao nhiêu? → 32
3. T3 Điền số vào dấu ?: 18 → gấp lên 3 lần → ? → thêm 14 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 54
    Số ở dấu ? thứ hai là bao nhiêu? → 68
4. T3 Điền số vào dấu ?: 10 → gấp lên 7 lần → ? → bớt đi 7 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 70
    Số ở dấu ? thứ hai là bao nhiêu? → 63
5. T3 Điền số vào dấu ?: 18 → giảm đi 9 lần → ? → thêm 3 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 2
    Số ở dấu ? thứ hai là bao nhiêu? → 5
6. T3 Điền số vào dấu ?: 6 → gấp lên 9 lần → ? → thêm 20 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 54
    Số ở dấu ? thứ hai là bao nhiêu? → 74
7. T3 Điền số vào dấu ?: 40 → giảm đi 5 lần → ? → bớt đi 7 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 8
    Số ở dấu ? thứ hai là bao nhiêu? → 1
8. T3 Điền số vào dấu ?: 36 → giảm đi 2 lần → ? → thêm 3 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 18
    Số ở dấu ? thứ hai là bao nhiêu? → 21
9. T3 Điền số vào dấu ?: 95 → giảm đi 5 lần → ? → bớt đi 13 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 19
    Số ở dấu ? thứ hai là bao nhiêu? → 6
10. T3 Điền số vào dấu ?: 14 → gấp lên 6 lần → ? → thêm 7 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 84
    Số ở dấu ? thứ hai là bao nhiêu? → 91
11. T3 Điền số vào dấu ?: 11 → gấp lên 7 lần → ? → bớt đi 3 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 77
    Số ở dấu ? thứ hai là bao nhiêu? → 74
12. T3 Điền số vào dấu ?: 8 → giảm đi 2 lần → ? → thêm 7 → ?
    Số ở dấu ? thứ nhất là bao nhiêu? → 4
    Số ở dấu ? thứ hai là bao nhiêu? → 11

### giam-one-step (now `times-more-vs-times`)

Moved to `times-more-vs-times` in the review round: see "Review round" → giamBare / giamStory.

### bot-vs-giam (now `times-more-vs-times`; same items, pool now 43 pairs)

1. T2 Bắt đầu từ số 20.
    Giảm đi 2 lần thì được số nào? → {18 | 22 | ✓10 | 40}
      ✗ 18 [bot-not-giam] → Bạn đang bớt đi 2. Giảm 20 đi 2 lần là lấy 20 chia cho 2 nhé.
      ✗ 22 [wrong-step] → (câu chung)
      ✗ 40 [wrong-inverse] → (câu chung)
    Bớt đi 2 đơn vị thì được số nào? → {10 | ✓18 | 22 | 40}
      ✗ 10 [giam-not-bot] → Bạn đang giảm đi 2 lần. Bớt đi 2 đơn vị chỉ là trừ đi 2 thôi nhé.
      ✗ 22 [wrong-inverse] → (câu chung)
      ✗ 40 [wrong-step] → (câu chung)
2. T3 Bắt đầu từ số 9.
    Bớt đi 3 đơn vị thì được số nào? → {12 | 27 | 3 | ✓6}
      ✗ 12 [wrong-inverse] → (câu chung)
      ✗ 27 [wrong-step] → (câu chung)
      ✗ 3 [giam-not-bot] → Bạn đang giảm đi 3 lần. Bớt đi 3 đơn vị chỉ là trừ đi 3 thôi nhé.
    Giảm đi 3 lần thì được số nào? → {6 | 12 | ✓3 | 27}
      ✗ 6 [bot-not-giam] → Bạn đang bớt đi 3. Giảm 9 đi 3 lần là lấy 9 chia cho 3 nhé.
      ✗ 12 [wrong-step] → (câu chung)
      ✗ 27 [wrong-inverse] → (câu chung)
3. T2 Bắt đầu từ số 20.
    Giảm đi 2 lần thì được số nào? → {✓10 | 18 | 22 | 40}
      ✗ 18 [bot-not-giam] → Bạn đang bớt đi 2. Giảm 20 đi 2 lần là lấy 20 chia cho 2 nhé.
      ✗ 22 [wrong-step] → (câu chung)
      ✗ 40 [wrong-inverse] → (câu chung)
    Bớt đi 2 đơn vị thì được số nào? → {10 | 22 | ✓18 | 40}
      ✗ 10 [giam-not-bot] → Bạn đang giảm đi 2 lần. Bớt đi 2 đơn vị chỉ là trừ đi 2 thôi nhé.
      ✗ 22 [wrong-inverse] → (câu chung)
      ✗ 40 [wrong-step] → (câu chung)
4. T3 Bắt đầu từ số 8.
    Bớt đi 4 đơn vị thì được số nào? → {32 | 12 | ✓4 | 2}
      ✗ 32 [wrong-step] → (câu chung)
      ✗ 12 [wrong-inverse] → (câu chung)
      ✗ 2 [giam-not-bot] → Bạn đang giảm đi 4 lần. Bớt đi 4 đơn vị chỉ là trừ đi 4 thôi nhé.
    Giảm đi 4 lần thì được số nào? → {32 | 4 | ✓2 | 12}
      ✗ 32 [wrong-inverse] → (câu chung)
      ✗ 4 [bot-not-giam] → Bạn đang bớt đi 4. Giảm 8 đi 4 lần là lấy 8 chia cho 4 nhé.
      ✗ 12 [wrong-step] → (câu chung)
5. T3 Bắt đầu từ số 20.
    Bớt đi 5 đơn vị thì được số nào? → {25 | 4 | 100 | ✓15}
      ✗ 25 [wrong-inverse] → (câu chung)
      ✗ 4 [giam-not-bot] → Bạn đang giảm đi 5 lần. Bớt đi 5 đơn vị chỉ là trừ đi 5 thôi nhé.
      ✗ 100 [wrong-step] → (câu chung)
    Giảm đi 5 lần thì được số nào? → {15 | ✓4 | 100 | 25}
      ✗ 15 [bot-not-giam] → Bạn đang bớt đi 5. Giảm 20 đi 5 lần là lấy 20 chia cho 5 nhé.
      ✗ 100 [wrong-inverse] → (câu chung)
      ✗ 25 [wrong-step] → (câu chung)
6. T2 Bắt đầu từ số 20.
    Giảm đi 4 lần thì được số nào? → {✓5 | 24 | 16 | 80}
      ✗ 24 [wrong-step] → (câu chung)
      ✗ 16 [bot-not-giam] → Bạn đang bớt đi 4. Giảm 20 đi 4 lần là lấy 20 chia cho 4 nhé.
      ✗ 80 [wrong-inverse] → (câu chung)
    Bớt đi 4 đơn vị thì được số nào? → {80 | 5 | 24 | ✓16}
      ✗ 80 [wrong-step] → (câu chung)
      ✗ 5 [giam-not-bot] → Bạn đang giảm đi 4 lần. Bớt đi 4 đơn vị chỉ là trừ đi 4 thôi nhé.
      ✗ 24 [wrong-inverse] → (câu chung)
7. T2 Bắt đầu từ số 14.
    Giảm đi 7 lần thì được số nào? → {98 | ✓2 | 7 | 21}
      ✗ 98 [wrong-inverse] → (câu chung)
      ✗ 7 [bot-not-giam] → Bạn đang bớt đi 7. Giảm 14 đi 7 lần là lấy 14 chia cho 7 nhé.
      ✗ 21 [wrong-step] → (câu chung)
    Bớt đi 7 đơn vị thì được số nào? → {21 | ✓7 | 2 | 98}
      ✗ 21 [wrong-inverse] → (câu chung)
      ✗ 2 [giam-not-bot] → Bạn đang giảm đi 7 lần. Bớt đi 7 đơn vị chỉ là trừ đi 7 thôi nhé.
      ✗ 98 [wrong-step] → (câu chung)
8. T3 Bắt đầu từ số 24.
    Giảm đi 2 lần thì được số nào? → {48 | 26 | 22 | ✓12}
      ✗ 48 [wrong-inverse] → (câu chung)
      ✗ 26 [wrong-step] → (câu chung)
      ✗ 22 [bot-not-giam] → Bạn đang bớt đi 2. Giảm 24 đi 2 lần là lấy 24 chia cho 2 nhé.
    Bớt đi 2 đơn vị thì được số nào? → {✓22 | 12 | 26 | 48}
      ✗ 12 [giam-not-bot] → Bạn đang giảm đi 2 lần. Bớt đi 2 đơn vị chỉ là trừ đi 2 thôi nhé.
      ✗ 26 [wrong-inverse] → (câu chung)
      ✗ 48 [wrong-step] → (câu chung)
9. T2 Bắt đầu từ số 16.
    Giảm đi 2 lần thì được số nào? → {✓8 | 32 | 18 | 14}
      ✗ 32 [wrong-inverse] → (câu chung)
      ✗ 18 [wrong-step] → (câu chung)
      ✗ 14 [bot-not-giam] → Bạn đang bớt đi 2. Giảm 16 đi 2 lần là lấy 16 chia cho 2 nhé.
    Bớt đi 2 đơn vị thì được số nào? → {32 | 8 | ✓14 | 18}
      ✗ 32 [wrong-step] → (câu chung)
      ✗ 8 [giam-not-bot] → Bạn đang giảm đi 2 lần. Bớt đi 2 đơn vị chỉ là trừ đi 2 thôi nhé.
      ✗ 18 [wrong-inverse] → (câu chung)
10. T3 Bắt đầu từ số 14.
    Bớt đi 7 đơn vị thì được số nào? → {21 | 2 | ✓7 | 98}
      ✗ 21 [wrong-inverse] → (câu chung)
      ✗ 2 [giam-not-bot] → Bạn đang giảm đi 7 lần. Bớt đi 7 đơn vị chỉ là trừ đi 7 thôi nhé.
      ✗ 98 [wrong-step] → (câu chung)
    Giảm đi 7 lần thì được số nào? → {7 | ✓2 | 98 | 21}
      ✗ 7 [bot-not-giam] → Bạn đang bớt đi 7. Giảm 14 đi 7 lần là lấy 14 chia cho 7 nhé.
      ✗ 98 [wrong-inverse] → (câu chung)
      ✗ 21 [wrong-step] → (câu chung)
11. T3 Bắt đầu từ số 21.
    Giảm đi 3 lần thì được số nào? → {18 | ✓7 | 24 | 63}
      ✗ 18 [bot-not-giam] → Bạn đang bớt đi 3. Giảm 21 đi 3 lần là lấy 21 chia cho 3 nhé.
      ✗ 24 [wrong-step] → (câu chung)
      ✗ 63 [wrong-inverse] → (câu chung)
    Bớt đi 3 đơn vị thì được số nào? → {✓18 | 63 | 24 | 7}
      ✗ 63 [wrong-step] → (câu chung)
      ✗ 24 [wrong-inverse] → (câu chung)
      ✗ 7 [giam-not-bot] → Bạn đang giảm đi 3 lần. Bớt đi 3 đơn vị chỉ là trừ đi 3 thôi nhé.
12. T2 Bắt đầu từ số 20.
    Bớt đi 4 đơn vị thì được số nào? → {24 | 80 | ✓16 | 5}
      ✗ 24 [wrong-inverse] → (câu chung)
      ✗ 80 [wrong-step] → (câu chung)
      ✗ 5 [giam-not-bot] → Bạn đang giảm đi 4 lần. Bớt đi 4 đơn vị chỉ là trừ đi 4 thôi nhé.
    Giảm đi 4 lần thì được số nào? → {✓5 | 24 | 80 | 16}
      ✗ 24 [wrong-step] → (câu chung)
      ✗ 80 [wrong-inverse] → (câu chung)
      ✗ 16 [bot-not-giam] → Bạn đang bớt đi 4. Giảm 20 đi 4 lần là lấy 20 chia cho 4 nhé.

### choose-sign (`expr-choose-sign`)

1. T1 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 20 ? 5 = 4
    Dấu cần điền là dấu nào? → {+ | − | × | ✓:}
      ✗ + [sign-mismatch] → Thử tính 20 + 5 xem được bao nhiêu. Có bằng 4 không nhỉ?
      ✗ − [sign-mismatch] → Thử tính 20 − 5 xem được bao nhiêu. Có bằng 4 không nhỉ?
      ✗ × [sign-mismatch] → Thử tính 20 × 5 xem được bao nhiêu. Có bằng 4 không nhỉ?
2. T2 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 12 ? 4 = 16
    Dấu cần điền là dấu nào? → {✓+ | − | × | :}
      ✗ − [sign-mismatch] → Thử tính 12 − 4 xem được bao nhiêu. Có bằng 16 không nhỉ?
      ✗ × [sign-mismatch] → Thử tính 12 × 4 xem được bao nhiêu. Có bằng 16 không nhỉ?
      ✗ : [sign-mismatch] → Thử tính 12 : 4 xem được bao nhiêu. Có bằng 16 không nhỉ?
3. T1 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 11 ? 4 = 7
    Dấu cần điền là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → Thử tính 11 + 4 xem được bao nhiêu. Có bằng 7 không nhỉ?
      ✗ × [sign-mismatch] → Thử tính 11 × 4 xem được bao nhiêu. Có bằng 7 không nhỉ?
      ✗ : [sign-mismatch] → (câu chung)
4. T2 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 93 ? 3 = 90
    Dấu cần điền là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → Thử tính 93 + 3 xem được bao nhiêu. Có bằng 90 không nhỉ?
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → Thử tính 93 : 3 xem được bao nhiêu. Có bằng 90 không nhỉ?
5. T1 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 9 ? 3 = 12
    Dấu cần điền là dấu nào? → {✓+ | − | × | :}
      ✗ − [sign-mismatch] → Thử tính 9 − 3 xem được bao nhiêu. Có bằng 12 không nhỉ?
      ✗ × [sign-mismatch] → Thử tính 9 × 3 xem được bao nhiêu. Có bằng 12 không nhỉ?
      ✗ : [sign-mismatch] → Thử tính 9 : 3 xem được bao nhiêu. Có bằng 12 không nhỉ?
6. T2 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 58 ? 7 = 51
    Dấu cần điền là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → Thử tính 58 + 7 xem được bao nhiêu. Có bằng 51 không nhỉ?
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
7. T1 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 19 ? 2 = 17
    Dấu cần điền là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → Thử tính 19 + 2 xem được bao nhiêu. Có bằng 17 không nhỉ?
      ✗ × [sign-mismatch] → Thử tính 19 × 2 xem được bao nhiêu. Có bằng 17 không nhỉ?
      ✗ : [sign-mismatch] → (câu chung)
8. T2 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 15 ? 3 = 5
    Dấu cần điền là dấu nào? → {+ | − | × | ✓:}
      ✗ + [sign-mismatch] → Thử tính 15 + 3 xem được bao nhiêu. Có bằng 5 không nhỉ?
      ✗ − [sign-mismatch] → Thử tính 15 − 3 xem được bao nhiêu. Có bằng 5 không nhỉ?
      ✗ × [sign-mismatch] → Thử tính 15 × 3 xem được bao nhiêu. Có bằng 5 không nhỉ?
9. T1 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 16 ? 4 = 4
    Dấu cần điền là dấu nào? → {+ | − | × | ✓:}
      ✗ + [sign-mismatch] → Thử tính 16 + 4 xem được bao nhiêu. Có bằng 4 không nhỉ?
      ✗ − [sign-mismatch] → Thử tính 16 − 4 xem được bao nhiêu. Có bằng 4 không nhỉ?
      ✗ × [sign-mismatch] → Thử tính 16 × 4 xem được bao nhiêu. Có bằng 4 không nhỉ?
10. T2 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 7 ? 7 = 49
    Dấu cần điền là dấu nào? → {+ | − | ✓× | :}
      ✗ + [sign-mismatch] → Thử tính 7 + 7 xem được bao nhiêu. Có bằng 49 không nhỉ?
      ✗ − [sign-mismatch] → Thử tính 7 − 7 xem được bao nhiêu. Có bằng 49 không nhỉ?
      ✗ : [sign-mismatch] → Thử tính 7 : 7 xem được bao nhiêu. Có bằng 49 không nhỉ?
11. T1 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 19 ? 5 = 14
    Dấu cần điền là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → Thử tính 19 + 5 xem được bao nhiêu. Có bằng 14 không nhỉ?
      ✗ × [sign-mismatch] → Thử tính 19 × 5 xem được bao nhiêu. Có bằng 14 không nhỉ?
      ✗ : [sign-mismatch] → (câu chung)
12. T2 Chọn dấu +, −, × hay : thay cho dấu ? để có phép tính đúng: 91 ? 7 = 13
    Dấu cần điền là dấu nào? → {+ | − | × | ✓:}
      ✗ + [sign-mismatch] → Thử tính 91 + 7 xem được bao nhiêu. Có bằng 13 không nhỉ?
      ✗ − [sign-mismatch] → Thử tính 91 − 7 xem được bao nhiêu. Có bằng 13 không nhỉ?
      ✗ × [sign-mismatch] → (câu chung)

### choose-sign-two (`expr-choose-sign`)

1. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 6 ? 4 ? 8 = 10
    Dấu ở chỗ ? thứ nhất là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {✓+ | − | × | :}
      ✗ − [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
2. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 11 ? 8 ? 8 = 10
    Dấu ở chỗ ? thứ nhất là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {+ | − | × | ✓:}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ − [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
3. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 8 ? 3 ? 2 = 7
    Dấu ở chỗ ? thứ nhất là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {✓+ | − | × | :}
      ✗ − [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
4. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 20 ? 3 ? 5 = 18
    Dấu ở chỗ ? thứ nhất là dấu nào? → {✓+ | − | × | :}
      ✗ − [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
5. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 5 ? 4 ? 5 = 100
    Dấu ở chỗ ? thứ nhất là dấu nào? → {+ | − | ✓× | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ − [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {+ | − | ✓× | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ − [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
6. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 14 ? 4 ? 3 = 15
    Dấu ở chỗ ? thứ nhất là dấu nào? → {✓+ | − | × | :}
      ✗ − [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
7. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 8 ? 8 ? 2 = 32
    Dấu ở chỗ ? thứ nhất là dấu nào? → {+ | − | ✓× | :}
      ✗ + [left-to-right] → (câu chung)
      ✗ − [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {+ | − | × | ✓:}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ − [sign-mismatch] → (câu chung)
      ✗ × [left-to-right] → (câu chung)
8. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 18 ? 3 ? 2 = 17
    Dấu ở chỗ ? thứ nhất là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {✓+ | − | × | :}
      ✗ − [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
9. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 17 ? 5 ? 7 = 15
    Dấu ở chỗ ? thứ nhất là dấu nào? → {✓+ | − | × | :}
      ✗ − [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
10. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 7 ? 7 ? 4 = 10
    Dấu ở chỗ ? thứ nhất là dấu nào? → {✓+ | − | × | :}
      ✗ − [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
11. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 10 ? 8 ? 9 = 11
    Dấu ở chỗ ? thứ nhất là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {✓+ | − | × | :}
      ✗ − [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
12. T3 Chọn dấu +, −, × hay : thay cho mỗi dấu ? để có phép tính đúng: 3 ? 9 ? 6 = 6
    Dấu ở chỗ ? thứ nhất là dấu nào? → {✓+ | − | × | :}
      ✗ − [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)
    Dấu ở chỗ ? thứ hai là dấu nào? → {+ | ✓− | × | :}
      ✗ + [sign-mismatch] → (câu chung)
      ✗ × [sign-mismatch] → (câu chung)
      ✗ : [sign-mismatch] → (câu chung)

### compare-expr (`expr-order`)

Re-sampled after the review (brackets-smaller pairs added): see "Review round" → compare-*.

### convenient (`expr-brackets`)

1. T2 Tính bằng cách thuận tiện: 9 + 38 + 22
    Nên tính theo cách nào cho nhanh? → {✓9 + (38 + 22) | (9 + 38) + 22 | (9 + 22) + 38}
      ✗ (9 + 38) + 22 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
      ✗ (9 + 22) + 38 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 69
2. T3 Tính bằng cách thuận tiện: 5 × 3 × 2
    Nên tính theo cách nào cho nhanh? → {(5 × 3) × 2 | 5 × (3 × 2) | ✓(5 × 2) × 3}
      ✗ (5 × 3) × 2 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số nhân với nhau được số tròn chục rồi nhân chúng trước nhé.
      ✗ 5 × (3 × 2) [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số nhân với nhau được số tròn chục rồi nhân chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 30
3. T2 Tính bằng cách thuận tiện: 19 + 32 + 38
    Nên tính theo cách nào cho nhanh? → {(19 + 32) + 38 | (19 + 38) + 32 | ✓19 + (32 + 38)}
      ✗ (19 + 32) + 38 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
      ✗ (19 + 38) + 32 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 89
4. T3 Tính bằng cách thuận tiện: 19 + 28 + 12
    Nên tính theo cách nào cho nhanh? → {(19 + 12) + 28 | ✓19 + (28 + 12) | (19 + 28) + 12}
      ✗ (19 + 12) + 28 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
      ✗ (19 + 28) + 12 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 59
5. T3 Tính bằng cách thuận tiện: 14 + 33 + 37
    Nên tính theo cách nào cho nhanh? → {(14 + 33) + 37 | ✓14 + (33 + 37) | (14 + 37) + 33}
      ✗ (14 + 33) + 37 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
      ✗ (14 + 37) + 33 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 84
6. T2 Tính bằng cách thuận tiện: 3 × 5 × 2
    Nên tính theo cách nào cho nhanh? → {✓3 × (5 × 2) | (3 × 5) × 2 | (3 × 2) × 5}
      ✗ (3 × 5) × 2 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số nhân với nhau được số tròn chục rồi nhân chúng trước nhé.
      ✗ (3 × 2) × 5 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số nhân với nhau được số tròn chục rồi nhân chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 30
7. T2 Tính bằng cách thuận tiện: 26 + 41 + 9
    Nên tính theo cách nào cho nhanh? → {✓26 + (41 + 9) | (26 + 9) + 41 | (26 + 41) + 9}
      ✗ (26 + 9) + 41 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
      ✗ (26 + 41) + 9 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 76
8. T3 Tính bằng cách thuận tiện: 3 × 5 × 4
    Nên tính theo cách nào cho nhanh? → {✓3 × (5 × 4) | (3 × 5) × 4 | (3 × 4) × 5}
      ✗ (3 × 5) × 4 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số nhân với nhau được số tròn chục rồi nhân chúng trước nhé.
      ✗ (3 × 4) × 5 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số nhân với nhau được số tròn chục rồi nhân chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 60
9. T2 Tính bằng cách thuận tiện: 58 + 13 + 22
    Nên tính theo cách nào cho nhanh? → {✓(58 + 22) + 13 | (58 + 13) + 22 | 58 + (13 + 22)}
      ✗ (58 + 13) + 22 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
      ✗ 58 + (13 + 22) [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 93
10. T3 Tính bằng cách thuận tiện: 9 × 5 × 2
    Nên tính theo cách nào cho nhanh? → {(9 × 5) × 2 | ✓9 × (5 × 2) | (9 × 2) × 5}
      ✗ (9 × 5) × 2 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số nhân với nhau được số tròn chục rồi nhân chúng trước nhé.
      ✗ (9 × 2) × 5 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số nhân với nhau được số tròn chục rồi nhân chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 90
11. T3 Tính bằng cách thuận tiện: 13 + 6 + 54
    Nên tính theo cách nào cho nhanh? → {(13 + 54) + 6 | ✓13 + (6 + 54) | (13 + 6) + 54}
      ✗ (13 + 54) + 6 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
      ✗ (13 + 6) + 54 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 73
12. T2 Tính bằng cách thuận tiện: 18 + 66 + 2
    Nên tính theo cách nào cho nhanh? → {(18 + 66) + 2 | 18 + (66 + 2) | ✓(18 + 2) + 66}
      ✗ (18 + 66) + 2 [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
      ✗ 18 + (66 + 2) [not-round-pair] → Cách đó vẫn ra đúng, nhưng chưa nhanh. Tìm hai số cộng lại được số tròn chục rồi cộng chúng trước nhé.
    Biểu thức có giá trị bằng bao nhiêu? → 86

### missing-digit (2 per skill: `mul-3d-1d`, `div-3d-1d`, `mul-4d-1d`, `div-4d-1d`, `mul-5d-1d`, `div-5d-1d`)

1. [mul-3d-1d] T2 Tìm chữ số thích hợp thay cho dấu ?: 294 × 2 = 58?
    Chữ số còn thiếu là mấy? → 8
2. [mul-3d-1d] T3 Tìm chữ số thích hợp thay cho mỗi dấu ?: 2?7 × 3 = ?01
    Chữ số ở dấu ? thứ nhất là mấy? → 6
    Chữ số ở dấu ? thứ hai là mấy? → 8
3. [div-3d-1d] T2 Tìm chữ số thích hợp thay cho dấu ?: 57? : 8 = 72
    Chữ số còn thiếu là mấy? → 6
4. [div-3d-1d] T3 Tìm chữ số thích hợp thay cho mỗi dấu ?: ?50 : 5 = 11?
    Chữ số ở dấu ? thứ nhất là mấy? → 5
    Chữ số ở dấu ? thứ hai là mấy? → 0
5. [mul-4d-1d] T2 Tìm chữ số thích hợp thay cho dấu ?: 2 2?3 × 4 = 8 852
    Chữ số còn thiếu là mấy? → 1
6. [mul-4d-1d] T3 Tìm chữ số thích hợp thay cho mỗi dấu ?: 1 4?5 × 7 = ? 835
    Chữ số ở dấu ? thứ nhất là mấy? → 0
    Chữ số ở dấu ? thứ hai là mấy? → 9
7. [div-4d-1d] T2 Tìm chữ số thích hợp thay cho dấu ?: 5 77? : 8 = 722
    Chữ số còn thiếu là mấy? → 6
8. [div-4d-1d] T3 Tìm chữ số thích hợp thay cho mỗi dấu ?: 5 ?12 : 3 = ? 804
    Chữ số ở dấu ? thứ nhất là mấy? → 4
    Chữ số ở dấu ? thứ hai là mấy? → 1
9. [mul-5d-1d] T2 Tìm chữ số thích hợp thay cho dấu ?: 11 400 × 6 = 68 4?0
    Chữ số còn thiếu là mấy? → 0
10. [mul-5d-1d] T3 Tìm chữ số thích hợp thay cho mỗi dấu ?: 31 ?71 × 2 = ?3 742
    Chữ số ở dấu ? thứ nhất là mấy? → 8
    Chữ số ở dấu ? thứ hai là mấy? → 6
11. [div-5d-1d] T2 Tìm chữ số thích hợp thay cho dấu ?: 57 78? : 8 = 7 223
    Chữ số còn thiếu là mấy? → 4
12. [div-5d-1d] T3 Tìm chữ số thích hợp thay cho mỗi dấu ?: 66 4?2 : 6 = ?1 077
    Chữ số ở dấu ? thứ nhất là mấy? → 6
    Chữ số ở dấu ? thứ hai là mấy? → 1

## Review round

Review: `reports/review-p09-expressions.md`. Fixes, each test-first (the new test failed on the old code):

1. **Story counts (BLOCKING).** `gapStory` / `giamStory` now keep the start count and the answer ≤ 40 and draw from four nouns a child owns many of (viên bi, cái kẹo, bông hoa, bút sáp; no more 84 bút sáp, 99 cái kẹo or 78 quả bóng). The bare "Gấp a lên n lần" / "Giảm a đi n lần" keep the range ≤ 100. New `src/reasoning/times-reduce-one-step.ts`; test `times-more-vs-times-giam-and-story-counts.test.ts` (2 000 seeds per tier).
2. **B27 drew B37 content (BLOCKING).** `giam-one-step` and `bot-vs-giam` moved from `div-reduce-times` into `times-more-vs-times`, now linked `t1(24, 27)` (B29 through its mix). `div-reduce-times` is back to exactly its pre-P9 code, link (`t1(37)`), items and pin (`ae6ec4fd`, verified: the seed-equal test passes with it; pool back to 48 / 1336 / 801). `div-reduce-times-forms.ts` and its test are deleted. New `src/learning/lesson-b27-number-range.test.ts`: over 500 seeds × 3 tiers, no skill B27 plans shows a number above 100 (it failed on the old code: `div-reduce-times` T1 seed 0 showed 400 in its legacy `wpReduceTimes` item).
3. **compare-expr shortcut (SHOULD-FIX).** Half the bracket pairs are now `m × s − u ? m × (s − u)` (brackets smaller by u × (m − 1)). Test: over 2 000 seeds at T2 and T3 the bracket side is the bigger one in 35–65 % of bracket pairs (was 100 %), and <, =, > all appear. `expr-order` re-pinned (`454bcf34`).
4. **Contrast pool (SHOULD-FIX).** `pickContrastPair` uses k ≤ ⌊100 / n²⌋: 43 pairs (was 30), every number 1–100. Tested.
5. **NITs.** English `giamStory` reads "{who2} has {who1}’s number of {item} divided by {n}." Phase-09 spec: choose-sign shows all four signs at every tier; the spec now also says div-reduce-times stays B37 only.

Seed pins vs the P8 base: only `times-more-vs-times` (unpinned, new), `expr-order`, `expr-brackets` and the six mul/div missing-digit skills differ; `div-reduce-times` is back on `ae6ec4fd`; every other pin unchanged. Garden golden byte-identical.

Not changed (review NITs 5, 6, 8, 9, 10): contrast option order, convenient `(x op y) op z` never right, the rare T3 left-to-right tag, generic tower/cave hints, the two pre-existing files over 200 lines.

### Samples after the review (12 per form, vi, generated from the fixed code; ✓ = correct)

#### giamBare
- T1 Giảm 40 đi 4 lần. Được bao nhiêu? → 10
- T1 Giảm 6 đi 2 lần. Được bao nhiêu? → 3
- T1 Giảm 8 đi 4 lần. Được bao nhiêu? → 2
- T1 Giảm 6 đi 3 lần. Được bao nhiêu? → 2
- T3 Giảm 85 đi 5 lần. Được bao nhiêu? → 17
- T1 Giảm 14 đi 2 lần. Được bao nhiêu? → 7
- T1 Giảm 16 đi 4 lần. Được bao nhiêu? → 4
- T1 Giảm 32 đi 4 lần. Được bao nhiêu? → 8
- T1 Giảm 21 đi 3 lần. Được bao nhiêu? → 7
- T2 Giảm 84 đi 7 lần. Được bao nhiêu? → 12
- T3 Giảm 52 đi 4 lần. Được bao nhiêu? → 13
- T2 Giảm 55 đi 5 lần. Được bao nhiêu? → 11

#### them-vs-gap
- T2 Bắt đầu từ số 12. Gấp lên 4 lần thì được số nào? {8 | ✓48 | 16 | 3} Thêm 4 đơn vị thì được số nào? {3 | ✓16 | 8 | 48}
- T3 Bắt đầu từ số 14. Thêm 7 đơn vị thì được số nào? {2 | 7 | ✓21 | 98} Gấp lên 7 lần thì được số nào? {2 | 21 | 7 | ✓98}
- T2 Bắt đầu từ số 27. Thêm 3 đơn vị thì được số nào? {24 | 9 | ✓30 | 81} Gấp lên 3 lần thì được số nào? {9 | 30 | ✓81 | 24}
- T2 Bắt đầu từ số 38. Thêm 2 đơn vị thì được số nào? {19 | 76 | ✓40 | 36} Gấp lên 2 lần thì được số nào? {✓76 | 19 | 40 | 36}
- T3 Bắt đầu từ số 20. Gấp lên 4 lần thì được số nào? {24 | 5 | ✓80 | 16} Thêm 4 đơn vị thì được số nào? {16 | 5 | ✓24 | 80}
- T2 Bắt đầu từ số 12. Gấp lên 6 lần thì được số nào? {6 | 18 | ✓72 | 2} Thêm 6 đơn vị thì được số nào? {✓18 | 72 | 2 | 6}
- T2 Bắt đầu từ số 14. Gấp lên 7 lần thì được số nào? {7 | 2 | 21 | ✓98} Thêm 7 đơn vị thì được số nào? {✓21 | 98 | 2 | 7}
- T2 Bắt đầu từ số 21. Gấp lên 3 lần thì được số nào? {18 | ✓63 | 24 | 7} Thêm 3 đơn vị thì được số nào? {7 | 18 | ✓24 | 63}
- T2 Bắt đầu từ số 12. Gấp lên 6 lần thì được số nào? {2 | 18 | 6 | ✓72} Thêm 6 đơn vị thì được số nào? {✓18 | 2 | 6 | 72}
- T3 Bắt đầu từ số 12. Gấp lên 6 lần thì được số nào? {2 | 6 | ✓72 | 18} Thêm 6 đơn vị thì được số nào? {2 | 6 | 72 | ✓18}
- T3 Bắt đầu từ số 20. Gấp lên 5 lần thì được số nào? {15 | 4 | ✓100 | 25} Thêm 5 đơn vị thì được số nào? {15 | 4 | 100 | ✓25}
- T2 Bắt đầu từ số 33. Gấp lên 3 lần thì được số nào? {✓99 | 36 | 30 | 11} Thêm 3 đơn vị thì được số nào? {✓36 | 99 | 11 | 30}

#### compare-bracket-smaller
- T2 So sánh hai biểu thức: 5 × 13 − 8 ? 5 × (13 − 8) Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T3 So sánh hai biểu thức: 2 × 24 − 5 ? 2 × (24 − 5) Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T2 So sánh hai biểu thức: 6 × (13 − 6) ? 6 × 13 − 6 Điền dấu <, = hay > thay cho dấu ? {✓< | = | >}
- T3 So sánh hai biểu thức: 6 × 14 − 6 ? 6 × (14 − 6) Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T3 So sánh hai biểu thức: 2 × 13 − 8 ? 2 × (13 − 8) Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T3 So sánh hai biểu thức: 5 × (11 − 3) ? 5 × 11 − 3 Điền dấu <, = hay > thay cho dấu ? {✓< | = | >}
- T2 So sánh hai biểu thức: 4 × 23 − 3 ? 4 × (23 − 3) Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T2 So sánh hai biểu thức: 6 × (11 − 5) ? 6 × 11 − 5 Điền dấu <, = hay > thay cho dấu ? {✓< | = | >}
- T3 So sánh hai biểu thức: 5 × (12 − 9) ? 5 × 12 − 9 Điền dấu <, = hay > thay cho dấu ? {✓< | = | >}
- T3 So sánh hai biểu thức: 2 × (28 − 2) ? 2 × 28 − 2 Điền dấu <, = hay > thay cho dấu ? {✓< | = | >}
- T2 So sánh hai biểu thức: 4 × (20 − 6) ? 4 × 20 − 6 Điền dấu <, = hay > thay cho dấu ? {✓< | = | >}
- T3 So sánh hai biểu thức: 3 × (12 − 5) ? 3 × 12 − 5 Điền dấu <, = hay > thay cho dấu ? {✓< | = | >}

#### bot-vs-giam
- T3 Bắt đầu từ số 24. Bớt đi 2 đơn vị thì được số nào? {48 | ✓22 | 26 | 12} Giảm đi 2 lần thì được số nào? {48 | 26 | 22 | ✓12}
- T3 Bắt đầu từ số 21. Bớt đi 3 đơn vị thì được số nào? {24 | 7 | 63 | ✓18} Giảm đi 3 lần thì được số nào? {18 | 24 | ✓7 | 63}
- T2 Bắt đầu từ số 10. Bớt đi 5 đơn vị thì được số nào? {2 | ✓5 | 50 | 15} Giảm đi 5 lần thì được số nào? {✓2 | 50 | 15 | 5}
- T3 Bắt đầu từ số 14. Bớt đi 7 đơn vị thì được số nào? {98 | 2 | ✓7 | 21} Giảm đi 7 lần thì được số nào? {98 | ✓2 | 21 | 7}
- T3 Bắt đầu từ số 42. Giảm đi 2 lần thì được số nào? {84 | ✓21 | 40 | 44} Bớt đi 2 đơn vị thì được số nào? {84 | 44 | ✓40 | 21}
- T2 Bắt đầu từ số 6. Giảm đi 3 lần thì được số nào? {✓2 | 3 | 9 | 18} Bớt đi 3 đơn vị thì được số nào? {✓3 | 18 | 2 | 9}
- T3 Bắt đầu từ số 30. Bớt đi 3 đơn vị thì được số nào? {90 | 33 | 10 | ✓27} Giảm đi 3 lần thì được số nào? {90 | 27 | ✓10 | 33}
- T3 Bắt đầu từ số 14. Bớt đi 7 đơn vị thì được số nào? {✓7 | 21 | 98 | 2} Giảm đi 7 lần thì được số nào? {21 | 7 | ✓2 | 98}
- T2 Bắt đầu từ số 20. Giảm đi 4 lần thì được số nào? {80 | ✓5 | 24 | 16} Bớt đi 4 đơn vị thì được số nào? {24 | 80 | ✓16 | 5}
- T3 Bắt đầu từ số 20. Giảm đi 5 lần thì được số nào? {✓4 | 15 | 25 | 100} Bớt đi 5 đơn vị thì được số nào? {25 | 100 | 4 | ✓15}
- T3 Bắt đầu từ số 24. Giảm đi 4 lần thì được số nào? {96 | ✓6 | 20 | 28} Bớt đi 4 đơn vị thì được số nào? {96 | ✓20 | 28 | 6}
- T2 Bắt đầu từ số 12. Giảm đi 6 lần thì được số nào? {✓2 | 72 | 18 | 6} Bớt đi 6 đơn vị thì được số nào? {2 | ✓6 | 18 | 72}

#### gapStory
- T1 Thu có 8 cái kẹo. Số cái kẹo của Đức gấp 3 lần số cái kẹo của Thu. Hỏi Đức có bao nhiêu cái kẹo? → 24
- T2 Ngọc có 5 cái kẹo. Số cái kẹo của Khang gấp 8 lần số cái kẹo của Ngọc. Hỏi Khang có bao nhiêu cái kẹo? → 40
- T3 Thu có 19 bút sáp. Số bút sáp của Đức gấp 2 lần số bút sáp của Thu. Hỏi Đức có bao nhiêu bút sáp? → 38
- T2 Lan có 5 cái kẹo. Số cái kẹo của Hùng gấp 2 lần số cái kẹo của Lan. Hỏi Hùng có bao nhiêu cái kẹo? → 10
- T2 Hoa có 2 bút sáp. Số bút sáp của Tuấn gấp 5 lần số bút sáp của Hoa. Hỏi Tuấn có bao nhiêu bút sáp? → 10
- T1 Mai có 7 bông hoa. Số bông hoa của Nam gấp 5 lần số bông hoa của Mai. Hỏi Nam có bao nhiêu bông hoa? → 35
- T1 Mai có 8 bút sáp. Số bút sáp của Nam gấp 4 lần số bút sáp của Mai. Hỏi Nam có bao nhiêu bút sáp? → 32
- T3 Linh có 3 bút sáp. Số bút sáp của Minh gấp 3 lần số bút sáp của Linh. Hỏi Minh có bao nhiêu bút sáp? → 9
- T1 Lan có 9 bông hoa. Số bông hoa của Hùng gấp 2 lần số bông hoa của Lan. Hỏi Hùng có bao nhiêu bông hoa? → 18
- T2 Lan có 2 bông hoa. Số bông hoa của Hùng gấp 4 lần số bông hoa của Lan. Hỏi Hùng có bao nhiêu bông hoa? → 8
- T1 Hà có 6 cái kẹo. Số cái kẹo của Long gấp 5 lần số cái kẹo của Hà. Hỏi Long có bao nhiêu cái kẹo? → 30
- T2 An có 18 bút sáp. Số bút sáp của Bình gấp 2 lần số bút sáp của An. Hỏi Bình có bao nhiêu bút sáp? → 36

#### compare-plain
- T3 So sánh hai biểu thức: 76 − 7 × 8 ? 5 × 6 − 10 Điền dấu <, = hay > thay cho dấu ? {< | ✓= | >}
- T2 So sánh hai biểu thức: 37 + 5 × 3 ? 91 − 5 × 9 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T3 So sánh hai biểu thức: 42 − 4 × 3 ? 44 − 7 × 2 Điền dấu <, = hay > thay cho dấu ? {< | ✓= | >}
- T2 So sánh hai biểu thức: 32 : 4 + 57 ? 51 + 2 × 7 Điền dấu <, = hay > thay cho dấu ? {< | ✓= | >}
- T3 So sánh hai biểu thức: 16 : 2 + 32 ? 65 − 3 × 9 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T3 So sánh hai biểu thức: 28 − 2 × 9 ? 27 : 9 + 7 Điền dấu <, = hay > thay cho dấu ? {< | ✓= | >}
- T3 So sánh hai biểu thức: 14 : 7 + 87 ? 54 + 7 × 2 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T2 So sánh hai biểu thức: 49 : 7 + 85 ? 40 : 5 + 21 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T2 So sánh hai biểu thức: 9 + 9 × 9 ? 56 : 7 + 16 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T2 So sánh hai biểu thức: 48 + 7 × 5 ? 27 : 3 + 57 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T3 So sánh hai biểu thức: 12 : 2 + 47 ? 95 − 6 × 7 Điền dấu <, = hay > thay cho dấu ? {< | ✓= | >}
- T2 So sánh hai biểu thức: 2 × 4 − 4 ? 6 × 4 − 20 Điền dấu <, = hay > thay cho dấu ? {< | ✓= | >}

#### gapBare
- T1 Gấp 6 lên 3 lần. Được bao nhiêu? → 18
- T2 Gấp 7 lên 7 lần. Được bao nhiêu? → 49
- T1 Gấp 4 lên 3 lần. Được bao nhiêu? → 12
- T2 Gấp 3 lên 5 lần. Được bao nhiêu? → 15
- T2 Gấp 15 lên 6 lần. Được bao nhiêu? → 90
- T3 Gấp 19 lên 3 lần. Được bao nhiêu? → 57
- T2 Gấp 4 lên 4 lần. Được bao nhiêu? → 16
- T1 Gấp 3 lên 4 lần. Được bao nhiêu? → 12
- T3 Gấp 17 lên 5 lần. Được bao nhiêu? → 85
- T3 Gấp 14 lên 6 lần. Được bao nhiêu? → 84
- T1 Gấp 9 lên 5 lần. Được bao nhiêu? → 45
- T3 Gấp 2 lên 4 lần. Được bao nhiêu? → 8

#### compare-bracket-bigger
- T2 So sánh hai biểu thức: 4 × (13 + 2) ? 4 × 13 + 2 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T3 So sánh hai biểu thức: (6 + 2) × 8 ? 6 + 2 × 8 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T2 So sánh hai biểu thức: (16 + 9) × 4 ? 16 + 9 × 4 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T3 So sánh hai biểu thức: 4 × (4 + 2) ? 4 × 4 + 2 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T3 So sánh hai biểu thức: 3 × (2 + 4) ? 3 × 2 + 4 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T2 So sánh hai biểu thức: 2 × (15 + 5) ? 2 × 15 + 5 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T3 So sánh hai biểu thức: 2 × 19 + 9 ? 2 × (19 + 9) Điền dấu <, = hay > thay cho dấu ? {✓< | = | >}
- T3 So sánh hai biểu thức: 2 × 19 + 8 ? 2 × (19 + 8) Điền dấu <, = hay > thay cho dấu ? {✓< | = | >}
- T3 So sánh hai biểu thức: 4 × 18 + 2 ? 4 × (18 + 2) Điền dấu <, = hay > thay cho dấu ? {✓< | = | >}
- T2 So sánh hai biểu thức: 4 × (16 + 8) ? 4 × 16 + 8 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T2 So sánh hai biểu thức: (3 + 8) × 2 ? 3 + 8 × 2 Điền dấu <, = hay > thay cho dấu ? {< | = | ✓>}
- T2 So sánh hai biểu thức: 3 + 8 × 7 ? (3 + 8) × 7 Điền dấu <, = hay > thay cho dấu ? {✓< | = | >}

#### giamStory
- T3 Thu có 12 viên bi. Số viên bi của Đức bằng số viên bi của Thu giảm đi 4 lần. Hỏi Đức có bao nhiêu viên bi? → 3
- T1 Trang có 9 bút sáp. Số bút sáp của Phong bằng số bút sáp của Trang giảm đi 3 lần. Hỏi Phong có bao nhiêu bút sáp? → 3
- T2 Trang có 14 cái kẹo. Số cái kẹo của Phong bằng số cái kẹo của Trang giảm đi 7 lần. Hỏi Phong có bao nhiêu cái kẹo? → 2
- T3 An có 20 bông hoa. Số bông hoa của Bình bằng số bông hoa của An giảm đi 4 lần. Hỏi Bình có bao nhiêu bông hoa? → 5
- T1 Hoa có 15 viên bi. Số viên bi của Tuấn bằng số viên bi của Hoa giảm đi 3 lần. Hỏi Tuấn có bao nhiêu viên bi? → 5
- T3 Hà có 22 bút sáp. Số bút sáp của Long bằng số bút sáp của Hà giảm đi 2 lần. Hỏi Long có bao nhiêu bút sáp? → 11
- T1 Mai có 36 bút sáp. Số bút sáp của Nam bằng số bút sáp của Mai giảm đi 4 lần. Hỏi Nam có bao nhiêu bút sáp? → 9
- T3 Trang có 28 bút sáp. Số bút sáp của Phong bằng số bút sáp của Trang giảm đi 2 lần. Hỏi Phong có bao nhiêu bút sáp? → 14
- T1 Mai có 8 cái kẹo. Số cái kẹo của Nam bằng số cái kẹo của Mai giảm đi 4 lần. Hỏi Nam có bao nhiêu cái kẹo? → 2
- T3 An có 10 viên bi. Số viên bi của Bình bằng số viên bi của An giảm đi 5 lần. Hỏi Bình có bao nhiêu viên bi? → 2
- T1 An có 12 cái kẹo. Số cái kẹo của Bình bằng số cái kẹo của An giảm đi 2 lần. Hỏi Bình có bao nhiêu cái kẹo? → 6
- T2 Lan có 27 viên bi. Số viên bi của Hùng bằng số viên bi của Lan giảm đi 3 lần. Hỏi Hùng có bao nhiêu viên bi? → 9

#### chain
- T3 Điền số vào dấu ?: 12 → gấp lên 5 lần → ? → thêm 12 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 60 Số ở dấu ? thứ hai là bao nhiêu? → 72
- T3 Điền số vào dấu ?: 80 → giảm đi 4 lần → ? → bớt đi 5 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 20 Số ở dấu ? thứ hai là bao nhiêu? → 15
- T3 Điền số vào dấu ?: 30 → giảm đi 2 lần → ? → thêm 16 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 15 Số ở dấu ? thứ hai là bao nhiêu? → 31
- T3 Điền số vào dấu ?: 6 → gấp lên 7 lần → ? → bớt đi 17 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 42 Số ở dấu ? thứ hai là bao nhiêu? → 25
- T3 Điền số vào dấu ?: 3 → gấp lên 5 lần → ? → thêm 17 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 15 Số ở dấu ? thứ hai là bao nhiêu? → 32
- T3 Điền số vào dấu ?: 10 → gấp lên 7 lần → ? → bớt đi 11 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 70 Số ở dấu ? thứ hai là bao nhiêu? → 59
- T3 Điền số vào dấu ?: 10 → gấp lên 2 lần → ? → thêm 20 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 20 Số ở dấu ? thứ hai là bao nhiêu? → 40
- T3 Điền số vào dấu ?: 2 → gấp lên 4 lần → ? → bớt đi 4 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 8 Số ở dấu ? thứ hai là bao nhiêu? → 4
- T3 Điền số vào dấu ?: 4 → gấp lên 3 lần → ? → thêm 11 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 12 Số ở dấu ? thứ hai là bao nhiêu? → 23
- T3 Điền số vào dấu ?: 72 → giảm đi 4 lần → ? → bớt đi 2 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 18 Số ở dấu ? thứ hai là bao nhiêu? → 16
- T3 Điền số vào dấu ?: 30 → giảm đi 6 lần → ? → bớt đi 2 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 5 Số ở dấu ? thứ hai là bao nhiêu? → 3
- T3 Điền số vào dấu ?: 60 → giảm đi 6 lần → ? → thêm 9 → ? Số ở dấu ? thứ nhất là bao nhiêu? → 10 Số ở dấu ? thứ hai là bao nhiêu? → 19
