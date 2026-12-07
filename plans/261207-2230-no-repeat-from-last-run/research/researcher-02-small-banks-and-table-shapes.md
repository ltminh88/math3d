# Researcher 02 — small banks and table-fact shapes (origin/main)

Evidence level: [READ] = read in code, [INFER] = reasoned, [NOT-MEASURED] = needs the meter.
Budget was ~5 calls; the small-bank counts were NOT measured (see §2).

## 1. Table-fact lessons (B4–B12, B41, B15, B8)

KEY FINDING: B4–B12 are NOT arithmetic skills. They are `kind: 'tables'` lessons whose
pool is FACT KEYS, not generator skills. [READ]
- Lessons: src/learning/kntt-lessons-tap1.ts:19-27 (B4 tables [2,5]; B5 [3]; B6 [4]; B9 [6]; B10 [7]; B11 [8]; B12 [9]).
- Pool: src/learning/kntt-lesson-index.ts:93-118 `skillsOfLesson(n)` = catalog skills tagged to lesson
  (`sk:<id>`) + for tables lessons `mulFactsForTables` + `divFactsForTables`; `mix` lessons (B15, B8, B41)
  union the pools of `mixOf` lessons (:115-117). That is why B15/B8/B41 are "mostly table facts".
- Fact key = src/learning/fact-key.ts:1-40: `mul:{min}x{max}` (commutative, 3x7 = 7x3), `div:{dividend}/{divisor}`,
  `sk:{skillId}`. Stats key in save: `m{table}_{factor}` (src/save/save-types.ts:3).
- Pool builders: src/learning/curriculum-tables.ts:14-36. Multipliers fixed 2..10 (`MULTIPLIERS`, :14).

Distinct facts per lesson [INFER from :27-36]:
- Single table (B5 3, B6 4, B9–B12): 9 mul + 9 div = **18 fact keys** (+ any `sk:` skills tagged, e.g.
  `pattern-skip-count` skill-catalog.ts:48 sits on 4,5,6,9,10,11,12 -> 19).
- B4 (2 and 5): 17 mul (2x5 shared) + 18 div = **35**.
- Run 15 from 18 facts: no-overlap needs 30 -> impossible. Run 10: needs 20 > 18 -> impossible
  (only run <= 9 fits). B4 (35) fits run 15? 30 <= 35 yes; run 10 yes.
- Same-fact overlap is unavoidable at fact level for single-table lessons; only a different QUESTION SHAPE
  can make a repeat look new.

Current question shapes (src/learning/question-types.ts:3-9, question-generator.ts:47-170) [READ]:
`equal-groups`, `array` (mul only), `numeric` (`a x b` or `p : a`), `expression-choice` (mul), `share` (div/mul as share),
`fact-family` (hidden product OR hidden factor, :156-175). Default by Leitner box
(`defaultType`, :47-50): box <= CONCRETE_MAX_BOX -> `equal-groups` / `share`; else `numeric`.
So 6 shapes exist, but a child in the symbolic range mostly gets `numeric` -> the fact IS the question.
Note: this `Question` type (learning/) is NOT `PracticeItem`; `itemFingerprint` (src/practice/item-fingerprint.ts)
takes ReasoningItem, so it may not cover table lesson questions. See Unresolved Q1.

Separate arithmetic skills that already touch tables (src/arithmetic/table-extra-generators.ts:36-37,
table-fact-pickers.ts:7-50; tables of tier T1 [2,5], T2 [2-5], T3 [2-9], b in 2..10):
- `table-facts-compare` (B4,B10,B12; lessons skill-entries:69). 4 forms: `compareTwo` (compare two facts, :41),
  `filterThreshold` (:95), `factorPair` ("which fact gives N", :136), grid-read (table-grid-read-generator.ts,
  data-table scene with a hidden cell). Already covers "compare two facts" and "which fact gives 24".
