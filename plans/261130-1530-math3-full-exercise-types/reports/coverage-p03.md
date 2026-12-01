# Coverage P03 — Find the unknown, missing digit, filter, brackets (Math plan Phase 3)

Phase: 3 of "Toán 3 đủ dạng bài" (`plans/261130-1530-math3-full-exercise-types/`).
Branch: `muse-min/math3-p03-large-unknowns` (stacked on #137, rebased on main
after #137 merged). Audit: `research/audit-math-sgk-coverage.md` §1 B54, B55,
B63–B65, B77; §4 gaps 2–3. Counts and generic type names only, no book sentences.
Includes the 5 R239 nits folded in from the #137 review (mental-round add
bounds, three-sum sub bounds, pick-extreme loop cap, deterministic weight
test, "Tính nhẩm" wording).

## What this phase adds

Four new question forms for the four large add/sub skills
(`add-4digit`, `sub-4digit`, `add-5digit`, `sub-5digit`):

- `find-unknown` (T2+): `? + b = c`, `a − ? = c`, `? − b = c`; role picked
  by rng; answer on the pad. The story reuses the B3 unknown wordings
  (`unknownEq` / `unknownEqFind`) so the wrong-answer explanation parser
  reads it unchanged.
- `missing-digit-column` (T2+): the column layout with one hidden digit at
  T2, one or two at T3, in distinct columns; each step names the hidden
  digit's place. A hidden digit is never trivially readable (no copying the
  result digit, no answering 0 by sight); carry marks are never pre-drawn.
  The scene gains an optional `hidden` list and draws '?' in its place.
- `filter-threshold` (T3): four expressions, select all with result > X (or
  < X) — a multi step. X sits between the 2nd and 3rd smallest results, so
  one or two of the four pass, never none or all. A wrong option names the
  bug whose value would have passed.
- `bracket-expr` (T3, 5-digit only): `a − (b + c)` or `(a − b) + c`, all
  operands round thousands, every operand and the result below 100 000.

| Lesson | SGK exercise types (count, generic names) | Game forms before | Game forms after |
|---|---|---|---|
| B54 (add within 10 000) | ≈6: column method, word problem, round-thousand mental, round-hundred mental, pick largest result, two-step | `add-4digit` calc + column + mental-round + compare-results + pick-extreme + three-sum | + find-unknown (T2+), missing-digit-column (T2+), filter-threshold (T3) |
| B55 (sub within 10 000) | ≈5: as B54 | `sub-4digit` calc + column + mental-round + compare-results + pick-extreme + three-sum | + find-unknown (T2+), missing-digit-column (T2+), filter-threshold (T3) |
| B63 (add within 100 000) | ≈5: column method, round-thousand/ten-thousand mental, add 3 numbers, two-step | `add-5digit` calc + column + mental-round + compare-results + pick-extreme + three-sum | + find-unknown (T2+), missing-digit-column (T2+), filter-threshold (T3), bracket-expr (T3) |
| B64 (sub within 100 000) | ≈6: as B63 | `sub-5digit` calc + column + mental-round + compare-results + pick-extreme + three-sum | + find-unknown (T2+), missing-digit-column (T2+), filter-threshold (T3), bracket-expr (T3) |
| B65 (add/sub within 100 000, mixed) | ≈5: as B63/B64 | `add-5digit` / `sub-5digit` calc + column + Phase 2 forms | + the four forms above (same gates per skill) |
| B77 (add/sub within 100 000, review) | ≈5: as B63/B64 | `add-5digit` / `sub-5digit` calc + column + Phase 2 forms | + the four forms above (same gates per skill) |

## What stays open in these lessons (later phases)

- B54/B55/B63/B64/B65/B77: word problems and two-step items with large
  numbers (Phase 9). The unknown/missing-digit gaps from the audit are now
  closed by this phase; the filter and bracket gaps are closed too.
- B63/B64: the bracket form is 5-digit only, by the phase file.

## How the forms are gated

- `pickForm` is untouched (frozen after Phase 1) — it picks uniformly
  among the eligible forms. `find-unknown`, `missing-digit-column`: T2+;
  `filter-threshold`: T3; `bracket-expr`: T3, 5-digit only.
- Calc weight (R235) is unchanged in kind — calc ×3 at T1, +2 at T2, +1 at
  T3 (R244: calc must stay ≥ 1/3 at every tier), column ×2 at every tier
  — but the four new single rows shift the shares: T1 calc 1/2,
  column 1/3, mental-round 1/6 (unchanged); T2 4-digit calc 5/13, column
  2/13, others 1/13; T2 5-digit calc 5/12, column 1/6, others 1/12; T3
  4-digit calc 2/5, column 2/15, others 1/15; T3 5-digit calc 3/8,
  column 1/8, others 1/16. The deterministic row-count test (R239, R244)
  pins these fractions and asserts calc ≥ 1/3 at every tier.
- Fingerprint: every form has its own story key, so all ten forms of
  `add-5digit` fingerprint differently (M5 test in
  `add-sub-large-forms.test.ts` — twelve story keys: the unknown reuses the
  two B3 wordings, the bracket form has two keys).
- UI change: the column scene draws '?' for hidden digits → the PR carries
  the `parity-change` label; the reviewer recaptures the baselines. E2E:
  the new B55 missing-digit test (desktop only — the tablet solver is too
  slow to promote the box to T2, the same diagnosis as the B63 column
  test; the B2 test covers the column scene on tablet).

## Repeat meter (measured 2026-12-01, REPEAT_REPORT=1, 10/10 green)

Table A rows for the four skills (distinct in 2000 draws, median over 10
trials), measured with the Phase 3 table. The regenerated
`repeat-after.json` IS committed this phase — the change is real, not
sort-order churn.

| Skill | T1 P2 → P3 | T2 P2 → P3 | T3 P2 → P3 | shapes (t1) |
|---|---|---|---|---|
| add-4digit | 1714 → 1705 | 1833 → 1869 | 1812 → 1894 | 3 → 3 |
| sub-4digit | 1693 → 1693 | 1820 → 1868 | 1806 → 1899 | 3 → 3 |
| add-5digit | 1739 → 1730 | 1986 → 1991 | 1981 → 1993 | 3 → 3 |
| sub-5digit | 1700 → 1700 | 1986 → 1989 | 1984 → 1991 | 3 → 3 |

Why T1 dips a little for the add skills: the R239 nit capped mental-round
addition at a + b < maxSum, shrinking its T1 pool from 45 round pairs to
36 — the form's tiny pool repeats a little more inside 2000 draws. The
sub skills are untouched (their nit was a bound on a, not the pool). At
T2/T3 the distinct counts RISE: the new forms add large pools (every
find-unknown pair is a distinct item, every missing-digit position is one,
filter draws four expressions), and the R244 calc rows (+2 at T2, +1 at
T3) give more weight to the large calc pool — so the extra forms more than
pay for their share of draws. Shapes stay 3 at T1 — no new T1 form.

Table B (lesson replays) is UNCHANGED for all six lessons: B54, B55, B63,
B64, B65, B77 each stay at 0 in-run repeats, 0 seen in previous runs, 0%.
A lesson run is 60 items with box advance + fresh-draw avoidance, so the
smaller T1 pool does not surface as repeats in real play. Daily (30 days)
also stays at 0%.

Meter budget: one build took 44 965 ms this run, inside the 120 s budget
(R209.1).
