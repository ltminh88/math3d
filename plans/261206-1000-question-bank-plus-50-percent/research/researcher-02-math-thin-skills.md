# Math (grade 3) thin skills: research for the +50% plan

Read-only. Sources: brainstorm appendix A1 (parsed by script, 161 rows), plus code under `src/` and `tools/practice/`. No SGK, PDF, English folder or .env opened. Paths are relative to the repo root.

## 1. Which skills are thin

A1's "Khung lời" column is the number of story frames at tier 1. It is not the same as the brainstorm's "36 single-wording". Parsing A1 gives:
- 99 of 161 skills have frames == 1.
- 35 skills have at least one tier under 60 distinct questions. 33 of those cells were already accepted as a curriculum allow-list in `plans/261127-1620-question-variety-anti-repeat/reports/repeat-after.md:199-221`.
- I could NOT reconcile the 36 with the 99. 36 is probably "one ask-prompt key", not "one story frame". Q1 below.

Frames == 1, by family folder (id: tier1/2/3 distinct, `inf` = over 2000):
- `src/reasoning/` (9): div-rem-floor, pattern-add, pattern-sub, pattern-skip-count (224/296/149), expr-order, expr-brackets, choose-all-correct, tf-explain, expr-choose-sign.
- `src/geometry/` (9): geo-midpoint 12/12/57, geo-circle-parts, geo-radius-diameter 12/62/50, geo-right-angle, geo-count-right-angles, geo-shape-count, geo-solid-parts 27/1309/207, geo-midpoint-length 66/36/9, geo-collinear.
- `src/measurement/` (15): meas-ruler-read 29/317/935, perimeter-polygon, perimeter-rect, perimeter-square 19/19/19, area-rect 36/36/120, wp-fence, temperature-compare, area-equal, len-ladder, len-convert, len-convert-far, len-compare, len-order, len-choose-unit, len-mixed.
- `src/numbers/` (14): num-neighbors-1000 (T2 27), num-compare-1000/10000/100000, num-sequence-1000, num-expand-100000, round-tens/hundreds/thousands/ten-thousands/which-place, roman-to-number 10/10/20, number-to-roman, roman-sequence 64/64/128.
- `src/arithmetic/` (28): add-sub-mental-round (T1 90), add-sub-1000-chain, add-missing-digit, mul-tens/hundreds-mental, div-tens/hundreds-mental, mul-thousands-mental 5/11/158, div-thousands-mental 8/6/140, mul-2d-1d-wp, div-2d-1d-wp, div-2d-1d-remainder, mul-3d-1d, div-3d-1d, div-3d-1d-remainder, div-reduce-times (T1 49), mul-4d-1d, div-4d-1d, div-4d-1d-remainder, mul-5d-1d, div-5d-1d, div-5d-1d-remainder, mul-chain-operators, add-sub-number-line, add-sub-column, add-sub-match, mul-div-zero-one (T1 54), table-facts-compare.
- `src/fractions/` (5): fraction-read 3/8/56, fraction-shaded 6/13/30, fraction-pick-picture, fraction-of-set-circle (T1 27), fraction-of-set-number.
- `src/time/` (9): clock-read-hour-half 24/24/24, clock-read-5min, clock-read-minute, times-order-digital, roman-clock-hour 14/14/11, months-days-count 44/47/45, calendar-weekday, calendar-days-between, time-set-clock.
- `src/money/` (6): money-recognize 4/3/3, money-total-notes (T1 9), money-exchange 4/4/7, money-change-back, money-pick-notes, money-wp.
- `src/data/` (4): tally-count, table-fill-missing, chance-bag, chance-dice (T1 48).

Thin but with 2 to 6 frames: meas-ml (T1 34), meas-temperature (T1 35), meas-area-square 27/27/23, clock-sang-chieu-24h (T1 33), time-unit-convert 14/123/182.

