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

- `unit-expr` (`meas-len-add-sub`, T2+): `a mm + b mm − c mm` (a thread, not
  a rope — R295 B3; multiples of 10, `a + b ≤ 200`, `c ≠ b` — R297) and two
  ropes of `a` cm each plus a piece of `b` cm (R295 B2: a ≥ 10 cm; R297:
  b ≥ 10 cm, total ≤ 100 — folding a rope halves it, so the story joins
  two ropes instead of "doubling" one). Two number steps each, no choice
  options — so the Phase 5B forced-bug path falls back to the last draw,
  as documented in the generator.
- `choose-drawing` (`meas-ruler-read`, T2+): one ruler, pick its length from
  the options. T2 reads from 0 (n is 21–89 mm, never a multiple of 10; the
  slips are one centimetre off either way). T3 starts the object at a later
  mark, so the object's end is the trap (`read-end-not-length`). R295 (S3):
  the spec reads "pick 1 of 3 drawings with a ruler", but this item renders
  one ruler and three number options instead — the item model carries ONE
  scene per item, so three ruler drawings would need a new scene kind and a
  new step kind; the skill being tested is identical (read the length off
  the ruler, including the non-zero-start trap), and the three number options
  are the three lengths to choose between.
- `mixed-units` (`meas-perimeter-rect`, T2+): the long side in dm, the short
  side in cm — the child converts the long side first, then the perimeter.
  The dm side is always the longer one (10a > b) and the perimeter stays
  ≤ 98 cm (D1). The scene hides both side labels, so the numbers must come
  from the story. R297: the ratio stays ≤ 8:1 (b ≥ ceil(10a/8)) — 4 dm × 1 cm
  was a 40:1 strip, not a rectangle. R295 (S3): no m → cm variant — a 1 m side makes the
  perimeter ≥ 202 cm, past the ≤ 100 cap the author rule holds for this skill
  (docs/code-standards.md); the dm variant teaches the same
  convert-then-perimeter pattern, and m → cm conversion is already
  practised in `meas-len-convert`.
- `from-perimeter` (`meas-area-square`, T3): the perimeter is given, the
  side then the area. The scene hides both side labels, so the side must
  come from dividing the perimeter.

**Area split.** `area-generators.ts` (250 lines) is split seed-equal into
`area-count-generators.ts` + `area-square-generators.ts` (60/60 identical
items in the probe; the probe file was deleted after the check).

| Lesson | SGK exercise types (count, generic names) | Game forms before | Game forms after |
|---|---|---|---|
| B7 (review: geometry + measurement) | ≈4: identify/count shapes, identify solids, read a ruler | 12 skills incl. 8 length | 6 skills (3 geometry + ruler-read + polyline + collinear from Math P10); the 8 length skills live at B30 |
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
  (1846/1689) and are pinned as floors (1600/1400). R295 (B1) re-pinned the
  ruler bars below the new, deliberately smaller pools (t1 29, t2 309,
  t3 801): only realistic (object, length) pairs remain, so the pool is
  smaller by design, not by regression.
- Fingerprint tests (M5): each new form draws and fingerprints distinctly
  from the legacy forms of its skill (measurement + length sweeps).

## What the full vitest run caught (all fixed in this PR)

Adding one form draw per generator call shifts the draws after it, and the
relink changes B7's skill list. The full run found three failures — none of
them seed drift in the pinned-seed sense:

- `lesson-planner.test.ts` pinned B7 at twelve skills — updated to six (four
  after the relink, plus polyline + collinear from Math P10, merged while
  this PR was open).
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
- The mixed-units rectangle is now at most 8:1 long/short (R297: 4 dm × 1 cm
  was a 40:1 strip). `b ≥ ceil(10a/8)` in the generator; the oracle pins the
  ratio.

## Review round R295 (all fixed in this PR)

