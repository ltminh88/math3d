# Coverage P11 — Cylinder/sphere, vertex/side names, circle in a square, cm² (Math plan Phase 11)

Phase: 11 of "Toán 3 đủ dạng bài" (`plans/261130-1530-math3-full-exercise-types/`).
Branch: `reviewer/math3-p11-solids`, from `main` (Phase 10 merged). Audit:
`research/audit-math-sgk-coverage.md` §1 B7, B19, B22, B43, B51; §3 items 3, 14; §4 "other
gaps". Counts and generic type names only, no book sentences, numbers or pictures.

## What this phase adds

No new skill id (M5): every topic already had one. New forms inside four skills, drawn by
the lesson / daily dialog only. The valley board and the workshop keep drawing exactly the
pre-Phase-11 items (`valleyItemForSkill`, `workshopItemForSkill`; seed-equal test), because
the 3D boards have no cylinder/sphere block, no letters on a figure and no cm² card.

- `geo-solid-identify`
  - `round-solids` (T1+): four solids A–D, one cube, box, cylinder and sphere; which is
    the cylinder / sphere / cube / box. T3: one or two of the asked round solid, pick all.
- `geo-shape-classify`
  - `name-vertices` (T1+): a figure with lettered vertices plus three marked points — one
    on a side, one inside, one outside. Which point is a vertex? (4 letters, all drawn;
    the test checks the four roles are vertex / side / inside / outside.)
  - `name-sides` (T2+): figure ABC / ABCD with a point on two sides and a drawn segment (a
    vertex to a point on the opposite side, or a diagonal). Which drawn segment is a side?
    Wrong options are the extra segment and parts of sides — all visible on the picture.
  - `rect-opposite` (T3): card ABCD with AB, BC given; find CD or DA (opposite sides are
    equal), then an ant's walk once round the edge (AB + BC + CD + DA). The picture is the
    rectangle to scale, so AB looks as long as the text says. AB and BC differ by at least
    3 cm, so the card never looks like a square.
- `geo-radius-diameter`
  - `circle-in-square` (T2+): a circle that touches all four sides of square ABCD. T2: side
    → diameter, or radius → side; T3: side → diameter (number pad) → radius.
- `meas-area-count`
  - `read-write-cm2` (T1+): write "mười lăm xăng-ti-mét vuông" as 15 cm², or read 15 cm²
    aloud. The shape drawn has exactly that many 1 cm² cells.
  - `cm2-calc` (T2+): a cm² + b cm² when shapes A and B are put together; n × a cm² for n
    equal cards. Both shapes are drawn with their true cell counts.

Distractor rules from the P6/P8/P9 reviews, applied from the start:

- 4 distinct options in every new choice step (sweep: 3 tiers × 2000 seeds).
- No elimination shortcut: the cm² forms offer {right number, mistaken number} × {cm²,
  cm}; the numeric geometry forms put the wrong values above or below the answer at
  random (test: no place among the options holds the answer more than 60 % of the time);
  vertex/side options are letters and segments that are all on the drawing.
- Tags match the mistake (`wrong-unit`, `swapped-digits`, `add-instead-of-times`,
  `wrong-step` for a − b, `half-perimeter`, `one-side-missed`, `radius-diameter-swap`,
  `whole-not-half`); everything else is untagged (`near-miss`, generic sentence).
- The area explainer no longer says "count the squares again" on the cm² forms (the count
  is given): a wrong unit gets the cm² sentence, any other pick the generic one.
- All numbers ≤ 100; rectangle sides 3–16 cm (long side ≤ 3 × short); square side ≤ 40 cm.

| Lesson | SGK exercise types touched (generic) | Game forms before | Game forms after |
|---|---|---|---|
| B7 (review geometry + measurement, T1) | name solids incl. cylinder and sphere | cube / box only | + round-solids (all tiers), + vertex/side names via geo-shape-classify |
| B19 (triangle, quadrilateral, rectangle, square) | name vertices and sides; opposite sides of a rectangle → a distance | shape classify, count shapes | + name-vertices (T1), name-sides (T2), rect-opposite (T3) |
| B21 (cube, box) | — (solids lesson) | cube / box | + round-solids next to cube and box (cylinder/sphere known from grade 2) |
| B22 (mixed practice, T1) | radius ↔ side of a square | radius ↔ diameter only | + circle-in-square (via mix of B17), + B19 / B21 forms via mix |
| B43 (review geometry + measurement, T1) | count solids incl. cylinder | cube / box (via B21) | + round-solids via mix of B21 |
| B51 (area, cm²) | read/write cm², calculate with cm² | count cells, compare, unit choice | + read-write-cm2 (T1), cm2-calc (T2) |
| B79 (review geometry + measurement, T2) | (reviews B51, B19, B21) | via mix | + all of the above via mix |

## What stays open in these lessons

- Drawing figures, painting the faces of a solid ("khối sơn mặt", B22) and counting cubes in
  a stacked picture: drawing is out (M3); a stacked-cube picture needs a new 3D-ish scene,
  left for the Phase 12 audit to judge.
- B22 "midpoint on a square" and "diameter ↔ length of a rectangle": not added (the circle
  in a square covers the radius ↔ side link the audit asked for).