Proposed allow-list. Keep the 33 cells from repeat-after.md as they are, because they are finite curriculum sets:
- Money notes: money-recognize, money-exchange, money-total-notes.
- Roman numerals: number-to-roman, roman-to-number, roman-sequence, roman-clock-hour.
- Fraction reading: fraction-read, fraction-shaded.
- o'clock and clock facts: clock-read-hour-half, clock-read-5min, clock-sang-chieu-24h, months-days-count, time-set-clock T1.
- Small geometry pools: geo-midpoint, geo-midpoint-length, geo-radius-diameter, meas-perimeter-square, meas-area-square, meas-area-rect T1, meas-ml, meas-ml-calc.
- Bounded mental ranges: the six mul/div tens, hundreds and thousands mental skills.
- Others: fraction-of-set-circle T1, geo-solid-parts T1, num-neighbors-1000 T2, div-reduce-times T1, chance-dice T1, meas-temperature T1.

An allow-listed skill is exempt only from the 60-distinct floor. The brainstorm also wants 2 wordings, so these can still get a second wording if cheap.

Widenable thin cells (not on the precedent allow-list): meas-ruler-read T1, mul-div-zero-one T1, time-unit-convert T1, table-facts-compare T1 (306). Their pool floors are low, so a new wording or a wider range helps.

## 2. How wordings are defined

Pattern (verified in `src/geometry/midpoint-generators.ts:25-70` and `geometry-strings.ts:10-30,85`):
- A generator builds `ref('key', {params})`. The prompt text lives in a per-family strings file, `defineStrings` with a `vi` object and an `en: Record<keyof typeof vi, string>` mirror (`geometry-strings.ts:9,85`). Adding a key to `vi` without `en` fails the type check, so both languages are required.
- Story frames for word problems: `src/reasoning/word-problem-contexts.ts` (212 lines). Each `WpContext` is `{key, nouns, lesson, who?}`, and the generator does `pick(rng, WP_X)` then `pick(rng, ctx.nouns)` (`word-problem-generators.ts:45-46`). Context strings are in `word-problem-context-strings.ts` (164 lines).
- Other homes: `src/arithmetic/add-sub-story-contexts.ts` (76 lines), `src/money/money-word-generators.ts:19` (uses `pickName` and `pickNoun`), `src/reasoning/times-reduce-one-step.ts`, `src/measurement/length-ladder-generators.ts`.
- Shared names and nouns: `src/reasoning/reasoning-distractors.ts:103-137`. `GENERIC_NOUNS` has 16 entries (`i:marble` ... `i:crayon`). `NAMES` has 10 pairs, which is 20 names. Helpers: `pickNoun`, `pickNames`, `pickName`.
- Multi-form skills use `pickForm` (`src/practice/item-form-picker.ts`): a table of `{form, minTier}` and exactly one rng draw per call.

Cheapest pattern for a second wording without touching number logic:
1. Keep the number code unchanged. Add the second wording as a new string key (vi and en) and a second `WpContext` row, or a second `FormOption` row with its own prompt keys.
2. Do not edit `GENERIC_NOUNS` or `NAMES`. Every skill that calls them would shift (see section 4). Add noun lists inside the new context rows instead, as `WP_TIMES_THEN_ADD` already does (`i:chair`, `i:cake`).
3. For new situations (same exercise, different story), add a context row with a frame sentence and nouns that fit it. Step prompts stay shared per skill (`word-problem-contexts.ts:5-6`).

Files near the 200-line rule (non-test, from `wc -l`):
- Already over 200: `measurement/length-add-sub-generators.ts` 345, `arithmetic/arithmetic-strings.ts` 284, `data/table-generators.ts` 239, `data/chance-generators.ts` 238, `measurement/length-and-unit-generators.ts` 234, `numbers/numbers-distractors.ts` 213, `reasoning/word-problem-contexts.ts` 212, `measurement/mass-volume-convert-generators.ts` 206, `arithmetic/mul-div-large-word-problems.ts` 202, `reasoning/word-problem-generators.ts` 201, `money/money-generators.ts` 201.
- Will need a split before gaining strings or rows: `reasoning/word-problem-contexts.ts`, `reasoning/reasoning-strings.ts` (191), `measurement/measurement-strings.ts` (189), `numbers/numbers-strings.ts` (176), `geometry/geometry-strings.ts` (175), `arithmetic/arithmetic-strings.ts` (284), `fractions/fraction-generators.ts` (190), `time/clock-read-generators.ts` (197).
- Suggested split: new wording keys go in a new `<family>-strings-extra.ts` that is spread into `vi` and `en`, the way `POINT_PATH_VI` and `SOLID_SHAPE_VI` are in `geometry-strings.ts:6-7,26-27`. That is an existing precedent.

