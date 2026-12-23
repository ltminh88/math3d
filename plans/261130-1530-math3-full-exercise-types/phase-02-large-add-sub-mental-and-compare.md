# Phase 2: large add/sub — mental round numbers, compare results, three numbers

## Context links
- Parent: [plan.md](plan.md) · Audit §1 B54, B55, B63–B65, B77; §4 gaps 2–3
- Depends: [Phase 1](phase-01-large-add-sub-column-method.md) (`pickForm`, `add-sub-large-forms.ts`)
- Reuse: `add-sub-format-generators.ts` (compare-estimate, bug-choice at 1 000), `add-sub-pair-pickers.ts`

## Overview
- Date: 2026-11-30
- Description: new forms for `add-4digit`, `sub-4digit`, `add-5digit`, `sub-5digit`:
  mental round thousands / hundreds / ten-thousands, compare two results (< > =), pick the
  largest/smallest result, sum of three large numbers (incl. round-number grouping).
- Priority: P1
- Implementation status: done (#137)
- Review status: not reviewed
- Owner: muse-min · Effort: 1.25d · Stackable on: 1 (append-only rows in the form table)

## Key Insights
- `add-sub-mental-round` exists only at 1 000 (B2); B54/B63 need it at thousands/ten-thousands.
  Same topic, other range → forms in the large skills, no new id (M5).
- Compare forms need traps from the bug catalogue (forgot carry) so a wrong pick names a bug.
- Three-number sums appear in B63/B65; keep results ≤ 100 000.

## Requirements
- Functional
  - `mental-round` (T1+): both operands round thousands (4-digit) or round thousands /
    ten-thousands (5-digit); answer on the pad.
  - `compare-results` (T2+): "a ± b ☐ c ± d", choose < > =; one pair built to be equal sometimes.
  - `pick-extreme` (T2+): 3–4 expressions, tap the largest (or smallest); distractor values from
    `bugValue` where possible.
  - `three-sum` (T3; T2 for 4-digit): a + b + c, at least one pair sums to a round number.
  - Strings vi + en in a new `add-sub-large-format-strings.ts`.
- Non-functional: pure, seeded, < 200 lines; generic wording, no SGK numbers.

## Architecture
- Append rows to `LARGE_FORMS`: `mental-round`, `compare-results`, `pick-extreme`, `three-sum`
  → generators in `add-sub-large-mental-generators.ts` and `add-sub-large-compare-generators.ts`.

## Related code files
- Create: `src/arithmetic/add-sub-large-mental-generators.ts`, `add-sub-large-compare-generators.ts`,
  `add-sub-large-format-strings.ts` (+ tests for each generator file)
- Modify: `src/arithmetic/add-sub-large-forms.ts` (append), `tools/practice/repeat-report.test.ts`
- Delete: none

## Implementation Steps
1. Branch from phase 1's branch: `muse-min/math3-p02-large-mental`.
2. Mental-round generator + oracle tests (answer = a ± b, operands round, ≤ range).
3. Compare + pick-extreme generators; tests: exactly one correct option, all options distinct.
4. Three-sum generator; test that a round-pair exists.
5. Append form rows; fingerprint-distinct test across the 6 forms of `add-5digit`.
6. Repeat meter rows; coverage table → `reports/coverage-p02.md`; gates; PR.

## Todo list
- [ ] mental-round form
- [ ] compare-results + pick-extreme forms
- [ ] three-sum form
- [ ] Form rows + fingerprint test
- [ ] Repeat meter, coverage table, PR

## Success Criteria
- Each new form draws at its tier for all four skills over 500 seeds without throwing.
- No result or intermediate exceeds the skill's range; no negative.
- Coverage table: B54, B55, B63, B64, B65, B77 gain nhẩm tròn nghìn/chục nghìn, so sánh kết quả,
  cộng 3 số.
- Unit tests green. No UI change (existing pad / choice / compare widgets) → no e2e, no parity.

## Risk Assessment
- Equal-result compare too rare → construct it on purpose 1 in 4 draws.
- Form mix dilutes plain calc practice → calc stays weight ≥ 1/3 at every tier (table weight).

## Security Considerations
- None.

## Next steps
- Phase 3 stacks on this branch.
