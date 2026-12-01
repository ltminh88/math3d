# Coverage P02 — Mental round numbers, compare results, three numbers (Math plan Phase 2)

Phase: 2 of "Toán 3 đủ dạng bài" (`plans/261130-1530-math3-full-exercise-types/`).
Branch: `muse-min/math3-p02-large-mental` (stacked on #135). Audit:
`research/audit-math-sgk-coverage.md` §1 B54, B55, B63–B65, B77; §4 gaps 2–3.
Counts and generic type names only, no book sentences.

## What this phase adds

Four new question forms for the four large add/sub skills
(`add-4digit`, `sub-4digit`, `add-5digit`, `sub-5digit`):

- `mental-round` (T1+): both operands round — thousands for 4-digit,
  ten-thousands at T1 and thousands at T2+ for 5-digit — answer on the pad.
- `compare-results` (T2+): "a ± b ☐ c ± d", choose < = >; equal on purpose
  1 in 4 draws; a wrong sign names a bug when a bug value on either side
  would make that sign correct (the forgot-carry trap).
- `pick-extreme` (T2+): 3 expressions at T2, 4 at T3; tap the largest (or
  smallest) result; distractors are bug values first, then the other
  expressions' results.
- `three-sum` (T2 for 4-digit, T3 for 5-digit): a + b + c with a + b round,
  a − b − c with b + c round, so the child groups the round pair first.

| Lesson | SGK exercise types (count, generic names) | Game forms before | Game forms after |
|---|---|---|---|
| B54 (add within 10 000) | ≈6: column method, word problem, round-thousand mental, round-hundred mental, pick largest result, two-step | `add-4digit` calc + column | + mental-round (T1+), compare-results + pick-extreme (T2+), three-sum (T2+) |
| B55 (sub within 10 000) | ≈5: as B54 | `sub-4digit` calc + column | + mental-round (T1+), compare-results + pick-extreme (T2+), three-sum (T2+) |
| B63 (add within 100 000) | ≈5: column method, round-thousand/ten-thousand mental, add 3 numbers, two-step | `add-5digit` calc + column | + mental-round (T1+), compare-results + pick-extreme (T2+), three-sum (T3) |
| B64 (sub within 100 000) | ≈6: as B63 | `sub-5digit` calc + column | + mental-round (T1+), compare-results + pick-extreme (T2+), three-sum (T3) |
| B65 (add/sub within 100 000, mixed) | ≈5: as B63/B64 | `add-5digit` / `sub-5digit` calc + column | + the four forms above (same gates per skill) |
| B77 (add/sub within 100 000, review) | ≈5: as B63/B64 | `add-5digit` / `sub-5digit` calc + column | + the four forms above (same gates per skill) |

## What stays open in these lessons (later phases)

- B54/B55/B63/B64/B65/B77: word problems and two-step items with large
  numbers (Phase 9), unknown/missing-digit items (Phase 3).
- B63/B64: column method at T1 is in (#135); this phase adds no new column
  behaviour.

## How the forms are gated

- `calc` keeps the legacy single-answer pad; `pickForm` is untouched
  (frozen after Phase 1) — it picks uniformly among the eligible forms.
- `mental-round`: T1+; `compare-results`, `pick-extreme`: T2+;
  `three-sum`: T2 for 4-digit, T3 for 5-digit.
- Calc weight (phase file: calc stays ≥ 1/3 at every tier) is RESOLVED by
  reviewer answer R235: repeat rows in the table ("table weight", pickForm
  untouched) — calc ×3, column ×2 at every tier. Ratios: T1 calc 1/2,
  column 1/3, mental-round 1/6; T2 4-digit calc 1/3, column 2/9, each other
  form 1/9; T2 5-digit calc 3/8, column 1/4, others 1/8; T3 calc 1/3,
  column 2/9, others 1/9. A ratio test over 600 seeds per tier pins it
  (calc ≥ 1/3 − 0.05, column ≥ 1/4 at T1).
- Fingerprint: every form has its own story key, so all six forms of
  `add-5digit` fingerprint differently (M5 test in
  `add-sub-large-forms.test.ts`).
- No UI change (existing pad / choice widgets) → no e2e, no parity.

## Repeat meter (measured 2026-12-01, REPEAT_REPORT=1, 10/10 green)

Table A rows for the four skills (distinct in 2000 draws, median over 10
trials), measured AFTER the R235 weights (calc ×3, column ×2). The
regenerated `repeat-after.json` IS committed this phase — unlike P01, the
change is real, not sort-order churn.

| Skill | T1 before → after | T2 before → after | T3 before → after | shapes (t1) |
|---|---|---|---|---|
| add-4digit | 2000 → 1714 | 1999 → 1833 | 1999 → 1812 | 1 → 3 |
| sub-4digit | 1998 → 1693 | 2000 → 1820 | 1999 → 1806 | 1 → 3 |
| add-5digit | 2000 → 1739 | 2000 → 1986 | 2000 → 1981 | 1 → 3 |
| sub-5digit | 2000 → 1700 | 2000 → 1986 | 2000 → 1984 | 1 → 3 |

Why the T1 distinct count drops: `mental-round` at T1 draws from a tiny
pool — round thousands are only 45 pairs (a + b ≤ 10 000), round
ten-thousands also 45 — and it takes 1/6 of T1 draws, so those 45 items
repeat inside 2000 draws. That is the form working as designed (mental
math with round numbers IS a small pool); the child meets the same round
pairs again, which is fluency practice, not a repeat bug. The R235 weights
soften the drop (before weights, T1 was 1330–1370): calc's huge pool now
takes 1/2 of T1 draws instead of 1/3. At T2/T3 the 4-digit pool also
shrinks (mental-round's 45 pairs + three-sum's smaller pool take their
share); the 5-digit pool barely moves because mental-round at T2+ uses
thousands (3 321 pairs) and three-sum operands are ordinary numbers.
Shapes 1 → 3 at T1 because T1 now draws three story keys (calc, column,
mental-round).

Table B (lesson replays) is UNCHANGED for all six lessons: B54, B55, B63,
B64, B65, B77 each stay at 0 in-run repeats, 0 seen in previous runs, 0%.
A lesson run is 60 items with box advance + fresh-draw avoidance, so the
smaller T1 pool does not surface as repeats in real play.

Meter budget: one build took 44 895 ms this run, inside the new 120 s
budget (R209.1: the build itself measured 79 768 ms on main, so 60 s was
a pre-existing failure, not a slowdown from this phase).