## 3. drawFreshItem and the seen-memory

- `src/practice/fresh-item-draw.ts:22-43`: `drawFreshItem(id, rng, tier, seen, maxTries = 8)`. It calls `itemForSkill` up to 8 times and returns the first item whose fingerprint is not in `seen`. If all 8 hit, it returns the least-recently-seen candidate. It never throws. With empty `seen` it equals `itemForSkill`.
- `src/learning/recent-items.ts`: `RECENT_ITEMS_KEPT = 24` fingerprints per skill, stored on `FactStat.seen` (device only). `rememberSeen(stat, fp)` is newest-last, de-duplicated and capped at 24.
- `src/practice/item-fingerprint.ts`: FNV-1a 32-bit over `itemSignature`. The signature is the skill id, tier, story key and params, each step's prompt key and params and correct answer, and the geo scene. Wrong options are not included.
- A new wording changes fingerprints only for the items drawn through the new key. Old items keep their old fingerprints, so existing seen-lists stay valid and just age out. A new wording gives new fingerprints for the same numbers, which is the point.
- The 24-memory only helps when a pool has more than 24 items. A new wording adds to the pool, so it raises the floor for thin skills.

## 4. Tests and pins that move

- `src/practice/catalog-seed-pins.ts` (118 lines) and `catalog-seed-equal.test.ts`: one FNV digest per skill over tiers 1-3 and seeds 0-99, for every non-arithmetic, non-English skill. `arithmetic-seed-equal.test.ts` holds the arithmetic pins.
- Digests are per skill. Each uses a fresh `mulberry32(seed)`, so a change in one skill cannot shift another skill's pin. Only the skill that gains a wording needs a new pin, in the same commit (stated in the file headers).
- Shift rule (inferred from `item-form-picker.ts:15-18`, which says a draw "shifts the draws after it by one"; I did not read `seeded-rng.ts`): if a skill hard-codes one key and gains a `pick` or `pickForm`, it consumes one extra draw, so every later draw in that item shifts and the whole skill's pin changes. If a skill already picks from a list and the list grows, the pick range changes and the pin changes too. Either way, adding a wording shifts the seeded sequence of THAT skill's existing items (not just adds new ones). The only way to keep an old pin is a form that draws only when a new flag is set, which is a bigger refactor and not recommended.
- Blast radius: changing `GENERIC_NOUNS` or `NAMES` re-pins every skill that calls `pickNoun`, `pickName` or `pickNames`. Avoid it.
- `tools/practice/repeat-report.test.ts` (751 lines) is skipped unless `REPEAT_REPORT=1`, but it holds hard numbers that run in normal vitest:
  - `:265-422`: `countSkill(...).distinct` equals or is at least a number for about 20 cells. Example: `meas-temperature` tier 1 is `toBe(35)` at `:265`.
  - `:460-490`: `over2` has 21 lessons, `toHaveLength(16)` and `toHaveLength(3)`, plus `toBeCloseTo` for B4 (0.583), B5 (0.417), B16 (0.117), B52 (0.033) and B68 (0.05).
  - `tools/practice/pool-counter.test.ts:33-59`: temperature tier 1 `toBe(35)`, and floors (reasoning at least 24, geometry or measurement at least 12 distinct prompts).
- Widening a pool can only lower those percentages. The `toBeCloseTo` pins would then fail on the lower value, so they need new numbers. That is an edit to existing tests and needs owner approval. `toBe(35)` style pins break on any change to that skill. List per PR which pins it touches.
- How the "B16, B52, B68 over 2%" numbers are produced: `REPEAT_REPORT=1 npx vitest run tools/practice/repeat-report.test.ts` (about 45 s on the dev VM, 300 s timeout declared). It writes the markdown and json into the plan's reports folder, and two runs give identical output (seed `REPEAT_SEED`). The same file asserts the numbers above, so the pins run without the env var.
- Parity: `tests/parity/` (`npm run test:parity`, `npm run parity:baselines`) compares screenshots. I did not open the scenarios, so I cannot say whether any show a math question. Brainstorm item 7 says recapture after the batch. Treat that as one recapture at the end (PR 10 in the brainstorm).
- i18n: both `vi` and `en` are required for every key (type-enforced). `src/i18n/legacy-translator.golden.test.ts` is a golden for the legacy translator, not for these string files.