- `mul-div-zero-one` (B8): 6 shapes times-one/one-times/div-one/times-zero/zero-times/zero-div (table-zero-one-generators.ts:14).
- `mul-div-find-error` (B26,B37 only, not table lessons): Đúng/Sai on a worked result.
- `pattern-skip-count` (reasoning/pattern-generators.ts:79): counting along a table, T3 counts down. Skip-counting EXISTS.
- `unknown-mul-div`, `unknown-mul-div-wp` (B13): missing factor/unknown in story. Missing factor (`fact-family` hidden=factor) exists in B4-12 too.
- `wp-times-then-add`, `wp-divide-then-add`, `times-more-vs-times` (B24,B27): word problems, B24+.
- Missing-factor items with digits in large mul/div: mul-div-missing-factor.ts (`missingNumberItem`, `missingDigitItem`) used by mul-/div-generators.

## 2. Small exempt banks (VARIETY_ALLOW, tools/practice/variety-floor-lists.ts:14-43)

Not measured: per-tier distinct counts need `tools/practice` meter (pool-counting). Closed-form estimates [INFER]:
| Bank (ids) | Why small | Estimated distinct/tier | 15-run | 10-run |
|---|---|---|---|---|
| Roman (roman-to-number, number-to-roman, roman-clock-hour) | I..XX = 20 numerals; clock 12 hours | <= 20 (clock 12) | 30 needed: no | 20 needed: borderline/no, clock no |
| Money notes (money-recognize/exchange/total-notes) | few denominations (~7-9) | ~7-9 notes; exchange/total combos larger | no | no for recognize |
| fraction-read / fraction-shaded / -of-set-circle | 1/2..1/9 = 8 unit fractions (:9) | ~8 | no | no |
| geo-radius-diameter T1,T3 | numbers <= 100 | unknown | ? | ? |
| clock/months/time-unit-convert/time-set-clock | finite sets (12 months, clock faces) | 12-ish | no | no |
| mul/div-tens/hundreds/thousands-mental | bounded round numbers | unknown, likely 30-80 | maybe | maybe |
Rule "no overlap with last run" needs bank >= run_share + previous_share. For a skill drawn k times in a run, k is
what matters, NOT the full run length: a 15-question run mixing 3 skills gives ~5 per skill, so 2x5=10 distinct needed.
Roman (20) and notes (7+) satisfy that only when the skill's share is <=3-4. Fractions (8) fail at share >4.
Recommendation: make the rule per-skill-share and fall back (soft) when pool < 2x share; log it, never block.
VARIETY_ALLOW entries are exactly the ones that need this fallback.

## 3. New ways to ask a table fact (SGK grade 3 style) — vs existing

| Shape | Exists? | Needs |
|---|---|---|
| Missing factor `□ x 7 = 42` | Yes: `fact-family` hidden='factor' (question-generator.ts:156-175); `unknown-mul-div` skill | none |
| Division from multiplication ("42 : 7 vì 6 x 7") | Partly: `fact-family`, `div` numeric | maybe new `choice` step |
| Compare two facts (`6 x 4 ? 3 x 8`) | Yes: table-facts-compare `compareTwo` | none |
| "Which fact gives 24" | Yes: table-facts-compare `factorPair` | none |
| Skip-counting / next term | Yes: pattern-skip-count (B4-12) | none |
| Short word problem, groups | `equal-groups`/`share` concrete only for low boxes; `wp-times-then-add` B24+ | a plain one-step word problem for tables lessons: likely only strings (ref keys, e.g. mulFact story) in a `choice`/`number` step |
| Array picture | Yes: `array` type | none |
| Table slice with a hidden cell | Yes: grid-read in table-facts-compare + data-table scene | none |
Gap is therefore small: tables lessons mostly use `equal-groups/numeric/share/fact-family/array`, while the rich forms
live in `table-facts-compare` (T1 lessons 4,10,12 only). Cheapest win: tag `table-facts-compare` to ALL tables lessons
(B5,B6,B9,B11) via arithmetic-skill-entries.ts:69 and `unknown-mul-div-wp` shapes; both reuse existing step kinds
(`choice`, `multi`, `number`) and widgets. Unverified that adding lesson tags does not trip skill-coverage tests
(src/learning/lesson-coverage.test.ts:120 lists these skills explicitly).
Fingerprint effect: `itemSignature` (item-fingerprint.ts:34-47) = skillId + tier + story key+params + each step's prompt
key/params + correct answer; wrong options excluded. So the same fact in `compareTwo` vs `factorPair` is a different
item; `a x b` vs `b x a` differs by params (not normalised) even though fact key is the same.

