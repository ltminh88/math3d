# Phase 5: relink `meas-len-*`, length expressions, perimeter/area forms

## Context links
- Parent: [plan.md](plan.md) · Audit §1 B7, B30, B35, B53, B79, B81; §4 note on B7
- Depends: [Phase 4](phase-04-mass-volume-conversion-and-estimation.md) (measurement folder order)
- Reuse: `src/measurement/length-skill-entries.ts`, `length-add-sub-generators.ts`,
  `perimeter-generators.ts`, `area-generators.ts` (250 lines), ruler scene (`meas-ruler-read`)
- Lessons: `src/learning/kntt-lessons-tap1.ts` (B7 comment, B35 mixOf), `kntt-lessons-tap2.ts` (B79 mixOf)

## Overview
- Date: 2026-11-30
- Description: M4 relink (drop B7 from the 8 `meas-len-*` entries, keep B30; B35/B79 get them via
  `mixOf`); length expressions with units (mm/cm, two operations); M3 replacements for hand
  measuring (read the ruler, choose the drawing of a given length); perimeter with unit change
  (dm/m → cm, B53) and square area from perimeter (B81).
- Priority: P1 (length, author priority 2)
- Implementation status: done (#149)
- Review status: not reviewed
- Owner: muse-min · Effort: 1.25d · Stackable on: 4

## Key Insights
- B7 has no length-conversion exercises; B30 (mm) and B79 (review: m–dm–cm–mm) do. B79 already
  mixes 30, B35 mixes 30, so dropping `t1(7)` loses no lesson the book teaches.
- Stats/Leitner/seen are keyed by skill id → relink moves no data; daily draws attempted skills, so
  the child keeps getting `meas-len-*` in daily (M4). Lesson progress for B7 may drop: check
  `lesson-progress.ts` reads skills of the lesson, and note any star change in the PR.
- `meas-ruler-read` stays at B7 (unresolved Q1 default).

## Requirements
- Functional
  - `length-skill-entries.ts`: `[t1(30)]` for all 8; test that B30/B35/B79 still list them and B7 not.
  - Fix stale B7 comment in `kntt-lessons-tap1.ts` ("not practicable yet").
  - `meas-len-add-sub`: new form `unit-expr` (T2+): `a mm + b mm − c mm`, `a cm × 2 + b cm`.
  - `meas-ruler-read`: new form `choose-drawing` (T2+): pick the segment of length n cm/mm among 3
    ruler-backed drawings (reuse ruler scene, options as segment lengths).
  - `meas-perimeter-rect`: form `mixed-units` (T2+): sides given in dm and cm → perimeter in cm.
  - `meas-area-square`: form `from-perimeter` (T3): square perimeter → side → area.
  - Split `area-generators.ts` (250) before adding the form.
- Non-functional: pure, seeded, < 200 lines; length numbers stay within D1 (≤ 1 000).

## Architecture
- Entries edit only (relink); forms via `pickForm` in the four generators above.

## Related code files
- Create: `src/measurement/area-square-generators.ts` (split from area), `length-unit-expr-generators.ts` (+tests)
- Modify: `src/measurement/length-skill-entries.ts`, `length-add-sub-generators.ts`,
  `perimeter-generators.ts`, `area-generators.ts`, `perimeter-area-strings.ts`, `length-strings.ts`,
  `src/learning/kntt-lessons-tap1.ts` (comment only), `src/learning/kntt-lesson-index.test.ts`,
  `tools/practice/repeat-report.test.ts`
- Delete: none

## Implementation Steps
1. Branch from phase 4: `muse-min/math3-p05-length-relink`.
2. Relink entries; update lesson-index tests; run lesson-coverage test (B7 still practicable).
3. Check `lesson-progress` for B7 star effect; note it in the PR.
4. Split area file; seeds equal.
5. Four new forms + oracle tests; fingerprint-distinct tests.
6. Repeat meter rows; coverage table → `reports/coverage-p05.md`; gates; PR.

## Todo list
- [ ] Relink 8 skills, tests updated
- [ ] B7 comment fixed, progress effect checked
- [ ] Area split
- [ ] unit-expr, choose-drawing, mixed-units, from-perimeter
- [ ] Meter, coverage table, PR

## Success Criteria
- `skillsOfLesson(7)` has no `meas-len-*`; 30, 35, 79 include them; daily planner test unchanged.
- Coverage table: B7 (link fixed), B30, B35, B53, B79, B81 rows before/after.
- Unit tests green; choose-drawing reuses the ruler renderer → e2e only if a touched spec covers it.

## Risk Assessment
- Lesson walkthrough e2e pins B7's skill list → update fixture in the same PR.
- choose-drawing on phone: three rulers stacked may be tall → max 3 options, short lengths at T2.

## Security Considerations
- None.

## Next steps
- Phase 6 (time) stacks here; both edit the content-rule line → keep edits on separate lines.