- **B1 (blocker):** the ruler showed impossible objects ("21 mm pencil",
  "87 mm coin"). Fixed: a new `rulerObjects` helper in
  `length-everyday-objects.ts` — only cm objects whose true range overlaps
  the drawn range — used by all three legacy tiers and both choose-drawing
  tiers. The sweep oracle now asserts every (object, length) pair lies
  inside the object's true range; the test fails on the pre-fix code
  (verified by stashing the implementation).
- **B2 (blocker):** "Gấp đôi sợi dây" — folding a rope halves it. The story
  now joins two ropes, each at least 10 cm (the oracle pins `a ≥ 10`).
- **B3 (blocker):** a rope measured in mm is unnatural. The mm variant is
  now a thread ("Một sợi chỉ dài {a} mm…").
- **S1/S2/S5 (hints):** `askDmToCm` gets the fact `h2DmToCm` ("1 dm = 10 cm")
  and the partial `h3DmToCm`; `askSideFromPerim` uses `h3SquareBack`
  ("{p} : 4"); T3 choose-drawing uses `h3RulerStart` like `askLenMm`;
  `h3SquareFromPerim` now reads "Cạnh hình vuông là {p} : 4. Rồi tính
  cạnh × cạnh nhé." (grade 3 writes ":" for division).
- **S4 (unit words):** the two unit-expr questions spell the unit out
  ("mi-li-mét", via a new `{uw}` param); the mixed-units story and the
  `h3RectMixed` hint now say "sang xăng-ti-mét" instead of "sang cm".
- **S3 (spec deviations):** choose-drawing stays one ruler + three number
  options (see the note above — the item model carries one scene per item);
  no m → cm variant for mixed-units (see the note above — the ≤ 100 cap).
- **N1 (nit):** the length-ladder spec comments said "seven" length skills
  moved to B30 — it is eight.
- **CI red on the old head:** the walkthrough e2e failed B30 ("Expected 3,
  Received 2") — the relink means B30's 9 skills arrive fresh (B7 no longer
  pre-seeds them), so one 6-item run cannot attempt all 10 and the stars
  stay 0. B30's sample kind changed from `finish` to `stays0` (verified:
  after `seedBefore(30)` the lesson starts at 0 stars and "Học tiếp" points
  at B30).

## Review round R297 (all fixed in this PR)

- **1 (blocker):** the joined piece in the cm unit-expr could be 1–9 cm.
  Now `b ≥ 10` and `a` is tightened so `2a + b ≤ 100`; the story names the
  piece ("nối thêm một đoạn dây {b} cm"). Oracle pins `b ≥ 10` (red on old
  code — the old draw allowed 1–9).
- **2 (blocker):** the mm thread ran to hundreds of mm (250 + 650 − 650).
  Now multiples of 10 with `a + b ≤ 200`, `c ≠ b` (cutting off exactly the
  piece just joined is meaningless), and the first question names the thread
  ("Sợi chỉ dài tất cả bao nhiêu mi-li-mét?", new key
  `askLenExprThreadTotal`; the old generic `askLenExprTotal` is removed).
  Oracle pins the total, the step, `c ≠ b` and the question key (red on old
  code — old key `askLenExprTotal`, old totals up to 900).
- **3 (blocker):** mixed-units rectangles could be 40:1 strips (4 dm × 1 cm).
  Now the long/short ratio stays ≤ 8 (`b ≥ ceil(10a/8)`). Oracle pins the
  ratio (red on old code — a 10:1 case failed first).
- **Nit:** `h3SquareFromPerim` in English now uses "÷" like the other hints
  (Vietnamese keeps ":" as grade 3 writes it).
- **Follow-up (NOT in this PR, separate small PR after #149, before P6):**
  `meas-mm-convert` T2/T3 compare/diff pairs any object with any value
  ("con tem dài 9 cm") — needs the real-range filter; `lenAddStory` /
  `lenSubMixedStory` sentences are unrealistic ("hàng rào dài 9 dm. Nối
  thêm 1 cm.") and start lowercase. Both pre-date Phase 5.
