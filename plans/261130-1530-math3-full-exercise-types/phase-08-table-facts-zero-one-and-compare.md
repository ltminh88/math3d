# Phase 8: table facts — ×/÷ by 0 and 1, compare two products, filter, grid lookup

## Context links
- Parent: [plan.md](plan.md) · Audit §1 B4, B8, B10, B12, B15; §2 (tables: ≈9 forms, none of these); §4 gap 10
- Depends: phases 1–3 **merged** (this edits `arithmetic-item-for-skill.ts` and `arithmetic-skill-entries.ts`)
- Reuse: `src/arithmetic/mul-generators.ts` (193), `div-generators.ts`, `learning/curriculum-tables.ts`,
  `learning/question-generator.ts` (6 forms, unused in game — mine for ideas, do not wire it)

## Overview
- Date: 2026-11-30
- Description: two new arithmetic skills for the table lessons: `mul-div-zero-one` (rules ×1, :1,
  ×0, 0 : n — B8) and `table-facts-compare` (compare two table products/quotients, filter facts by
  a threshold, find two factors for a product, read the multiplication grid — B4, B10, B12, B15).
- Priority: P2 (author priority 4)
- Implementation status: done (branch `reviewer/math3-p08-tables`, coverage in reports/coverage-p08.md)
- Review status: not reviewed
- Owner: muse-min · Effort: 1.25d · Stackable on: 7 (only once 1–3 are merged)

## Key Insights
- Table lessons drill facts (FactKey, factors 2–10); facts have no "form" hook, so these need
  skill ids — the topic has none today (M5 allows new ids). Skills can link to `tables` lessons
  (`pattern-skip-count` already does).
- 0 and 1 rules must never produce n : 0 → guard + test.
- Grid lookup needs a table picture → reuse the data-table scene (`data-table-scene-svg.ts`) with a
  small 4×4 slice, not a new scene.

## Requirements
- Functional
  - `mul-div-zero-one` (B8): forms `rule-calc` (T1: n × 1, 1 × n, n : 1, n × 0, 0 : n),
    `rule-true-false` (T2: verdict with fix; false = "n × 0 = n" style bug), `missing` (T3: `? × 1 = 7`,
    `5 × ? = 0`).
  - `table-facts-compare` (B4, B10, B12, B15): forms `compare-two` (T1: `3 × 4 ☐ 2 × 6`),
    `filter-threshold` (T2: select all facts with result > X), `factor-pair` (T2: pick the pair
    whose product is P, from table facts), `grid-read` (T3: grid slice, find row × column).
  - Entries appended to `arithmetic-skill-entries.ts`; generators in new files; dispatcher entries.
  - `n : 0` never generated (test over 2 000 seeds).
- Non-functional: pure, seeded, < 200 lines; numbers ≤ 100 (table range).

## Architecture
- New `TABLE_EXTRA_GENERATORS` map in `table-extra-generators.ts` spread into the arithmetic
  dispatcher; forms through `pickForm`.

## Related code files
- Create: `src/arithmetic/table-zero-one-generators.ts`, `table-facts-compare-generators.ts`,
  `table-extra-generators.ts`, `table-extra-strings.ts` (+ tests)
- Modify: `src/arithmetic/arithmetic-skill-entries.ts` (append 2), `arithmetic-item-for-skill.ts`
  (spread map), `src/learning/kntt-lesson-index.test.ts` (B4/B8/B10/B12/B15 skill lists),
  `tools/practice/repeat-report.test.ts`
- Delete: none

## Implementation Steps
1. Branch `muse-min/math3-p08-table-facts` from main after 3 merged (else from 7 with a rebase note).
2. zero-one generator + tests (rules exact, no division by 0).
3. compare-two, filter-threshold, factor-pair, grid-read + tests (unique correct; all distinct).
4. Entries + dispatcher; lesson-coverage + lesson-index tests updated.
5. Fingerprint-distinct test; meter rows.
6. Coverage table → `reports/coverage-p08.md`; gates; PR (grid reuses an existing renderer; add
   `parity-change` only if any shot moves).

## Todo list
- [ ] `mul-div-zero-one` (3 forms)
- [ ] `table-facts-compare` (4 forms)
- [ ] Entries, dispatcher, lesson tests
- [ ] Fingerprint, meter, coverage table, PR

## Success Criteria
- B8 shows the 0/1 rules; B4, B10 show compare/filter; B12 grid + factor pair.
- Coverage table rows for B4, B8, B10, B12, B15 before/after.
- Unit tests green; no new scene kind → no new e2e (lesson-practice spec still green).

## Risk Assessment
- New ids enter daily only after a lesson run → expected (daily pool rule); note in the PR.
- Grid slice too small to need reading → 4×4 with both headers, target cell not on an edge at T3.

## Security Considerations
- None.

## Next steps
- Phase 9 stacks here (appends next to these entries).
