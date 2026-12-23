# Phase 3: large add/sub — find the unknown, missing digit in columns, filter by threshold

## Context links
- Parent: [plan.md](plan.md) · Audit §1 B54–B65, B77; §4 gap 3
- Depends: [Phase 2](phase-02-large-add-sub-mental-and-compare.md)
- Reuse: `unknown-and-pattern-generators.ts` (unknown at 1 000, B3), `add-sub-error-generators.ts`
  (`add-missing-digit` across ranges), `add-sub-column-steps.ts` (phase 1)

## Overview
- Date: 2026-11-30
- Description: forms for the large skills: find the unknown addend / minuend / subtrahend at
  10 000 and 100 000; missing digit shown in the column layout; "which results are greater than X"
  (multi-select filter); bracketed two-op expression with large numbers (B65).
- Priority: P1
- Implementation status: done (#138)
- Review status: not reviewed
- Owner: muse-min · Effort: 1.25d · Stackable on: 2

## Key Insights
- `add-missing-digit` already scales by tier but is a text item; the column picture makes the
  place value visible, which is what the child lacks. Add a `missing-digit-column` form to the
  four large skills; keep `add-missing-digit` as is.
- Unknowns at 1 000 live in reasoning (`unknown-add-sub`, B3). At 10 000+ the topic is the
  large-number lessons, so the form goes in the large skills (M5), with the same three roles.

## Requirements
- Functional
  - `find-unknown` (T2+): `? + b = c`, `a − ? = c`, `? − b = c`; role picked by rng; answer on pad.
  - `missing-digit-column` (T2+): column scene with one or two hidden digits (operand or result),
    answer each hidden digit; never hide a digit whose column regroup gives it away trivially.
  - `filter-threshold` (T3): 4 expressions, select all with result > X (or < X); uses multi-select.
  - `bracket-expr` (T3, 5-digit skills): `a − (b + c)` / `(a − b) + c`, round thousands.
  - Wrong-answer explanation for `find-unknown` reuses `wrong-answer-unknown-form.ts` keys.
- Non-functional: pure, seeded, < 200 lines.

## Architecture
- Append rows to `LARGE_FORMS`; generators in `add-sub-large-unknown-generators.ts`;
  column picture via `ColumnCalcScene.buggy`-like `hidden` index list (optional field).

## Related code files
- Create: `src/arithmetic/add-sub-large-unknown-generators.ts`, `add-sub-large-filter-generators.ts` (+tests)
- Modify: `src/arithmetic/add-sub-large-forms.ts` (append), `column-calc-scene-types.ts` (optional
  `hidden`), `src/ui/dialog-scenes/scenes/column-calc-scene-svg.ts` (draw "?" boxes, +test),
  `add-sub-large-format-strings.ts` (append keys), `tools/practice/repeat-report.test.ts`
- Delete: none

## Implementation Steps
1. Branch from phase 2: `muse-min/math3-p03-large-unknowns`.
2. find-unknown generator + oracle tests for all three roles.
3. `hidden` field + renderer "?" boxes; svg test; missing-digit-column generator + tests
   (hidden digits answer = true digits, ≥ 1 regroup somewhere at T3).
4. filter-threshold + bracket-expr generators + tests (at least one and not all selected).
5. Form rows; fingerprint-distinct test; repeat meter rows.
6. e2e: extend `add-sub-column.spec.ts` with one missing-digit-column item (desktop + tablet-portrait).
7. Coverage table → `reports/coverage-p03.md`; gates; PR with `parity-change`.

## Todo list
- [ ] find-unknown form
- [ ] Column `hidden` digits + renderer
- [ ] missing-digit-column form
- [ ] filter-threshold, bracket-expr forms
- [ ] Rows, fingerprint, meter
- [ ] e2e, coverage table, PR

## Success Criteria
- Every unknown answer satisfies the equation; all numbers within range, none negative.
- Coverage table: B54–B65, B77 gain tìm thành phần, chữ số thiếu, lọc theo ngưỡng, biểu thức ngoặc.
- Unit tests green; touched e2e green on desktop-chromium + tablet-portrait.

## Risk Assessment
- Hidden digit inferable from the carry mark → carries are never pre-drawn (2A rule) — keep it.
- Multi-select on 5-digit expressions is long to read on phone → max 4 options, T3 only.

## Security Considerations
- None.

## Next steps
- Add/sub priority block done. Phase 4 (measurement) is disjoint and can stack here.
- Phase 8 waits until 1–3 are merged (shared `arithmetic-item-for-skill.ts`).
