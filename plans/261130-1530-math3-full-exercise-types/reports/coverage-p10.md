# Coverage P10 — Polyline length and three collinear points (Math plan Phase 10)

Phase: 10 of "Toán 3 đủ dạng bài" (`plans/261130-1530-math3-full-exercise-types/`).
Branch: `reviewer/math3-p10-polyline-collinear`, from `main` (not stacked on
Phase 9; owner is now the reviewer). Audit: `research/audit-math-sgk-coverage.md`
§1 B7, B8, B16, B43, B58, B79 (B28 dropped, see below); §3 items 1–2; §4 gap 4. Counts and generic
type names only, no book sentences, numbers or pictures.

## What this phase adds

One new dialog scene kind, `point-path` (labelled points, optional paths through
them, optional side lengths), and two new skill ids (M5: neither topic had a skill):

- `geo-polyline-length` — length of a polyline = sum of its sides.
  - `text-sum` (T1): 2–4 sides listed in the text; the picture shows the path
    without lengths. Story keys `polyText2/3/4`.
  - `scene-sum` (T2): 3–4 sides, lengths written on the picture (`polyScene`).
  - `equal-sides` (T2): 3–5 equal sides of 2–8 cm → n × a (`polyEqual`).
  - `mixed-units` (T3): three sides, cm and mm mixed (mm sides 12–48, never a
    whole cm), answer in mm ≤ 100; the "added the raw numbers" total is a
    distractor (`polyMixed`).
  - `compare-two` (T3): two polylines ABC… and MNP…, which is longer, or equal
    (one time in four) (`polyCompare`).
- `geo-collinear` — three points in a straight line.
  - `pick-line` (T1): 5 points, exactly one straight triple, 4 options
    (distractors share two points with the straight triple first).
  - `true-false` (T2): 5–6 points, 1–2 straight triples, one claim.
  - `count-lines` (T3): 6 points, 1–3 straight triples (3 = a triangle with a
    point inside each side), answer from 1–4.

Geometry is exact and drawn to scale: every polyline side is an axis step or a
3-4-5 diagonal, so its grid length is its labelled length (2–15 cm; totals ≤ 60
cm, mm totals ≤ 100). Corners are real corners (interior angle ≥ 50°, never
straight), non-touching sides keep a gap. Collinear points are on an integer grid
(8 × 6): "in a line" is an integer cross product of 0; every other triple has a
smallest height ≥ 1 grid unit (≈ 32 px), points are ≥ 2 units apart. A pure
layout (`point-path-layout.ts`) places letters and lengths with no overlap, inside
a 320-wide picture ≤ 260 tall (phone portrait at ~1:1); the generators redraw any
scene it cannot lay out, and a test sweeps 400 seeds × 3 tiers × 2 skills.

| Lesson | SGK exercise types touched (generic) | Game forms before | Game forms after |
|---|---|---|---|
| B7 (review geometry + measurement, T1) | polyline length; three points in a line | none for either | + all polyline forms (gated by tier) + all collinear forms |
| B8 (mixed practice, T1) | polyline length | none | + polyline forms (via mix of B7) + collinear (via B7) |
| B16 (midpoint, T1) | three points in a line | none | + collinear forms (pick, true/false, count) |
| B22 (mixed practice, T1) | — (reviews B16) | — | + collinear forms via mix of B16 |
| B43 (review geometry + measurement, T1) | polyline with mm | none | + polyline forms incl. cm + mm (T3) |
| B58 (mixed practice, T2) | polyline length | none | + polyline forms |
| B79 (review geometry + measurement, T2) | three points in a line | none | + collinear forms via mix of B16 |

## What stays open in these lessons

- B28 (two-step word problems): not linked. The audit lists a polyline type
  there, but the lesson is fully covered by the `wp-*` skills and the type
  cannot be verified by name, so the reviewer dropped the link (R: P10 review).
- Drawing a polyline / measuring sides with a real ruler (M3: dropped; the
  to-scale picture is read, not measured).
- B7 solids (cylinder, sphere) — Phase 11.

## How the forms are gated

- Form tables in `src/geometry/point-path-forms.ts` through the frozen
  `pickForm` (one draw per call). Polyline: T1 1 row, T2 3 rows, T3 5 rows;
  collinear: T1 1, T2 2, T3 3.
- Fingerprints (M5): every form has its own story key; `polyline-collinear-forms.test.ts`
  asserts each tier draws exactly its keys over 1 000 seeds, first items of
  different keys fingerprint differently, and every key has > 1 fingerprint.
- Valley: the two ids stay out of `GEOMETRY_SKILLS` (the valley board has no
  point-path view); they are planned by lessons and daily only
  (`POINT_PATH_SKILLS`, added to the lesson planner's geometry list).

## Repeat meter (measured 2026-12-03, 2000 draws, 10 trials)

Table A distinct: geo-polyline-length T1 1908 / T2 1811 / T3 1935;
geo-collinear 2000 / 2000 / 2000. Bars (≥ 1500) in `repeat-report.test.ts`.
Lesson repeat (10 replays, fresh draw + box advance): B16 0.300 → 0.117 (the new
skill shares the run); B7, B8, B22, B43, B58, B79 all 0.000. Pinned counts
updated: B16 0.3 → 0.117; the table-lesson counts are unchanged (19 / 3).