## 4. CEC letter units (English)

- Units: src/english/content/cec-units-block-1..7.ts via `cecUnit` (cec-unit-helpers.ts:34-48); every appended stage 10 rounds.
- Block 1 letter units (A, B, C, D): 4 words each (A: apple, ant, alligator, arm; B: 6 words incl. ball+bird;
  C: cat, cake, car, clock; D: dog, duck, dinosaur, drum) [READ block-1 :16-50]. Skills for each: `en-letters-a-d`,
  `en-sounds-a-d`, `en-words-a-d`.
- Item kinds per round: chosen in item-planner.ts:152-166 `kindsForSkill(skillId)` at random, with the only rule
  "not same skill AND same kind as last round" (:160). I did not read kindsForSkill; kinds seen in the fingerprint
  file: letter-pick, listen-pick-picture, same-initial-sound, trace-letter, etc. [NOT-VERIFIED mapping].
- English fingerprint (src/english/engine/english-item-fingerprint.ts:53-56) = `kind|prompt+answer`; choices/distractors/skill
  excluded (:3-4). Examples: listen-pick-picture -> word only; letter-pick -> prompt|answer; same-initial-sound -> sound|answers;
  trace-letter -> letter|case. So:
  - Different KIND on same word = different question: yes (kind is in the signature).
  - Same kind, same word, different distractors/order = SAME question.
  - A 4-word unit with kinds {listen-pick-picture, letter-pick, same-initial-sound, ...} gives roughly 4 words x kinds distinct
    prompts; a 10-round run only uses what the planner draws, so non-repeat vs last run is feasible when #kinds x #words >= 2 x 10 and
    the draw avoids last-run fingerprints (fresh-english-item.ts:26-45 already does "not in `seen`, else least recently seen";
    pack-item-pick.ts:19-35 the same for pack items). Trace kinds are capped per run (TRACE_ROUNDS_PER_RUN).
- Feasibility: pool = words x kinds. For single-letter unit with 4 words and ~3 kinds/skill x 3 skills the pool is
  about 4 x 9 = 36 at most; at 10 rounds -> 20 needed, so yes if kinds are mostly word-keyed. If a skill's kind is keyed by
  letter only (e.g. trace-letter: 2 cases) the pool is tiny (2) and overlaps are forced.

## Recommendations
1. Define "fact" = fact key (table lessons) and "item" = fingerprint (skills): anti-repeat must use the same unit of identity
   as the generator pool; for table lessons identity should be (factKey, shape) not factKey alone.
2. For single-table lessons (18 facts) a run of 10-15 can only be non-overlapping if shapes differ; allow overlap ONLY of facts
   with a different shape, otherwise soft fallback.
3. Bound the rule: use `min(share, pool/2)` per skill so exempt banks never loop or throw.

## Unresolved questions
1. Does a table lesson's `Question` (learning/question-types.ts) go through `itemFingerprint` / `seen` at all? If not, where is
   its recent-history stored (FactStat.seen mentioned in pack-item-pick.ts:21)?
2. Actual measured distinct counts per tier for Roman/money/fraction/radius banks (use tools/practice meter).
3. `kindsForSkill` map for en-letters/sounds/words a-d and the real number of kinds per unit.
4. Whether tagging `table-facts-compare` to B5/B6/B9/B11 is acceptable to curriculum coverage tests and owner (Q40 caps B4 <= 37/60).
5. Does `swapOrder` (3x7 vs 7x3) count as repeat? Fact key says yes, itemSignature says no.