- B51 word problems with cm² beyond add / multiply (e.g. "how much more"): the legacy T3
  `areaDiff` item already asks a − b with cm².
- The valley and the workshop do not show the new forms (no 3D view for them).
- The cave draws `geo-radius-diameter` through the dialog generator, so its T2/T3 chambers now
  also get circle-in-square — as text only (the cave has no picture for it). The text fully
  defines the problem ("chạm vào cả bốn cạnh… cạnh dài 30 cm"), like the legacy text-only cave
  radius items.

## Pins and meters

- Seed-equal (`src/geometry/geometry-measurement-seed-equal.test.ts`, FNV-1a over 300
  items per skill, pins measured on main before Phase 11): all 28 geometry / measurement
  skills stay pinned for the board draw; the midpoint/circle split is byte-equal. Re-pinned
  on purpose (dialog draw, one pickForm draw): `geo-radius-diameter`, `geo-shape-classify`,
  `geo-solid-identify`, `meas-area-count`. The arithmetic and numbers pins are untouched.
- Repeat meter (2000 draws, legacy board draw → dialog with the forms):
  geo-solid-identify 452 / 2000 / 2000 → 1367 / 2000 / 1999; geo-shape-classify
  2000 / 2000 / 2000 → 1999 / 2000 / 1810; geo-radius-diameter 12 / 24 / 32 → 12 / 62 / 50
  (T1 unchanged by design: no form below T2); meas-area-count 1972 / 2000 / 2000 →
  1984 / 2000 / 2000. Bars in `repeat-report.test.ts` ("Math P11"). Lesson repeat
  pins (B16, B52, B68, the table lessons) are unchanged.

## Review round (review-p11-solids.md, findings 2–5 and 8–9)

- cm² forms: the mistaken number now sits below or above the right one at random. read/write:
  swapped digits (above) or one less (below). a + b: a − b (below) or a + b + 1 (above).
  n × a: n + a (below) or n × a + a, one card too many (above). Still {right, mistaken} ×
  {cm², cm}. Test: in each form the right number is the larger one in 35–65 % of 3000 seeds.
- rect-opposite: |AB − BC| ≥ 3 cm (tested). When both sides are odd, the half perimeter
  (a + b, even) is always offered, so the even total is never the only even option (tested).
- circle-in-square T3: the radius step may also offer s + 2, so the typed diameter is no
  longer always the largest option (tested: 15–85 % of items).
- Wording: "{n} cm² đọc như thế nào?", "Cả {n} tấm bìa có diện tích bao nhiêu?", "Chú kiến
  đã bò được bao nhiêu xăng-ti-mét?".
- Cave note added above. The hint fallback (finding 1) gets its own PR.
- Pins: `geo-radius-diameter` a1a7ebf2, `geo-shape-classify` 1483091c, `meas-area-count`
  af37b0d8 re-pinned on purpose (dialog draw only); `geo-solid-identify` unchanged; valley,
  workshop and every other skill unchanged.

Fresh samples (generated, vi; **bold** = right, [tag] = misconception):

1. cm2Write T2 — mười bảy xăng-ti-mét vuông → 17 cm [wrong-unit] | 16 cm² | 16 cm | **17 cm²**
2. cm2Write T2 — mười bốn xăng-ti-mét vuông → 14 cm | 41 cm² [swapped-digits] | 41 cm | **14 cm²**
3. cm2Read T2 — "15 cm² đọc như thế nào?" → Mười lăm xăng-ti-mét | **Mười lăm xăng-ti-mét
   vuông** | Năm mươi mốt xăng-ti-mét | Năm mươi mốt xăng-ti-mét vuông [swapped-digits]
4. cm2Read T2 — "17 cm² đọc như thế nào?" → Mười sáu xăng-ti-mét vuông | Mười sáu xăng-ti-mét |
   **Mười bảy xăng-ti-mét vuông** | Mười bảy xăng-ti-mét [wrong-unit]
5. cm2Sum T2 — 8 cm² + 5 cm² → 14 cm | 14 cm² | 13 cm [wrong-unit] | **13 cm²**
6. cm2Sum T2 — 15 cm² + 6 cm² → 9 cm | 21 cm | 9 cm² [wrong-step] | **21 cm²**
7. cm2Times T2 — "Cả 5 tấm bìa…", 9 cm² each → 54 cm | 45 cm | 54 cm² | **45 cm²**
8. cm2Times T2 — "Cả 3 tấm bìa…", 9 cm² each → 12 cm² [add-instead-of-times] | 27 cm | 12 cm |
   **27 cm²**
9. rectOpposite T3 — AB 5, BC 14 → DA; walk: 33 [one-side-missed] | 56 | 24 [one-side-missed] |
   **38**
10. rectOpposite T3 — AB 9, BC 12 → DA; walk: 30 | 33 | **42** | 21 [half-perimeter]
11. circleInSquareS T3 — side 36 → 36; radius: 38 | **18** | 19 | 36 [whole-not-half]
12. circleInSquareS T3 — side 20 → 20; radius: **10** | 22 | 20 [whole-not-half] | 12