## 5. Realism guardrails

- No automated validator for realistic values or natural Vietnamese was found. `docs/code-standards.md` has no match for "realistic" or "hợp lý".
- What exists is reviewer practice:
  - Memory `realistic-word-problems` (2026-12-01, PR #140, "quả cam nặng 3 g"): list every distinct (object, value, unit) and sentence, compare with a realistic range. Unrealistic values and unnatural wording are blocking.
  - `plans/261130-1530-math3-full-exercise-types/reports/review-p09-expressions.md:25` (counts unrealistic for one child's belongings) and `review-p06-time.md:33,51` (a "kém" prompt that was not natural, plus an activity window and duration check). Use these as the checklist template.
- Some oracles hard-code bounds independently (review-p06 line 51 notes the clock one). The same pattern fits new contexts: a small test that lists realistic ranges per noun.
- Existing content rules from `docs/code-standards.md` per the brainstorm: numbers up to 100 for most skills, unit conversion only in the allowed range, no SGK sentences, numbers or figures.

## 6. Proposed PR batches (math only, ≤12 skills each)

None of these touch `src/english/` or `src/ui/english/`. Each PR re-pins only its own skills and runs the pin tests it touches.

- M0 (small): a new test file with the floor (≥2 wordings, ≥60 distinct per tier) and the allow-list. A new file, so no existing pin changes. It also adds a way to count wordings per skill.
- M1 reasoning, 9: div-rem-floor, pattern-add, pattern-sub, pattern-skip-count, expr-order, expr-brackets, choose-all-correct, tf-explain, expr-choose-sign. Split `word-problem-contexts.ts` first.
- M2 geometry, 6 to 9: geo-circle-parts, geo-right-angle, geo-count-right-angles, geo-shape-count, geo-collinear, geo-solid-parts, plus the allow-listed geo-midpoint family if the owner wants a second wording there.
- M3 measurement A, 6: perimeter-polygon, perimeter-rect, area-rect, wp-fence, temperature-compare, area-equal.
- M4 measurement B (length), 8: ruler-read, len-ladder, len-convert, len-convert-far, len-compare, len-order, len-choose-unit, len-mixed.
- M5 numbers, 10 to 11: num-neighbors-1000, compare-1000/10000/100000, sequence-1000, expand-100000, round-tens/hundreds/thousands/ten-thousands/which-place.
- M6 arithmetic A, 9: add-sub-mental-round, 1000-chain, add-missing-digit, number-line, column, match, mul-chain-operators, mul-2d-1d-wp, div-2d-1d-wp.
- M7 arithmetic B, 11 to 12: mul-3d/4d/5d, div-3d/4d/5d and the remainder forms, div-2d-1d-remainder, mul-div-zero-one, table-facts-compare. Split `arithmetic-strings.ts` first.
- M8 fractions and time, about 10: fraction-pick-picture, fraction-of-set-number, times-order-digital, calendar-weekday, calendar-days-between, clock-read-minute, time-unit-convert.
- M9 money and data, about 8: money-change-back, money-pick-notes, money-wp, tally-count, table-fill-missing, chance-bag.
- Final: re-measure with `REPEAT_REPORT=1`, recapture parity, update docs (brainstorm PR 10).

M1 to M9 are independent of each other except the file splits, which stay inside one family. M0 comes first so the floor test can show what is left.

## Unresolved questions

1. The brainstorm says 36 single-wording skills, but A1's frames column gives 99 with frames == 1. Which definition does the owner want (ask-prompt key variety, or story frames)? Count of skills to change swings from 36 to about 70 after the allow-list.
2. Is a second wording expected for allow-listed skills (cheap, no new numbers), or only exempt from the 60 floor?
3. Does a wording count as a different "wording" when only the ask prompt changes (same story)? The brainstorm wants a different situation too.
4. I did not read `src/learning/seeded-rng.ts`, so the "pick always consumes one draw" statement is inferred.
5. I did not open parity scenarios, so I do not know whether any baseline image shows math text.
6. Which of the 35 thin cells are acceptable to widen by range (T1 only), given the "numbers up to 100" content rule? Needs a look at `docs/code-standards.md`.
