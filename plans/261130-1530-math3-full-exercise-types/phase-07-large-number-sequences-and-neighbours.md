# Phase 7: numbers to 10 000 / 100 000 — neighbours, sequences, number line, cards, riddles

## Context links
- Parent: [plan.md](plan.md) · Audit §1 B45, B46, B49, B59, B60, B62, B76; §3 item 12; §4 gap 7
- Depends: [Phase 1](phase-01-large-add-sub-column-method.md) (`pickForm`)
- Reuse: `src/numbers/compare-order-generators.ts` (329 lines; neighbours/sequence at 1 000),
  `place-value-generators.ts` (201), number-line scene, `numbers-distractors.ts`

## Overview
- Date: 2026-11-30
- Description: forms for the large-number skills: number before/after, three consecutive numbers,
  continue a sequence (step 1, 10, 100, 1 000), place on a number line (tia số), compare with a
  sum of places (B46), missing digit that makes a comparison true (B60), make the largest/smallest
  number from digit cards (B45/B46), digit riddles (B62/B76).
- Priority: P2 (author priority 4, groundwork for large add/sub)
- Implementation status: done (#148)
- Review status: not reviewed
- Owner: muse-min · Effort: 1.25d · Stackable on: 6 (disjoint folder)

## Key Insights
- `num-neighbors-1000` / `num-sequence-1000` exist only at 1 000. M5: forms go inside the B45/B59
  skills (`num-read-write-10000`, `num-read-write-100000`), no new ids.
- Number-line labels with 4–5 digits are wide → tick labels every 2nd tick on phone.

## Requirements
- Functional
  - Split `compare-order-generators.ts` (329) and `place-value-generators.ts` (201) first; seeds equal.
  - In `num-read-write-10000` / `-100000`: `neighbours` (T1+), `consecutive-three` (T1+),
    `sequence` (T2+: step 1/10/100/1 000, round-hundred or round-thousand runs), `number-line` (T2+).
  - `num-compare-10000`: `compare-with-sum` (T2+): `4 000 + 300 + 5 ☐ 4 350`.
  - `num-compare-100000`: `missing-digit-compare` (T3): `52 ?17 > 52 817`, pick the digits that work.
  - `num-place-value-10000`: `digit-cards` (T2+): 4 cards → largest / smallest number (no leading 0).
  - `num-expand-100000`: `digit-riddle` (T3): clues about places → the number (MCQ).
- Non-functional: pure, seeded, < 200 lines; generic clues, own wording.

## Architecture
- Number generators → `pickForm` → legacy or new form; number-line form sets the existing scene
  with `from`, `step`, `ticks` at the lesson range.

## Related code files
- Create: `src/numbers/large-neighbour-sequence-generators.ts`, `large-compare-forms-generators.ts`,
  `digit-cards-riddle-generators.ts`, `compare-generators.ts` + `order-generators.ts` (split),
  `place-value-read-generators.ts` (split) (+ tests)
- Modify: `src/numbers/compare-order-generators.ts` (split/remove), `place-value-generators.ts`,
  `number-item-for-skill.ts`, `numbers-strings.ts` (173 → new keys in `numbers-large-format-strings.ts`),
  `numbers-scene-types.ts` (only if a label-step field is needed),
  `src/ui/dialog-scenes/scenes/number-line-scene-svg.ts` (+test), `tools/practice/repeat-report.test.ts`,
  `tests/e2e/lesson-scenes-numbers.spec.ts`
- Delete: none (old files become < 30-line barrels if widely imported)

## Implementation Steps
1. Branch from phase 6: `muse-min/math3-p07-large-numbers`.
2. Split the two files; seed-equal tests.
3. neighbours, consecutive-three, sequence forms + oracle tests (no number > range, none < 0).
4. number-line form + label thinning in the renderer; svg test.
5. compare-with-sum, missing-digit-compare (all working digits marked correct), digit-cards, riddle.
6. Fingerprint-distinct test; meter rows; e2e number-line item desktop + tablet-portrait.
7. Coverage table → `reports/coverage-p07.md`; gates; PR (`parity-change` if number-line shots move).

## Todo list
- [ ] Split generators
- [ ] neighbours / consecutive / sequence
- [ ] number-line form + renderer
- [ ] compare-with-sum, missing-digit-compare
- [ ] digit-cards, digit-riddle
- [ ] Fingerprint, meter, e2e, coverage table, PR

## Success Criteria
- Sequence answers follow the stated step; digit-card answers have no leading zero.
- Coverage table: B45, B46, B49, B59, B60, B62, B76 rows before/after.
- Unit tests green; `lesson-scenes-numbers.spec.ts` green on desktop-chromium + tablet-portrait.

## Risk Assessment
- Multi-correct missing-digit compare confuses the pad → use multi-select with 4–5 digit chips.
- Riddles get wordy → max 2 clues, T3 only.

## Security Considerations
- None.

## Next steps
- Phase 8 needs phases 1–3 merged (shared arithmetic dispatcher); otherwise stack on 7.
