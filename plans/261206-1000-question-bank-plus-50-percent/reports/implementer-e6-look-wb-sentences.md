# Implementer report — E6 look-wb match + builder sentences

Branch `reviewer/e6-look-wb-sentences`, on `origin/main` `852399de`. Local commit only, not pushed.

## Scope
The plan was written when only stages 1–3 were open; all 21 are open now (owner decision). Kept E6's
scope (match sentences + sentence-builder sentences, no picture stories — Q33) and widened it to
every lesson stage, thinnest own-unit pools first. Generators, scripts, allow-lists and the grammar
lexicon are untouched; only rows were added to `MATCH_SENTENCES` and `BUILDER_SENTENCES`.

- `look-wb-match-sentences.ts`: 62 → 93 sentences (+31).
- `look-wb-builder-sentences.ts`: 41 → 77 sentences (+36).
- 67 new Kokoro clips (`public/english-audio/look/`, 540 KB), `audio-map-look-sentences.ts`,
  `clips-look.json`, `items-look.json` regenerated with `--book look`. Venv `/tmp/kk-venv-e6` deleted.

## Own-unit pool per lesson stage (what a lesson board draws first)
| stage | unit | match own before → after | builder own before → after |
|---|---|---|---|
| 2 | U1 | 6 → 10 | 6 → 10 |
| 3 | U2 | 8 → 12 | 7 → 11 |
| 5 | U3 | 4 → 6 | 2 → 5 |
| 6 | U4 | 3 → 6 | 3 → 6 |
| 8 | U5 | 5 → 8 | 2 → 5 |
| 9 | U6 | 5 → 7 | 3 → 6 |
| 11 | U7 | 6 → 8 | 2 → 5 |
| 12 | U8 | 6 → 8 | 3 → 6 |
| 14 | U9 | 5 → 7 | 3 → 6 |
| 15 | U10 | 6 → 8 | 3 → 6 |
| 17 | U11 | 4 → 7 | 3 → 6 |
| 18 | U12 | 5 → 7 | 3 → 4 |

U12 builder only +1: the U12 words are phrases ("play soccer", "sing a song", "draw a picture"),
and most of them leave a card the grammar does not know (`soccer`, `song`, `picture`, `story`) or
give a 3-card sentence. Not forced.

## New sentences
Match (stage: sentence):
- 2: My pencil is very long. · I need a new eraser. · I carry my pencil case. · This is my new notebook.
- 3: My car is very fast. · I play with my blocks. · I have a new guitar. · I use the computer.
- 5: The doctor is very kind. · Look at the firefighter.
- 6: My mom is happy. · My brother is ten. · This is my family.
- 8: I open my mouth. · I have two arms. · My finger is small.
- 9: Our house is very big. · My bed is small.
- 11: We go to the cinema. · The bridge is very long.
- 12: My cat is very small. · We feed the goat.
- 14: My dress is very long. · I wear a cap every day.
- 15: I like rice. · We have bread for lunch.
- 17: I like ice cream. · I see a shark. · My sun hat is new.
- 18: We play soccer together. · I paint a picture at school.

Builder (stage: sentence):
- 2: I have a new pencil. · I open my pencil case. · I use my eraser. · I need my crayons.
- 3: I hug my doll. · We ride the train. · I have a big balloon. · I have a new car.
- 5: I like my doctor. · We help the farmer. · We see a pilot.
- 6: I love my family. · I hug my sister. · We help our mom.
- 8: I close my eyes. · I have long legs. · I have a small nose.
- 9: I like my bedroom. · We need a new table. · I open the cabinet.
- 11: I love the library. · We like the swimming pool. · We have a new school.
- 12: We feed the chickens. · I ride a horse. · I see a big cow.
- 14: I wear my new shoes. · I need my gloves. · I have a new dress.
- 15: I drink my juice. · We make a salad. · I like the grapes.
- 17: We love the beach. · I wear my sun hat. · We see a whale.
- 18: I ride a bike.

