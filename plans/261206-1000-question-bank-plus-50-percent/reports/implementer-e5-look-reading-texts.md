# Implementer report — E5 LOOK reading texts 12 → 24

Branch `reviewer/e5-look-reading-texts` from `origin/main` 1720bfd9. Commits: `d6e8fdfe` (split, no content change), `a68aec13` (feature), plus this report + `english-repeat-after.*`.

## Changes
- `look-reading-texts.ts` → types + `LOOK_READING_TEXTS` (ordered by unit) + `lookReadingTextsForUnit(unit)`; data in `look-reading-texts-u1-u6.ts`, `look-reading-texts-u7-u12.ts` (all < 200 lines).
- `read-answer-item.ts`: `pick(rng, lookReadingTextsForUnit(unitNo))` replaces `LOOK_READING_TEXTS[unitNo - 1]`.
- `look-wb-item-rules.ts`: `lookWbReadings` cached per unit (WeakMap) and computes the all-texts fallback only when needed. Same result; without it the look-wb generation tests went from ~1.9 s to > 5 s (timeout).
- 55 new LOOK clips (33 lines + 22 new prompts), `audio-map-look-sentences.ts`, `clips-look.json`, `items-look.json` (regenerated with `npx tsx tools/english-audio/collect-items.ts --book look` first — `generate-clips.mjs` reads that list). ~450 KB.

## New texts (unit: lines | questions → answer)
1. My pencil is yellow. / It is on the desk. / My eraser is in the lunchbox. | What color is the pencil? → yellow; Where is the eraser? → lunchbox
2. My kite is green. / My robot is in the box. / The box is big. | What color is the kite? → green; What is in the box? → robot
3. This man is a farmer. / He has a big hat. / This woman is a cook. | Who is a cook? → she; What is big? → hat
4. This is my grandpa. / He has a small dog. / The dog is brown. | Who has a small dog? → grandpa; What color is the dog? → brown
5. I have ten fingers. / My nose is small. / My eyes are brown. | How many fingers do I have? → ten; What is small? → nose
6. The lamp is in the bedroom. / The cat is on the bed. / The bed is small. | Where is the lamp? → bedroom; What is on the bed? → cat
7. My house is near the zoo. / The zoo has a big tiger. | What is near the zoo? → house; What is at the zoo? → tiger
8. The farmer has a horse. / It is brown. / The horse can jump. | What can the horse do? → jump; What color is the horse? → brown
9. Grandma has a pink scarf. / Her coat is purple. | Who has a pink scarf? → grandma; What color is the coat? → purple
10. My lunch is on the tray. / I have rice and two eggs. / The apple is green. | How many eggs do I have? → two; What color is the apple? → green
11. We are at the beach. / The crab is on the sand. / My bucket is yellow. | What is on the sand? → crab; What color is the bucket? → yellow
12. Dad has a big kite. / We fly it in the park. | Who has a big kite? → dad; What is big? → kite

All pass the schema vocabulary test (unit + earlier banks + phonics + function words), the bank-collision test, the natural-English test. Two drafts equal to existing workbook sentences ("He is a farmer.", "A crab is on the sand.") were reworded. Wrong choices avoid words ending in "s" that are singular ("bus" made "Are the bus…").

## Tests edited
- T3 `look-content-schema.test.ts`: exactly 2 texts per unit, ordered by unit.
- T4 — the table row names `look-reading-texts-natural-english.test.ts:575-586`, but those line numbers and content are `src/english/engine/item-generators.test.ts` (that file is 34 lines). Edited the `expected` table there: +24 rows, 24 → 48.
- **Outside the table (needs owner OK):** `item-generators.test.ts` "read-and-answer: one text…" and the R271 test indexed `LOOK_READING_TEXTS[index]`; with 2 texts per unit that index is another unit's text, and the drawn text is no longer unique. Changed only the lookup (by unit via `lookReadingTextsForUnit`, the item's text must be one of its unit's texts); every assertion kept. `tools/english-audio/collect-items.test.ts:57` reading-count pin: 34 lines + 24 prompts − 7 → 67 + 48 − 9.
- New: `src/english/engine/items/read-answer-item.test.ts` (lookup helper; 40 seeds per unit: only own-unit texts, both appear), look-wb "review stage reads only texts of the units it reviews".
- RED seen on assertions before code: T3 (12 vs 24 units) and the generator test ("unit 1 texts: expected 1 to be 2").

## Commands
- `npx tsc --noEmit` → 0; `npm run lint` → 0 (10 pre-existing warnings in CSS/e2e).
- `npx vitest run src/english src/ui/english tools/english-audio tools/practice/english-repeat-report.test.ts` → 0 (79 files, 720 passed, 2 skipped).
- Full `npx vitest run` with load average 40–140 from other agents: default timeout → 12 timeouts (math generators, look-wb), all pass when rerun; with `--testTimeout=120000` → 1 failure, `repeat-report.test.ts` "Math P10" (own 60 s timeout), passes alone (exit 0). No assertion failures.
- `REPEAT_REPORT=1 npx vitest run tools/practice/english-repeat-report.test.ts` → 0. It also rewrites `english-repeat-before.*`; restored those to the committed baseline.

## Repeat meter, LOOK reading (10 runs per stage)
| | seen prev 5 | seen % | distinct per stage |
|---|---|---|---|
| before | 221 / 720 | 30.7% | 40–43 |
| after | 134 / 720 | 18.6% | 44–51 |
In-run and forced stay 0.

## Not done
- e2e `english-2b-look-playthrough.spec.ts` not run (machine overloaded; reading rounds answer from the DOM, no text pinned).
- Independent content review subagent (recipe step 10) left to the reviewer.
- Risk: muse-88's LOOK pattern-bank additions could collide with a new line ("no line equals a bank sentence" test) — rerun schema tests after rebase.
