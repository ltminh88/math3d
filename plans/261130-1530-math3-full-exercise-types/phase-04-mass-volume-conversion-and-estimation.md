# Phase 4: mass and volume — kg↔g, l↔ml, expressions with units, estimation

## Context links
- Parent: [plan.md](plan.md) · Audit §1 B31, B32, B34, B35, B43, B79; §3 items 7–8; §4 gap 5
- Depends: [Phase 1](phase-01-large-add-sub-column-method.md) (`pickForm` only)
- Reuse: `src/measurement/mass-volume-temperature-generators.ts` (378 lines), balance + jug scenes
  (`geo-scene-types.ts`), `measurement-distractors.ts`, length ladder pattern (`length-ladder-generators.ts`)
- Rule: `docs/code-standards.md` content rules (today: no kg↔g, no l↔ml) → decision **M7**

## Overview
- Date: 2026-11-30
- Description: new forms in `meas-gram`, `meas-gram-calc`, `meas-ml`, `meas-ml-calc`,
  `meas-temperature`: convert kg↔g and l↔ml, compare mixed units, two-operation expressions with
  units, choose the reasonable measure (mass, volume, temperature). Lifts the content rule (M7).
- Priority: P1 (measurement, author priority 2)
- Implementation status: done (#140)
- Review status: not reviewed
- Owner: muse-min · Effort: 1.5d · Stackable on: 3 (disjoint folder)

## Key Insights
- Skills exist for each topic; only forms are missing → no new ids (M5).
- 1 kg = 1 000 g, 1 l = 1 000 ml → numbers up to 1 000 for these skills; M7 states the exception.
- Estimation = choose among 3 plausible-looking measures for an everyday object (own object list,
  like `length-everyday-objects.ts`); temperature estimation reuses `meas-temperature`.
- B34 "ghép quả cân / ca nước" can be a choose-the-set form (which two weights make X g).

## Requirements
- Functional
  - Split `mass-volume-temperature-generators.ts` → `mass-generators.ts`, `volume-generators.ts`,
    `temperature-generators.ts`; seed-equal tests.
  - `convert` (T1+): `n kg = ? g`, `? kg = n g` (n kg ≤ 1), `l ↔ ml` likewise; whole numbers only.
  - `compare-mixed` (T2+): `1 kg ☐ 950 g`, `1 l ☐ 1 000 ml`, choose < > =.
  - `unit-expr` (T2+ in `-calc`): `a g + b g − c g`, `a ml × 2 + b ml`; answer with unit label.
  - `pick-weights` (T3 in `meas-gram-calc`): choose two weights from a set that make X g (multi-select).
  - `estimate` (T1+): object → pick the reasonable mass / volume / temperature among 3.
  - Strings in `mass-volume-format-strings.ts`; everyday objects in `mass-volume-everyday-objects.ts`.
  - `docs/code-standards.md` content-rule line: add M7 exception (ids, ≤ 1 000, no decimals).
- Non-functional: pure, seeded, < 200 lines per file.

## Architecture
- Each skill generator → `pickForm(rng, tier, MASS_FORMS[id])` → legacy form or a new form;
  balance/jug scenes reused where a picture helps, else text only.

## Related code files
- Create: `src/measurement/mass-generators.ts`, `volume-generators.ts`, `temperature-generators.ts`,
  `mass-volume-convert-generators.ts`, `mass-volume-estimate-generators.ts`,
  `mass-volume-format-strings.ts`, `mass-volume-everyday-objects.ts` (+ tests)
- Modify: `src/measurement/measurement-item-for-skill.ts` (imports after split),
  `measurement-generators.test.ts` (move cases), `docs/code-standards.md` (one content-rule line),
  `tools/practice/repeat-report.test.ts`
- Delete: `src/measurement/mass-volume-temperature-generators.ts` (after split)

## Implementation Steps
1. Branch `muse-min/math3-p04-mass-volume` (from phase 3 branch if 3 is still in CI).
2. Split the 378-line file; seed-equality tests for the 6 legacy skills.
3. Convert + compare-mixed forms; oracle tests (unit math, range ≤ 1 000).
4. unit-expr + pick-weights; tests (no negative intermediate, unit label correct).
5. Everyday-object lists (own wording) + estimate form; test the correct option is unique.
6. Content-rule line (M7) in code-standards; fingerprint-distinct test; repeat meter rows.
7. Coverage table → `reports/coverage-p04.md`; gates; PR.

## Todo list
- [ ] Split file, seeds equal
- [ ] convert, compare-mixed
- [ ] unit-expr, pick-weights
- [ ] estimate + object lists
- [ ] M7 content rule in docs
- [ ] Fingerprint, meter, coverage table, PR

## Success Criteria
- All conversion answers exact; no decimals; numbers ≤ 1 000 only for the M7 ids.
- Coverage table: B31, B32, B34, B35, B43, B79 gain đổi kg↔g, l↔ml, biểu thức có đơn vị, ước lượng.
- Unit tests green; no new scene kind → e2e only if a touched spec exists (none expected).

## Risk Assessment
- Estimation answers can be culturally ambiguous → only objects with an obvious order of magnitude
  (a bag of rice vs a feather), distractors ×10 / ÷10 away.
- Rule lift leaks to other skills → M7 lists exact ids; a test asserts other measurement ids ≤ 100.

## Security Considerations
- None.

## Next steps
- Phase 5 (length relink) stacks on this branch.
