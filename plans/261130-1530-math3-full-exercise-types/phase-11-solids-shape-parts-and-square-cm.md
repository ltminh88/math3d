# Phase 11: cylinder/sphere, vertex/side names, circle-in-square, cm²

## Context links
- Parent: [plan.md](plan.md) · Audit §1 B7, B19, B22, B43, B51; §3 items 3, 14; §4 "other gaps"
- Depends: [Phase 10](phase-10-polyline-and-collinear-points.md) (shared `geo-scene-types.ts`)
- Reuse: `src/geometry/solid-generators.ts`, `shape-generators.ts` (164), `polygon-templates.ts`,
  `midpoint-and-circle-generators.ts` (213), `src/measurement/area-generators.ts` (split in phase 5),
  `src/ui/dialog-scenes/scenes/geometry-solids-scene-svg.ts`, `geometry-angles-shapes-scene-svg.ts`

## Overview
- Date: 2026-11-30
- Description: residual geometry forms so the re-audit can reach ≥ 95%: recognise cylinder and
  sphere among solids (B7, B43); name vertices and sides of a labelled triangle/quadrilateral and
  use "opposite sides of a rectangle are equal" (B19); circle inside a square, side ↔ diameter (B22);
  read/write cm² and add/subtract with cm² (B51).
- Priority: P3 (author priority 5 + residual gaps)
- Implementation status: done (branch `reviewer/math3-p11-solids`; coverage in reports/coverage-p11.md)
- Review status: not reviewed
- Owner: muse-min · Effort: 1.25d · Stackable on: 10

## Key Insights
- All four topics already have a skill → forms only, no new ids (M5):
  `geo-solid-identify`, `geo-shape-classify`, `geo-radius-diameter`, `meas-area-count`.
- `solids` scene has only `dims`; add optional `solid: 'cube' | 'box' | 'cylinder' | 'sphere'`
  (default derived from dims, so old items render the same → seed and parity stable).
- Vertex letters need optional `vertexLabels` on `shapes` items.

## Requirements
- Functional
  - Split `midpoint-and-circle-generators.ts` (213) before adding a form; seeds equal.
  - `geo-solid-identify`: form `round-solids` (T1+): pick the cylinder / sphere / cube among 3–4.
  - Solids renderer: cylinder (ellipse top + sides) and sphere (circle + equator ellipse).
  - `geo-shape-classify`: forms `name-vertices` (T1: which letters are the vertices),
    `name-sides` (T2: pick the sides of the triangle ABC), `rect-opposite` (T3: AB = n, find CD,
    then the walk around it).
  - `geo-radius-diameter`: form `circle-in-square` (T2+): square side ↔ circle diameter/radius.
  - `meas-area-count`: forms `read-write-cm2` (T1: "12 cm²" wording MCQ), `cm2-calc` (T2: a cm² + b cm²,
    n × a cm²).
- Non-functional: pure, seeded, < 200 lines; numbers ≤ 100.

## Architecture
- Existing generators → `pickForm` → new form; scene fields are optional, so legacy items are
  byte-identical (fingerprints unchanged for legacy forms).

## Related code files
- Create: `src/geometry/round-solid-generators.ts`, `shape-parts-generators.ts`,
  `circle-generators.ts` + `midpoint-generators.ts` (split), `src/measurement/area-cm2-generators.ts` (+ tests)
- Modify: `src/geometry/geo-scene-types.ts` (optional `solid`, `vertexLabels`), `solid-generators.ts`,
  `shape-generators.ts`, `midpoint-and-circle-generators.ts` (split/remove), `geometry-strings.ts`,
  `src/ui/dialog-scenes/scenes/geometry-solids-scene-svg.ts`, `geometry-angles-shapes-scene-svg.ts`
  (+ tests), `src/measurement/area-generators.ts` (hook), `perimeter-area-strings.ts`,
  `tools/practice/repeat-report.test.ts`, `tests/e2e/lesson-scenes-market.spec.ts` or the geometry
  scenes spec that already covers solids (whichever exists — touched spec only)
- Delete: none

## Implementation Steps
1. Branch from phase 10: `muse-min/math3-p11-solids-parts`.
2. Split circle/midpoint file; seeds equal.
3. Optional scene fields + renderers (cylinder, sphere, vertex letters); svg tests; legacy shots unchanged.
4. Forms: round-solids, name-vertices, name-sides, rect-opposite, circle-in-square, cm² forms + tests.
5. Fingerprint-distinct test; meter rows.
6. e2e: one round-solids item by `tap()` on desktop + tablet-portrait.
7. Coverage table → `reports/coverage-p11.md`; gates; PR with `parity-change`.

## Todo list
- [x] Split circle/midpoint generators
- [x] Cylinder + sphere render, vertex labels
- [x] New forms (round-solids, name-vertices, name-sides, rect-opposite, circle-in-square, read-write-cm2, cm2-calc)
- [x] Fingerprint, meter, e2e, coverage table (PR: reviewer pushes)

## Success Criteria
- Legacy solids/shapes items render pixel-identical (parity diff only on new forms).
- Coverage table rows: B7, B19, B22, B43, B51 before/after.
- Unit tests green; touched e2e green on desktop-chromium + tablet-portrait.

## Risk Assessment
- Sphere vs circle confusion in a flat drawing → shading + equator ellipse; options name solids only.
- Optional fields leak into fingerprints of old items → omit when undefined (JSON.stringify drops it).

## Security Considerations
- None.

## Next steps
- Phase 12: re-audit and docs.
