# Coverage P05 — Length relink, length expressions, perimeter/area forms (Math plan Phase 5)

Phase: 5 of "Toán 3 đủ dạng bài" (`plans/261130-1530-math3-full-exercise-types/`).
Branch: `muse-min/math3-p05-length-relink` (stacked on Phase 4, rebased on main
after #146 merged). Audit: `research/audit-math-sgk-coverage.md`
§1 B7, B30, B35, B53, B79, B81; §4 note on B7. Counts and generic type
names only, no book sentences.

## What this phase does

**M4 relink.** The eight `meas-len-*` skills drop B7 and keep B30
(`length-skill-entries.ts`: `[t1(7), t1(30)]` → `[t1(30)]` for all eight).
B7 has no length-conversion exercises in the book; B30 (mm) and B79
(review: m–dm–cm–mm) do, and B35/B79 already reach the skills through
`mixOf(30)`, so dropping `t1(7)` loses no lesson the book teaches.
`meas-ruler-read` stays at B7. Stats/Leitner/seen are keyed by skill id, so
the relink moves no data; daily still draws the skills.

**B7 star effect.** B7 goes from 12 skills to 4 (three geometry +
ruler-read). A 6-item run now covers all four (longest unseen first), so the
first star lands after one run instead of two — stars can only stay or rise.
The two e2e fixtures that pinned B7's old shape are updated in this PR
(`lesson-practice.spec.ts` B7 test, `length-ladder.spec.ts` B7 test); the
walkthrough sample does not include B7.

**Four new forms** (one form draw per generator call, via the frozen
`pickForm`; legacy ×3, new ×1, so at T1 the core form still dominates and at
T2+ the new form is 1 in 4 draws):

- `unit-expr` (`meas-len-add-sub`, T2+): `a mm + b mm − c mm` (multiples of
  50, total ≤ 1 000) and `a cm × 2 + b cm` (total ≤ 100). Two number steps
  each, no choice options — so the Phase 5B forced-bug path falls back to
  the last draw, as documented in the generator.
- `choose-drawing` (`meas-ruler-read`, T2+): one ruler, pick its length from
  the options. T2 reads from 0 (n is 21–89 mm, never a multiple of 10; the
  slips are one centimetre off either way). T3 starts the object at a later
  mark, so the object's end is the trap (`read-end-not-length`).
- `mixed-units` (`meas-perimeter-rect`, T2+): the long side in dm, the short
  side in cm — the child converts the long side first, then the perimeter.
  The dm side is always the longer one (10a > b) and the perimeter stays
  ≤ 98 cm (D1). The scene hides both side labels, so the numbers must come
  from the story.
- `from-perimeter` (`meas-area-square`, T3): the perimeter is given, the
  side then the area. The scene hides both side labels, so the side must
  come from dividing the perimeter.

**Area split.** `area-generators.ts` (250 lines) is split seed-equal into
`area-count-generators.ts` + `area-square-generators.ts` (60/60 identical
items in the probe; the probe file was deleted after the check).

| Lesson | SGK exercise types (count, generic names) | Game forms before | Game forms after |
|---|---|---|---|
| B7 (review: geometry + measurement) | ≈4: identify/count shapes, identify solids, read a ruler | 12 skills incl. 8 length | 4 skills (3 geometry + ruler-read); the 8 length skills live at B30 |
| B30 (millimetre) | ≈6: read a ruler, convert cm↔mm, compare lengths, order lengths, choose a unit, add/subtract lengths | 8 `meas-len-*` legacy forms | + unit-expr (add-sub, T2+), choose-drawing (ruler-read, T2+) |
| B35 (review: measurement) | ≈4: as B30/B31/B32, mixed | legacy (via mixOf(30)) | + the B30 forms above (same gates per skill) |
| B53 (perimeter) | ≈4: perimeter of polygons, rectangle, square | `meas-perimeter-rect` legacy | + mixed-units (T2+) |
| B79 (review: m–dm–cm–mm) | ≈4: length conversions + mixed review | legacy (via mixOf(30)) | + the B30 forms above (same gates per skill) |
| B81 (area) | ≈4: area of rectangles/squares, area from a side, area from a perimeter | `meas-area-square` legacy | + from-perimeter (T3) |

## What stays open in these lessons (later phases)

- B30/B35/B79: length word problems with mixed units (Phase 9).
- B53/B81: perimeter/area word problems (Phase 9).

## How the forms are gated

- `pickForm` is untouched (frozen after Phase 1) — it picks uniformly among
  the eligible rows. `unit-expr`, `choose-drawing`, `mixed-units`: T2+;
  `from-perimeter`: T3, `meas-area-square` only.
- Meter rows (`tools/practice/repeat-report.test.ts`, Phase 5 test): the four
  pools widen — ruler-read t2 741 → 1007, t3 1419 → 1620; perim-rect t2/t3
  189 → 225; area-square t3 14 → 23 (2000 draws, `POOL_OPTS`). Bars sit
  between the before and after values; add-sub t2/t3 are already large
  (1846/1689) and are pinned as floors (1600/1400).
- Fingerprint tests (M5): each new form draws and fingerprints distinctly
  from the legacy forms of its skill (measurement + length sweeps).

## What the full vitest run caught (all fixed in this PR)

Adding one form draw per generator call shifts the draws after it, and the
relink changes B7's skill list. The full run found three failures — none of
them seed drift in the pinned-seed sense:

- `lesson-planner.test.ts` pinned B7 at twelve skills — updated to four
  (the relink, by design).
- `repeat-report.test.ts` pinned 19 lessons above 2% repeats with forms off
  — now 18: B44 drops to 0.000 because the four new length forms widen the
  pool it draws through B35's `mixOf(30)`; and B52's forms + box-advance
  rate drops 0.2 → 0.033 because the new from-perimeter form widens its
  area-square pool. The forms + box-advance count stays 3 (B16/B52/B68).
- `workshop-hints.test.ts` caught a real product bug: the rung-3 hint for the
  mixed-units perimeter step said "Tính (20 + 2) × 2 nhé." — naming the
  converted 20 cm, a number the child has not seen (the story shows 2 dm).
  Fixed with a new `h3RectMixed` hint that names the dm value and leaves the
  converted length as a word. The same sweep also surfaced the from-perimeter
  area hint naming the side before the child works it out — fixed with a new
  `h3SquareFromPerim` hint that re-derives the side from the perimeter
  (`{p} ÷ 4`).
