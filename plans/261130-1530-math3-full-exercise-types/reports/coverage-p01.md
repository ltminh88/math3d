# Coverage P01 — Column method for 4/5-digit add/sub (Math plan Phase 1)

Phase: 1 of "Toán 3 đủ dạng bài" (`plans/261130-1530-math3-full-exercise-types/`).
Branch: `muse-min/math3-p01-column-large` (PR TBD). Audit: `research/audit-math-sgk-coverage.md`
§1 B54–B64, §4 gap 1. Counts and generic type names only, no book sentences.

## What this phase adds

One new question form — "đặt tính từng hàng" (column method, digit by digit
with a carry/borrow choice per column) — for the four large add/sub skills.
It is the form the audit's gap 1 names: the column skill stopped at 1 000,
so B54–B64 had no column step at all.

| Lesson | SGK exercise types (count, generic names) | Game forms before | Game forms after |
|---|---|---|---|
| B54 (add within 10 000) | ≈6: column method, word problem, round-thousand mental, round-hundred mental, pick largest result, two-step | `add-4digit` single-answer pad only | + column form (T2+): 4 columns, digit steps + carry choices |
| B55 (sub within 10 000) | ≈5: as B54 | `sub-4digit` single-answer pad only | + column form (T2+): 4 columns, digit steps + borrow choices (incl. borrow chain across zeros) |
| B63 (add within 100 000) | ≈5: column method, round-thousand/ten-thousand mental, add 3 numbers, two-step | `add-5digit` single-answer pad only | + column form (T2+): 5 columns, digit steps + carry choices |
| B64 (sub within 100 000) | ≈6: as B63 | `sub-5digit` single-answer pad only | + column form (T2+): 5 columns, digit steps + borrow choices |

## What stays open in these lessons (later phases)

- B54/B55/B63/B64: round-thousand / round-ten-thousand mental (Phase 2),
  add-3-numbers / two-step with large numbers (Phase 2/9).
- B54/B55: pick-largest-result comparison (Phase 2).

## How the form is gated

- `calc` (legacy single-answer pad): T1+, unchanged path.
- `column`: T2+ only — 5 digits is ~9 steps, too long for T1.
- Fingerprint: the same pair as `calc` vs `column` fingerprints differently
  (signature includes every step prompt key + the scene), so the repeat meter
  counts them as distinct items — see Table A rows for the four skills
  (`tools/practice/repeat-report.test.ts`, meter run REPEAT_REPORT=1).
- Table A note (measured 2026-11-30, REPEAT_REPORT=1, 10/10 green): the four
  pools are saturated — 1999–2000 distinct in 2000 draws at every tier, with
  or without the column form — so Table A shows no numeric change for this
  phase, and the regenerated `repeat-after.json` (sort-order churn only) is
  not committed. Form distinctness is proved by the fingerprint test
  (`add-sub-large-forms.test.ts`), not by the meter.

## E2E deviation (B63 tablet leg dropped)

The spec asks for the B63 column e2e on desktop + tablet-portrait. The
tablet leg is dropped by design: the column form needs add-5digit at T2
(box ≥ 3), and a box promotes only on a clean first-try answer under
8000 ms (`LEITNER.advanceMs`). The tablet e2e solver needs ~20 s per
number-entry item under SwiftShader, so on tablet the box never promotes
and the column form can never appear — verified from the tablet trace
(8 replays, 7 column scenes, all find-error verdict items whose fast taps
do promote; 0 add-5digit scenes) and from a simulator probe that replays
the exact lesson seeds with tablet-realistic solve times. Not a product
bug: a real child answers faster, and the box promotes over days of play.
Desktop covers the form (B63 green in 1,9 phút); the B2 test covers the
column scene on tablet (green in 2,3 phút).
