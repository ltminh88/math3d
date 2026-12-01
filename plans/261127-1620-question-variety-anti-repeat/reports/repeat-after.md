# Repeat after (anti-repeat Phase 9)

Measured 2026-11-29 on main `935c225` (+ Phase 9 garden work), seed `20261113`,
with fresh draw ON every path (lesson / daily / level rounds / garden).
Before = the frozen Phase 1 baseline
(`repeat-baseline.json`, plain draw, 2026-11-27); after =
`repeat-after.json` (same meter, fresh draw on). One build takes ~45 s on
the 1.5-CPU dev VM; the report test declares its own 300 s timeout and is
skipped unless `REPEAT_REPORT=1`.

Two things changed between before and after besides fresh draw: the pools
widened in Phases 5–8 (story nouns/contexts, length pools, mul/div pools),
and 9 new `add-sub-*` skills arrived (Phase 8). So the before/after diff
mixes pool widening with fresh draw; where it matters the report says which
is which. Table A (pool counting) is unaffected by fresh draw — it measures
pool size, not the draw.

## Verdict per target

| Target | Before | After | Verdict |
|---|---|---|---|
| T1 — no exact repeat inside one run (lesson 6, daily 10, level round) | 0 in-run repeats everywhere | 0 in-run repeats, all 81 lessons, daily, all levels + garden | PASS (held; the Phase 3 guard locks it) |
| T2 — every played skill x tier ≥ 60 distinct in 2000 draws, except allow-list | 40 cells below 60 | 33 cells below 60 | PASS with allow-list (below) |
| T3 — focus skills (add/sub, `meas-len-*`, ruler, mm, mul/div) ≥ 4 shapes where a story fits | add-sub wp 3–5 shapes | add-sub wp 7–9 shapes | PASS where a story fits (below) |
| T4 — 10 replays of one lesson: ≤ 2% of items seen in the previous 5 runs | worst B4 76.7% | worst B4 76.7% (unchanged); 21/81 lessons > 2% | FAIL as measured — see cause + follow-up |

## T1 — in-run repeats: 0 everywhere

Every lesson replay, the 30 daily days, and all 50 rounds per level
(including the new garden row) record 0 in-run repeats with fresh draw on.
The planner already picks distinct keys inside one run, so T1 was also 0
before; fresh draw's contribution is the guard: before the Phase 3 dedupe
fix in `drawFreshItem`, pool-exhaustion fallbacks returned an item already
shown this run (35 cases across B16/B17/B23/B32/B36/B47/B56). The guard test
(`repeat-report.test.ts`, "phase 03") locks T1 at 0 for every lesson.

## Daily + levels + garden

| Run | Before (seen in previous 5) | After |
|---|---|---|
| daily (30 days, 300 items) | 5 (1.7%) | 0 (0.0%) |
| field (50 rounds) | 0 | 0 |
| forest (50 rounds) | 0 | 0 |
| city (50 rounds) | 1 (2.0%) | 0 |
| tower (50 rounds) | 0 | 0 |
| garden (50 runs, 1 add/sub round each — new in Phase 9) | — | 0 |

Daily replays on the same day are a new set (the Phase 3
`simulateDailyReplay` guard: `seenInPreviousRuns` 0).

## T4 — lesson replays: FAIL as measured, and why

51 of 81 lessons changed; the worst 5 are identical before and after:

| Lesson | Before seen % | After seen % |
|---|---|---|
| B4 Bảng nhân 2, 5 và bảng chia 2, 5 | 76.7% (46/60) | 76.7% (46/60) |
| B5 Bảng nhân 3, bảng chia 3 | 71.7% (43/60) | 71.7% (43/60) |
| B9 Bảng nhân 6, bảng chia 6 | 71.7% | 71.7% |
| B10 Bảng nhân 7, bảng chia 7 | 71.7% | 71.7% |
| B11 Bảng nhân 8, bảng chia 8 | 71.7% | 71.7% |

21 of 81 lessons are still above 2%: the table lessons above plus B12,
B6, B41, B8, B15, B14, B16, B17, B32, B44, B47, B56, B68, B69, B78.
Verified cause (probe, 2026-11-29): B4 has 36 plannable keys, but only 7
table facts ever appear across 10 replays (`div:18/2`, `mul:3x5`,
`div:8/2`, `mul:2x6`, `div:25/5`, `mul:5x8`, `div:50/5`).

1. The lesson planner (`planLessonRun`) sorts keys by Leitner box ascending
   and takes the first 6. The sim's synthetic stats spread boxes 1–5 across
   keys and the sim models no correctness, so boxes never move — every
   replay re-picks the same lowest-box facts. In real play a correct answer
   raises the fact's box and the next replay moves on, so the meter
   overstates the repetition a real child meets.
