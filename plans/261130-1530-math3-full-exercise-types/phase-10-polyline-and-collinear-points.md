# Phase 10: polyline length (SVG scene + text) and three collinear points

## Context links
- Parent: [plan.md](plan.md) · Audit §1 B7, B8, B16, B28, B43, B58, B79; §3 items 1–2; §4 gap 4
- Depends: [Phase 1](phase-01-large-add-sub-column-method.md) (`pickForm`); stacks on 9
- Reuse: `src/geometry/geo-scene-types.ts` (`segment`, `shapes` patterns),
  `src/ui/dialog-scenes/scenes/geometry-segment-circle-scene-svg.ts`, `dialog-scene-registry`,
  `midpoint-and-circle-generators.ts` (213), `geometry-item-for-skill.ts`
- Decision: **M2** (scene + text-only variant)

## Overview
- Date: 2026-11-30
- Description: one new scene kind `point-path` (labelled points + an ordered path + optional
  segment length labels) serving two new skills: `geo-polyline-length` (length of a polyline,
  B7 B28 B43 B58; B8 via mixOf 7) and `geo-collinear` (which three points lie on one line,
  B7 B16; B79 via mixOf 16).
- Priority: P3 (author priority 5)
- Implementation status: done (#150)
- Review status: not reviewed
- Owner: muse-min · Effort: 1.5d · Stackable on: 9 (append next to geometry entries in `skill-catalog.ts`)

## Key Insights
- Neither topic has a skill → two new ids (M5). One scene kind covers both: polyline = path with
  labels; collinear = points only, some on a straight line (exact grid coordinates, no float test).
- Polyline is add-with-units practice the child needs: text-only variant at T1 (no picture), scene
  at T2, mixed units (cm + mm, ≤ D1 range) or "equal segments → multiply" at T3.
- The `geo-scene-types.ts` header says scene numbers ≤ 100; polyline sides stay ≤ 100 cm.

## Requirements
- Functional
  - `point-path` scene: `points: (Labeled & {x, y})[]`, `path: string[]`, `sideLabels?: {from, to, text}[]`.
  - Renderer `geometry-point-path-scene-svg.ts`: dots, letters, path lines, side labels; grid units;
    registered in the dialog scene registry. Fits phone width; labels never overlap (test boxes).
  - `geo-polyline-length` forms: `text-sum` (T1), `scene-sum` (T2), `equal-sides` (T2: n equal
    sides → n × a), `mixed-units` (T3: cm + mm, answer in mm), `compare-two` (T3: which polyline
    is longer).
  - `geo-collinear` forms: `pick-line` (T1: which group of 3 lies on one line, MCQ),
    `true-false` (T2), `count-lines` (T3: how many triples are collinear, ≤ 3 lines).
  - Entries appended in `skill-catalog.ts` geometry block; lesson tests updated.
- Non-functional: pure generators; renderer is DOM/SVG only in `ui/`; < 200 lines each.

## Architecture
- `geometry-item-for-skill` → new generators in `polyline-collinear-generators.ts` → GeoItem with
  `point-path` scene → dialog registry → new svg renderer.

## Related code files
- Create: `src/geometry/polyline-collinear-generators.ts`, `point-path-templates.ts` (+ tests),
  `src/ui/dialog-scenes/scenes/geometry-point-path-scene-svg.ts` (+ test)
- Modify: `src/geometry/geo-scene-types.ts` (union append), `geometry-item-for-skill.ts`,
  `geometry-strings.ts` (169 → new keys in `geometry-point-path-strings.ts` if > 200),
  `src/ui/dialog-scenes/dialog-scene-registry.ts`, `src/learning/skill-catalog.ts` (append 2),
  `src/learning/kntt-lesson-index.test.ts`, `tools/practice/repeat-report.test.ts`,
  `tests/e2e/lesson-practice.spec.ts` (one polyline item)
- Delete: none

## Implementation Steps
1. Branch from phase 9: `muse-min/math3-p10-polyline`.
2. Scene type + templates (own coordinates, never traced from the book) + tests.
3. Renderer + svg test (path count, label positions inside viewBox); registry entry.
4. Polyline forms + oracle tests; collinear forms with exact-integer collinearity check.
5. Entries + lesson links (B7, B16, B28, B43, B58); lesson tests; fingerprint-distinct; meter.
6. e2e: solve one polyline scene item by `tap()` on desktop + tablet-portrait.
7. Coverage table → `reports/coverage-p10.md`; gates; PR with `parity-change`.

## Todo list
- [ ] `point-path` scene + templates
- [ ] SVG renderer + registry
- [ ] `geo-polyline-length` (5 forms)
- [ ] `geo-collinear` (3 forms)
- [ ] Entries, lesson tests, meter
- [ ] e2e, coverage table, PR

## Success Criteria
- Polyline answer = sum of labelled sides; collinear answer verified by integer cross product = 0.
- Coverage table rows: B7, B8, B16, B28, B43, B58, B79 before/after.
- Unit tests green; touched e2e green on desktop-chromium + tablet-portrait; parity recaptured by reviewer.

## Risk Assessment
- `dialogRenderable` drops items whose scene has no renderer → registry test asserts `point-path`.
- Near-collinear distractors look collinear on small screens → distractor point ≥ 1 grid unit off.

## Security Considerations
- None.

## Next steps
- Phase 11 stacks here (shares `geo-scene-types.ts`).