Choices: no colour words; no number that the single emoji would contradict (dropped "I have ten
fingers" for 👆, "I like the cows" for one 🐄); no second picture word on a match board (avoided
"swim … sea" — the duck line names "swim"; avoided a "school" match sentence — "We play basketball
after school" names it); "I like my dress." dropped from the builder because it is already a LOOK
reading line. Every word is taught by its stage or is on the existing everyday lists; neither list
nor the grammar lexicon changed. Self-written; the "English /" folder, PDFs and `.env*` not opened.

## Repeat meter (E1/E2 simulator, `freshDraw`, seed 20261113, 10 runs per stage)
Whole-stage "seen in previous 5 runs" (the official meter, `englishStageRow`) is unchanged for all
21 look-wb stages (total 128/1800 = 7.1% before and after): it fingerprints a whole match board or
built item, and E2's anti-repeat draw already keeps those at 0 on every stage; the stages with
seen > 0 (1, 5–9, 11–14, 20–21) owe it to other kinds. The sentence-level view shows the gain:

| stage | match sentences seen prev 5 (before → after, of 30) | builder distinct in 10 runs (before → after) |
|---|---|---|
| 2 U1 | 24 → 18 | 6 → 10 |
| 3 U2 | 15 → 11 | 10 → 10 |
| 4 review 1 | 17 → 13 | – |
| 5 U3 | 19 → 12 | 10 → 10 |
| 6 U4 | 17 → 11 | 10 → 10 |
| 7 review 2 | 13 → 9 | – |
| 8 U5 | 17 → 12 | 10 → 10 |
| 9 U6 | 17 → 13 | 10 → 10 |
| 10 review 3 | 7 → 8 | – |
| 11 U7 | 13 → 12 | 10 → 10 |
| 12 U8 | 14 → 12 | 10 → 10 |
| 13 review 4 | 5 → 3 | – |
| 14 U9 | 16 → 12 | 10 → 10 |
| 15 U10 | 13 → 9 | 10 → 10 |
| 16 review 5 | 4 → 6 | – |
| 17 U11 | 17 → 14 | 10 → 10 |
| 18 U12 | 17 → 11 | 10 → 10 |
| 19 review 6 | 5 → 6 | – |
| all | 250/540 = 46.3% → 192/540 = 35.6% | builder whole-item seen 0/120 both |

Review stages 10/16/19 move by ±1–2 (different shuffles from a bigger pool; already low). Stage 2
still repeats 18/30: three sentences per board against a 10-sentence pool means the previous 5 runs
(15 sentences) cover the pool by construction.

## Tests
- RED first: `look-wb-match-sentences.test.ts` and `look-wb-builder-sentences.test.ts` gained "every
  lesson has a varied pool of sentences about its own unit" (match: stage-2 pool ≥ 9, stage-3 own
  ≥ 12, each lesson own ≥ 6; builder: ≥ 9, ≥ 11, each lesson own ≥ 4). RED: `expected 6 to be
  greater than or equal to 9` (both).
- Existing test edited (Q39 count line): `tools/english-audio/collect-items.test.ts` LOOK sentence
  total `398 - 28` → `465 - 28` with the formula comment updated (RED seen: 911 vs 845).
- T11 (`look-wb-generated-items.test.ts`, seeded look-wb tests): stayed green, not edited. No other
  test edited.

## Commands
| command | exit |
|---|---|
| `npx tsc --noEmit` | 0 |
| `npm run lint` | 0 (10 pre-existing warnings, none in changed files) |
| `npx vitest run src/english src/levels/look-wb src/ui/english tools/english-audio` | 0 (85 files, 738 tests) |
| `npx vitest run` | 0 (444 files, 3634 passed, 4 skipped) |
| `E2E_PORT=4791 npx playwright test tests/e2e/english-look-wb.spec.ts --project=desktop-chromium` | 0 (5 passed) |
| same port: `english-look-wb-sentence-match`, `-sentence-builder`, `-playthrough` | 0 (4 passed) |

## Not done / open
- Independent content review (recipe step 10) is for the reviewer.
- `pack:check-overlap` not run (no pack on this machine, Q37) — run before deploy.
- U12 builder own pool 4 (+1 only), see above.

## Review round 1 (B1, N1, N2)
Swapped three match rows: stage 8 `My arm is very big.` → `I have two arms.` (B1); stage 11 `I like the cinema.` → `We go to the cinema.` (N1); stage 6 `We are a big family.` → `This is my family.` (N2). None of the new lines exists elsewhere in `src/english/content`; vocabulary and board checks green, allow-lists unchanged. 3 clips regenerated, the 3 old mp3s and their `clips-look.json` entries removed; Q39 count unchanged. Repeat numbers above were measured before the swaps (same pool sizes).