2. Table facts have no generator: `signatureOfKey` returns the fact key
   itself, so fresh draw — which varies generated items — cannot vary them.
   The top-20 repeaters confirm it: before `div:49/7` x17, `mul:6x6` x17;
   after `div:49/7` x17, `mul:6x6` x16. Same facts.

Follow-up (filed on #11, not more scope here): re-measure T4 with box
progression modeled in the lesson sim (one box-up per correct answer),
then decide whether the planner itself needs a rotation rule for equal-box
keys. No content phase is opened for this.

## T4 re-measure with box advancement (R172, 2026-11-30)

Done on main `dc1f667` (+ this branch's sim change), same meter, 10
replays, fresh draw ON, every played key answered correctly so its box
moves up one (cap 5, mirroring `applyAttempt` for a clean first-try
correct). Numbers in `repeat-after-box-advance.json`.

| Lesson | Without box advance | With box advance |
|---|---|---|
| B4 Bảng nhân 2, 5 và bảng chia 2, 5 | 76.7% (46/60) | 55.0% (33/60) |
| B5 Bảng nhân 3, bảng chia 3 | 71.7% | 65.0% |
| B6 Bảng nhân 4, bảng chia 4 | 70.0% | 61.7% |
| B9 / B10 / B11 / B12 (bảng 6 / 7 / 8 / 9) | 71.7% | 61.7–65.0% |
| B15 Luyện tập chung | 51.7% | 26.7% |
| B41 Ôn tập nhân, chia phạm vi 100, 1 000 | 61.7% | 16.7% |
| B8 Luyện tập chung | 31.7% | 6.7% |
| B68 Tiền Việt Nam | 20.0% | 5.0% |
| B14 Một phần mấy, B17 Hình tròn, B32 Mi-li-lít, B44 Ôn tập chung, B47 Số La Mã, B56 Nhân 4 chữ số, B69 Luyện tập chung, B78 Ôn tập | 3.3–30.0% | 0.0% |
| B16 Điểm ở giữa, trung điểm | 28.3% | 30.0% (tệ hơn) |
| B52 Diện tích hình chữ nhật, hình vuông | 3.3% | 20.0% (tệ hơn) |

Lessons above 2%: **21 → 13**. The 13 still above: B4, B5, B6, B8, B9,
B10, B11, B12, B15, B16, B41, B52, B68.

Why box advancement alone does not fix the table lessons: B4 has 35
table facts + 1 skill, and a run takes the 6 weakest-box keys
(`planLessonRun` sorts by box ascending, first 6). After a correct
answer the 6 just played move up one box — but they are still the
weakest group, so the next run takes 5 of them back plus the one box-1
key left. B4's top repeaters with box advance prove it: `div:18/2`,
`div:8/2`, `mul:3x5` still x4 each in 10 runs. The sim is the optimistic
case (every answer correct); a real child who misses some rotates even
slower, because a wrong answer drops the fact back to the weakest box.

Proposal (for reviewer approval; planner NOT changed yet): add a
least-recently-seen tie-break inside each box level in `planLessonRun`
(sort by box, then `lastSeenAt` ascending) — the same rule mix runs
already use in `spreadMixWeakestFirst`. The run would then take the 6
freshest facts instead of the 6 just played; B4's 35 facts cycle in
~6 runs, just outside the K=5 window, so its seen % should fall toward
single digits. Verifying it needs the sim to stamp `lastSeenAt` per run
(`advanceAttemptsCorrect` currently moves boxes only). B16/B52 — where
box advance made things worse — must be re-measured with the tie-break
too: their pools are small, so the tie-break may concentrate picks
further instead of spreading them.

## T4 re-measure with the tie-break (R174, 2026-11-30)

Done on the R172 branch (+ this branch's planner change), same meter, 10
replays, fresh draw ON + box advance + `lastSeenAt` stamped per run.
Numbers in `repeat-after-tiebreak.json`. Lessons above 2%: **13 → 11**.

| Lesson | Box advance only | + tie-break |
|---|---|---|
| B4 Bảng nhân 2, 5 và bảng chia 2, 5 | 55.0% | 48.3% |
| B5 Bảng nhân 3, bảng chia 3 | 65.0% | 61.7% |
| B6 / B9 / B10 / B11 / B12 (bảng 4 / 6 / 7 / 8 / 9) | 61.7–65.0% | 61.7% |
| B8 Luyện tập chung | 6.7% | 0.0% |
| B15 Luyện tập chung | 26.7% | 16.7% |
| B41 Ôn tập nhân, chia phạm vi 100, 1 000 | 16.7% | 0.0% |
| B16 Điểm ở giữa, trung điểm | 30.0% | 30.0% (không tệ đi) |
| B52 Diện tích hình chữ nhật, hình vuông | 20.0% | 20.0% (không tệ đi) |
| B68 Tiền Việt Nam | 5.0% | 5.0% |

The tie-break is a real but bounded improvement: it clears B8 and B41
and trims the table lessons by a few points, but B5/B6/B9–B12 sit at
61.7% (37/60). The binding constraint is structural: each box level
holds only ~7 of B4's 35 facts, so the weakest tier is always small, and
the run still takes the 6 weakest — the tie-break only orders inside
that tier. With box priority kept (R174), the remaining lever for the
table lessons is content (more facts per lesson) or a lesson-specific
T4 target for fact-heavy lessons — not a stronger draw rule. B16/B52
did not move at all under the tie-break: their pools are small enough
that the same few keys stay weakest whatever the order inside a box.

Two lessons moved the other way: B16 15→17 and B17 15→18 seen in previous
5. Both drill small-pool geometry skills (`geo-midpoint`,
`geo-midpoint-length`, `geo-radius-diameter`); when the pool is exhausted
the fresh-draw fallback returns the least-recently-seen item, which can be
a previous run's item. Same follow-up covers it: the pools are the binding
constraint, not the draw.

## T4 re-measure with table-question forms (R188, 2026-11-30)

Done on the R188 branch, same meter, 10 replays, fresh draw ON + box advance +
`lastSeenAt` stamped per run — plus the form-aware signature: a table fact now
shows as `key|form` (direct, find-factor-a/b, div-link, groups, count-on for
mul; div has no count-on), and the shown form's fingerprint goes into the
fact's `seen` like Phase 2. Numbers in `repeat-after-table-forms.json`.
Lessons above 2%: **11 → 3**.

| Lesson | + tie-break | + table forms |
|---|---|---|
| B4 Bảng nhân 2, 5 và bảng chia 2, 5 | 48.3% | 0.0% |
| B5 Bảng nhân 3, bảng chia 3 | 61.7% | 0.0% |
| B6 / B9 / B10 / B11 / B12 (bảng 4 / 6 / 7 / 8 / 9) | 61.7% | 0.0% |
| B8 / B15 / B41 (luyện tập, ôn tập) | 0.0% / 16.7% / 0.0% | 0.0% |
| B16 Điểm ở giữa, trung điểm | 30.0% | 30.0% (không đổi — bài hình, không có fact bảng) |
| B52 Diện tích hình chữ nhật, hình vuông | 20.0% | 20.0% (không đổi — bài hình) |
| B68 Tiền Việt Nam | 5.0% | 5.0% (không đổi — lặp từ skill, không phải fact bảng) |

R188 meets its target: every table lesson is at 0.0% — far under the 10%
asked for. The mechanism is the one the tie-break report predicted: the
binding constraint was content, and a fact now carries 4–6 visible forms
instead of one, so a replayed fact almost always shows as a new question.
Forms alone (no box advance) cut the table lessons by about a third
(B4 76.7% → 63.3%, B5 71.7% → 41.7%); with box advance the planner rotates
keys AND the form rotates within a key, and the two together clear the
table lessons completely. The three lessons still above 2% have no table
facts at all — B16/B52 are small-pool geometry skills and B68 repeats on
skill items — so no form change can move them; their pools are the binding
constraint, same as before.

## T2 — pool size: 40 → 33 cells below 60

Below-60 cells fell from 40 to 33 through the pool widening in Phases 5–8.
The remaining 33 are curriculum-bound finite sets — the plan's allow-list
with reasons, not padding:

- Finite fact sets: `fraction-read` (3/8/56), `fraction-shaded` (6/13/30),
  `number-to-roman` / `roman-to-number` (10/10/20), `roman-clock-hour`
  (14/14/11), `clock-read-hour-half` (24), `clock-read-5min` (48/144/144),
  `clock-sang-chieu-24h` T1 33, `months-days-count` (44/47/45),
  `chance-dice` T1 48, `meas-temperature` T1 48, `time-set-clock` T1 48.
- Fixed denominations / units: `money-recognize` (4/3/3),
  `money-exchange` (4/4/7), `money-total-notes` T1 9, `meas-ml`
  (13/16/93), `meas-ml-calc` (45/40/36), `meas-area-square` (27/27/14),
  `meas-area-rect` T1 36, `meas-perimeter-square` (19).
- Bounded mental ranges: `mul/div-tens-mental` T1 30/42, T2 42,
  `mul/div-hundreds-mental` T1 27/42, `mul/div-thousands-mental` T1 5/8
  (T3 reaches 140–772 as the range widens by tier).
- Small geometry pools: `geo-midpoint` (12/12/57), `geo-midpoint-length`
  (66/36/9), `geo-radius-diameter` (12/24/32), `geo-solid-parts` T1 27,
  `fraction-of-set-circle` T1 27, `num-neighbors-1000` T2 27,
  `div-reduce-times` T1 48.

(Numbers are distinct items in 2000 draws, tiers 1/2/3.)

## T3 — shapes: pass where a story fits

Focus skills, shapes (distinct story frames in 1000 tier-1 draws):

- Word problems carry the shapes now: `add-sub-1000-wp` 3→7,
  `add-sub-10000-wp` 5→9, `add-sub-100000-wp` 5→9 (Phase 5 story
  nouns/contexts). `div-2d-1d` 1→3, `mul-2d-1d` 1→3, `mul/div-tens-mental`
  and `mul/div-hundreds-mental` 1→3.
- Bare-prompt skills have 1 shape by nature — there is no story to vary:
  `meas-len-convert`, `meas-len-compare`, `meas-len-choose-unit`,
  `meas-len-order`, `meas-ruler-read`, `meas-mm-convert` (2),
  `mul/div-*-wp` computation-only variants, `mul/div-thousands-mental`
  (1). These are not gaps; the target says "where a story fits".
- New Phase 8 formats: `add-sub-bug-choice` / `add-sub-true-false` /
  `add-sub-bar-model-wp` / `add-sub-column` / `add-sub-compare-estimate`
  2–3 shapes, `add-sub-number-line` 1 (a number line is one frame),
  `add-sub-match` 1 (matching is one frame).

## What shipped in the wave (Phases 1–9)

- Phase 1: the meter + this baseline.
- Phase 2: item fingerprint + recent-item store (`seen`, device-only).
- Phase 3: fresh draw in lesson + daily runs; `seen` recorded from the
  round outcome's `item`.
- Phase 4: fresh draw in level rounds (field/forest/city/tower).
- Phase 5: story nouns/contexts (add-sub wp shapes 3–5 → 7–9).
- Phase 6: length pools wider (choose-unit T1 14→230).
- Phase 7: mul/div mental pools wider (mul-tens-mental T1 6→30).
- Phase 8: add-sub frames (9 new `add-sub-*` skills).
- Phase 9 (this PR): garden add/sub round draws fresh + garden rounds
  record `seen`; after-report, docs, changelog.

## Box threshold per step (R213, 2026-12-01)

R209 found the box never advances for multi-step skills: one outcome per
item carries the whole item's ms, and `applyAttempt` required ms < 8 s for
the box to move. A 5-step column item takes a 7-year-old 10–20 s, so the
box stayed at 1 forever. R213 approved proposal A: the 8 s box threshold
and the 3 s fluent threshold are now **per step** — advance when first-try
correct, no hint, and ms < 8 000 × steps (fluent: ms < 3 000 × steps).
Table facts and 1-step items keep 8 s / 3 s; the recorder passes
`playableSteps(item).length` and defaults to 1 step when the outcome
carries no item. Old data needs no fix: boxes rise on later correct
answers.

Measured 2026-12-01 (100 seeded draws per skill × tier, seed 20261201;
numbers in `repeat-after-box-threshold.json`): 22 (skill, tier) rows have
median ≥ 3 steps. Share of draws whose box advances for a clean first-try
correct at 3 s/step, old flat 8 s vs new 8 s × steps:

| skill | tier | steps | old | new |
| --- | --- | --- | --- | --- |
| add-sub-column | 1–3 | 5 | 0.00 | 1.00 |
| add-sub-bar-model-wp | 1–3 | 3 | 0.00 | 1.00 |
| meas-area-count / rect / square | 3 | 3 | 0.00 | 1.00 |
| div-2d-1d-wp | 3 | 3 | 0.00 | 1.00 |
| num-order-1000 / 10000 / 100000 | 2 | 4 | 0.00 | 1.00 |
| num-order-1000 / 10000 / 100000 | 1 | 3 | 0.44–0.49 | 1.00 |
| num-order-10000 / 100000 | 3 | 4 | 0.46 | 1.00 |
| add-4digit / sub-4digit / add-5digit / sub-5digit | 2–3 | 7–9 | 0.42–0.50 | 1.00 |

The mixed rows (num-order T1/T3, add/sub-4digit/5digit) draw short calc
forms about half the time — those already advanced under the old rule; the
column forms never did. Under the new rule every draw advances at 2, 3 and
4 s/step, because per-step time is what is judged. (M179 counted 20 rows /
11 skills; this sweep counts 22 rows / 13 skills — the column-form rows
flip between tiers by seed, and meas-area-count/rect/square are three
skills, not one.)

## Docs + parity

- `docs/code-standards.md` gains the "item variety" rule (new generators
  need ≥ 2 forms + a meter row; `seen` is device-only like `bugs`; fresh
  draw accepts the first candidate when `seen` is empty).
- No UI changed in this wave's last step, so no parity recapture is due
  for Phase 9; the parity baselines already cover the content phases.
