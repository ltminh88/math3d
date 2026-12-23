# Phase 1: column method to 100 000 + shared form picker

## Context links
- Parent: [plan.md](plan.md) · Audit: [research/audit-math-sgk-coverage.md](research/audit-math-sgk-coverage.md) §1 B54–B64, §4 gap 1
- Reuse: `src/arithmetic/add-sub-column-generator.ts` (2A, ≤ 999), `column-calc-scene-types.ts`,
  `src/ui/dialog-scenes/scenes/column-calc-scene-svg.ts`, `add-sub-pair-pickers.ts`
- Prior plan: `plans/261126-2145-math-add-sub-length-boost/phase-02a-column-calc-scene.md`

## Overview
- Date: 2026-11-30
- Description: the column method ("đặt tính rồi tính", digit by digit, carry/borrow choice per
  column) for 4- and 5-digit add/sub, as a new form of `add-4digit`, `sub-4digit`, `add-5digit`,
  `sub-5digit`. Adds the shared `pickForm` helper every later phase uses.
- Priority: P1 (child weak at add/sub)
- Implementation status: done (column method from #135)
- Review status: not reviewed
- Owner: muse-min · Effort: 1.5d · Stackable on: — (first)

## Key Insights
- Today 4/5-digit skills are "Tính a ± b" on the pad only; the column scene caps results at 999.
- 5 columns = up to 9 steps (5 digits + 4 regroup choices). Too long for T1 → column form at T2+.
- Signature already includes every step prompt key + scene, so a column item and a pad item with
  the same numbers fingerprint differently (M5); add a test that proves it.

## Requirements
- Functional
  - `src/practice/item-form-picker.ts`: `pickForm<F>(rng, tier, table: {form: F, minTier}[])`,
    pure, one rng draw; with one eligible form it still draws (stable rng contract). Frozen after.
  - Split `add-sub-column-generator.ts` (213) into `add-sub-column-steps.ts` (digit + regroup
    steps for N columns) and the generator file; seed-equal tests for `add-sub-column`.
  - Column steps generalised to 4 and 5 columns; carries/borrows across zeros (e.g. 7 000 − 2 486
    style: borrow chain) handled and tested.
  - `add-sub-large-forms.ts`: form table per large skill: `calc` (T1+), `column` (T2+). Phases 2–3
    append rows here.
  - Scene: `top`/`bottom` up to 5 digits; renderer lays out 5 columns + carry row ≥ 44 px targets
    unaffected (the scene is a picture, input stays on the pad/choices).
- Non-functional: pure, seeded, < 200 lines per file, vi source strings via `defineStrings`.

## Architecture
- `arithmetic-item-for-skill` → `add-4digit` generator → `pickForm(rng, tier, LARGE_FORMS['add-4digit'])`
  → `calc` (legacy path, unchanged) or `column` (shared column steps, range 10 000 / 100 000).

## Related code files
- Create: `src/practice/item-form-picker.ts` (+test), `src/arithmetic/add-sub-column-steps.ts`,
  `src/arithmetic/add-sub-large-forms.ts` (+test)
- Modify: `src/arithmetic/add-sub-column-generator.ts` (split), `add-sub-calc-generators.ts`
  (4/5-digit entry through the form table), `column-calc-scene-types.ts` (doc: up to 5 digits),
  `src/ui/dialog-scenes/scenes/column-calc-scene-svg.ts` (+test), `tools/practice/repeat-report.test.ts`
  (Table A rows), `tests/e2e/add-sub-column.spec.ts`
- Delete: none

## Implementation Steps
1. Branch `muse-min/math3-p01-column-large`. Write `pickForm` + tests (eligibility by tier, one draw).
2. Split the column generator; seed-equality test for `add-sub-column` T1–T3 over 200 seeds.
3. Generalise steps to N columns; table tests for carry chains and borrow-across-zero.
4. Form table + wire the four large skills; form 0 = legacy calc path.
5. Renderer: 5-column layout; svg unit test (column count, no pre-drawn carries).
6. Fingerprint test: same pair as `calc` vs `column` → different fingerprints.
7. Repeat meter rows; e2e: one 5-digit column item solved by `tap()` on desktop + tablet-portrait.
8. Coverage table (M6) → `reports/coverage-p01.md`; gates; PR with `parity-change`.

## Todo list
- [ ] `pickForm` helper + tests
- [ ] Column generator split, seeds equal
- [ ] N-column steps, carry/borrow chains
- [ ] Form table, 4 skills wired
- [ ] Renderer 5 columns + test
- [ ] Fingerprint distinct test, repeat meter rows
- [ ] e2e desktop + tablet-portrait
- [ ] Coverage table, PR

## Success Criteria
- Column items at 10 000 / 100 000 are solvable step by step; every digit step answer = true digit.
- T1 items for the four skills unchanged except pinned seeds noted in the PR.
- Coverage table: B54, B55, B63, B64 gain "đặt tính từng hàng"; before/after listed.
- Unit tests green; e2e `add-sub-column.spec.ts` green on desktop-chromium + tablet-portrait.

## Risk Assessment
- Phone width overflow → check mobile-pixel shot in parity; shrink digit font before adding scroll.
- Seed drift in daily/e2e fixtures → regenerate pinned values in the same PR.

## Security Considerations
- None (pure generators, no data leaves the device).

## Next steps
- Phase 2 stacks on this branch (appends rows to `add-sub-large-forms.ts`).
