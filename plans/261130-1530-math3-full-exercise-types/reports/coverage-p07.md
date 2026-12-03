# Coverage P07: numbers to 10 000 / 100 000: neighbours, sequences, number line, cards, riddles (Math plan Phase 7)

Phase: 7 of "Toán 3 đủ dạng bài" (`plans/261130-1530-math3-full-exercise-types/`).
Branch: `reviewer/math3-p07-large-numbers` (from `main` a7bb747b, not stacked on 6).
Audit: `research/audit-math-sgk-coverage.md` §1 B45, B46, B49, B59, B60, B62, B76;
§3 item 12; §4 gap 7. Counts and generic type names only, no book sentences.

## What this phase adds

The 200-line split comes first and is seed-equal. `compare-order-generators.ts` (329) was split into
`compare-generators.ts` and `order-generators.ts`. `place-value-generators.ts` (201) was split into
itself, `place-value-read-generators.ts` and `neighbour-sequence-1000-generators.ts`.
`numbers-seed-equal.test.ts` pins one digest per number skill (tiers 1–3, seeds 0–199). It was
measured on main before the split, and all 22 pins held after the split. In the forms commit only
the 6 skills that gained a form changed their pin (one `pickForm` draw each). The other 16 still
match main.

New forms (M5: inside existing skills, no new ids, one story key per form):

| Skill | Form (story key) | Tier |
|---|---|---|
| `num-read-write-10000`, `-100000` | neighbours (`neighbors`): T1 inside a ten, T2+ at a round hundred/thousand/ten-thousand | T1+ |
| same | three consecutive (`consecutiveFromFirst` T1+, `consecutiveToLast` T2+), T2+ crosses a round number | T1+ |
| same | stated-step sequence (`sequenceStepUp/Down`): step 1/10/100/1 000, every term a multiple of the step, 5 terms; T2 one gap, T3 two lettered gaps | T2+ |
| same | number line (`numberLineRead`, tia số scene): 4 evenly spaced marks, gap 1 000/100 (4-digit) or 10 000/1 000 (5-digit), may start at 0; T2 one mark, T3 two | T2+ |
| `num-compare-10000` | compare with a sum (`compareSum`): `4 000 + 300 + 5` vs a near trap (digit slid into a zero, swapped digits, ±10/100/1 000) or the number itself; T3 may list terms out of order | T2+ |
| `num-compare-100000` | missing digit that makes `a ? b` true (`missingDigitCompare`): 4 digit chips, every working chip correct (multi), at least one right and one wrong, leading gap never offers 0 | T3 |
| `num-place-value-10000` | digit cards (`digitCards`): largest + smallest 4-digit number, T2 half with a 0, T3 one or two 0s, never a leading 0; no place-value picture (it would show the answer) | T2+ |
| `num-expand-100000` | digit riddle (`digitRiddle`, MCQ): two place clues + "the other digits are all k", one number fits | T3 |

Weights: legacy ×3 in every table (frozen `pickForm`). The read/write skills keep legacy at
3/5 (T1) and 3/7 (T2/T3). Every other skill keeps legacy at 3/4 on the tiers that have a new form.

Renderer: number-line labels are grouped SGK-style (`70 000`) in the tick labels and the aria
label. I did not add label thinning. The form keeps the existing 4-mark geometry (100 px apart,
viewBox 420), and a 7-character label is about 65 px at the 15 px font, so labels never touch.
The tablet-portrait screenshot confirms this.

## Coverage table

| Lesson | SGK exercise types (generic) | Game forms before | Game forms after |
|---|---|---|---|
| B45 Số có 4 chữ số | ≈9: read/write, number line, place table, before/after, digit at place, write as sum, round-hundred/ten runs, cards → number | read/write, place value (match parts, digit at place, expand) | + neighbours, three consecutive, stated-step sequence (1/10/100/1 000), number line, digit cards (largest/smallest) |
| B46 So sánh trong 10 000 | ≈6: compare, order, compare with a sum of places, cards → number | compare, order, max/min | + compare with a sum; cards via B45 skill in B49/B76 mixes |
| B49 Luyện tập chung | ≈9 mix of B45–B48 | mix (no 4-digit sequence) | mix now draws 4-digit neighbours/sequences/number line/cards/compare-with-sum (mixOf 45–48) |
| B59 Số có 5 chữ số | ≈9: read/write, expand, before/after, sequences, number line | read/write, expand (sum, fill term, verdict) | + neighbours, three consecutive, stated-step sequence, number line, digit riddle (T3) |
| B60 So sánh trong 100 000 | ≈6: compare, order, find the digit that makes a comparison true | compare, compare with expansion, order, make max/min | + missing-digit compare (multi-select, all working digits) |
| B62 Luyện tập chung | ≈9 mix of B59–B61 | mix (no 5-digit sequence, no riddle) | mix draws 5-digit sequences/number line/riddle/missing-digit compare (mixOf 59–61) |
| B76 Ôn số đến 100 000 | ≈9 mix | mix (no sequences, no riddles) | mix draws every form above (mixOf 45–48, 59–61) |

Remaining gaps (justified): a 5-mark or longer number line (4 marks fit the phone without
thinning), and the "how many 4-digit numbers…" counting puzzles (not in the audit gap list).

## Meter

`tools/practice/repeat-report.test.ts` has the row "math P7". Before and after distinct counts
(2000 draws, report params):

| Skill | Before (T1/T2/T3) | After (T1/T2/T3) |
|---|---|---|
| read-write-10000 | 1835/1642/1533 | 1935/1406/1348 |
| read-write-100000 | 1983/1975/1856 | 1987/1635/1589 |
| compare-10000 | 2000/2000/1987 | 2000/1989/1990 |
| compare-100000 | 2000/2000/1997 | 2000/2000/1998 |
| place-value-10000 | 1895/1780/1783 | 1907/1844/1828 |
| expand-100000 | 1954/1598/1956 | 1973/1617/1952 |

Story shapes per tier went from 2 to 4/8/8 for read/write. The T2/T3 dip in the read/write skills
comes from the round-number runs, which have smaller pools. Every count stays at 1 300 or more.
