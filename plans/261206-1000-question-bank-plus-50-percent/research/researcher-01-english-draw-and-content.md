# Researcher-01: English draw, pack, audio, pinned tests, content (read-only; repo `main` aca28b02)

Skill preflight: `tkm:help` run; no other skill needed (codebase read, no outside docs). Not opened: `English /`, PDFs, `.env*`.

## 1. How a run draws today, and where no-repeat fits

Flow (per round): `src/ui/english/english-run.ts:62-67` builds ONE planner per run (`plannerForUnit(unit, () => createItemPlanner({skills, stats, seed: learning.sessionNo, rounds, earlierSkills}))`), `packItems` + `usedPack` (:78-79, 111, 123). Each round `playEnglishRound` (`english-run-round.ts:27`):
- `ctx.planner.next(ctx.last)` -> `{skillId, kind, source, pictureFill?, trueFalseLayout?}`. Planner = `src/english/engine/item-planner.ts` (weakest-first by box, cursor cycles skills, kind rolled by `rng`, skips only identical previous (skill,kind), `:128-160`). Scripted units (look-wb, all 8/10-round fixed scripts) use `scripted-planner.ts` - no Leitner, no no-repeat at all.
- `tier = skillTierOf(stats['sk:'+skillId])` (:29), then pack item if one matches (:38-55), else `generateItem(skillId, kind, tier, unit, learning.rng, variant)` (`item-generators.ts`, dispatch to `engine/items/*-item.ts`). Pool is picked by `learning.rng`; nothing remembers earlier items.
- Outcome (:157-172) has NO `item` / `seenFingerprint`, so English never writes `seen`.

Math mechanism to mirror (exists, device-only):
- Storage: `FactStat.seen?: number[]` (`src/learning/learning-types.ts:25`, mirrored in `FactLocalState:36`), newest last, never in a save code. Cap `RECENT_ITEMS_KEPT = 24` (`src/learning/recent-items.ts:6`), `rememberSeen(stat, fp)` pure, dedupes, caps.
- Write: `session-recorder.ts:149-150`: `QuestionOutcome.item` (ReasoningItem, hashed via `itemFingerprint`) OR `QuestionOutcome.seenFingerprint?: number` (`:48`, used already for table-fact forms). English can pass `seenFingerprint` with NO recorder change. Persisted at `:200` (`seen: s.seen`).
- Read/draw: `src/practice/fresh-item-draw.ts:22` `drawFreshItem(id, rng, tier, seen, maxTries=8)` - bounded re-roll, fallback = least-recently-seen, with empty `seen` bit-identical to a plain draw. BUT it is hard-wired to `itemForSkill` + `itemFingerprint(ReasoningItem)` - math types only; cannot be called for English as is. Callers pass `[...(stats[skillKey(id)]?.seen ?? []), ...shownThisRun]` (`reasoning-round-slot.ts:82`, `daily-skill-item.ts:56`).

Least-change insertion (English): in `english-run-round.ts` replace the single `generateItem(...)` call (:44-49) by a bounded loop (<= 8 tries, same `learning.rng`) that keeps the first item whose `englishItemFingerprint(item)` is not in `[...stats['sk:'+skillId].seen, ...ctx.shown]`, else least-recently-seen. Needs: (a) a new pure `src/english/engine/english-item-fingerprint.ts` (FNV-1a over a per-kind signature, reuse the hash of `src/practice/item-fingerprint.ts:55-62`; ~40 lines), (b) a `shown: number[]` on `EnglishRoundContext` (`english-run-round-types.ts`) created in `english-run.ts` next to `usedPack`, (c) `seenFingerprint: fp` on the `QuestionOutcome` (:157). Prefer a generic `drawFresh<T>(draw, fingerprint, seen)` extracted from `drawFreshItem` (DRY) over a copy. Empty `seen` + empty `shown` must equal today's draw so seeded tests stay stable (the golden/seeded tests below depend on it, but they use fresh stats).
Caveat: `seen` is per `sk:` skill, but a skill yields several kinds -> the fingerprint MUST include `kind`. Pack items: also push their fingerprint (otherwise a generated twin repeats a pack item).
Caveat 2: scripted look-wb units: same insertion point works (it is below the planner); the script never repeats a slot, only items.
Caveat 3: skills shared across stages (review rounds `reviewUnitFor`, look-wb borrowing LOOK skills) share one `seen` list - intended.

Fingerprint identity per kind (visible prompt + correct answer; NOT distractors/choices order; include `kind`):
| kind | identity (fields in `english-types.ts`) |
|---|---|
| listen-pick-picture (:123) | `word` (+ `listenOnly`: no, same question) |
| match-pairs (:137) | sorted `pairs[].word` |
| order-words (:149) | `words.join(' ')` + `question` ; spell: `words` + `picture` |
| fill-pattern (:166) | `sentence` + `blankIndex` (+ `question`); picture fill adds `picture` |
| letter-pick (:179) | `prompt` + `answer` |
| trace-letter (:213) | `letter` + `case` (pool 26 -> never exceeds 24 memory; cap issue, see open q) |
| listen-choose-sentence (:222) | `sentence` |
| read-and-answer (:235) | `text.join('/')` + `question` |
| same-initial-sound (:252) | `sound` + sorted `answers` (+ `hearOnly` no) |
| true-false (:267) | `sentence` + `answer` + `pictures` |
| number-pictures (:280) | `lines.join('/')` (order of pictures is shuffle only) |
| word-search | words list of the grid (type next to `SentenceBuilderItem`, `english-types.ts`) |
| sentence-builder | built sentence |
Pool sizes below 24 (e.g. CEC emotions 4, routines 5) make the 24-cap moot; same fallback rule as math applies.

## 2. Passphrase pack

- Selection: `english-run-round.ts:38-47`: first `packItems` index with `!usedPack.has(i)` and same skillId + kind + pictureFill. `usedPack` is per run (new `Set` each run, `english-run.ts:79`), so run N+1 starts again from index 0: surplus items beyond the number of matching slots never show.
- Rotation with least change: make the choice rotate on a per-device memory instead of index order: among the unused matches pick the one whose fingerprint is absent from `seen` (same `seen` as section 1, so one mechanism does both), else least-recently-seen. Alternative with zero storage: start the `findIndex` at `learning.sessionNo % matches.length`. The `seen` route is preferred (also stops a generated twin repeating).
- Build: `npm run pack:build` -> `tools/english-pack/build-pack.mjs` (validates a local extracted JSON, `LocalPackFile`, writes `.english-pack/pack-<book>.json`; `--dummy` writes own-text placeholders to `.english-pack-dummy/`); `npm run pack:emit` = `pack:check-overlap` (cec + look, `check-overlap.mjs`, `sentence-overlap.ts`: blocks a self-written sentence equal to / sharing 3 consecutive words with a pack sentence) then `emit-pack-function.mjs .preview/deploy` (generated function `**/api/english-pack.mjs`, `render-pack-function.ts`). Books: `cec | look | look-wb` (`pack-handler.ts:7`). Leak scan: `pack-leak-scan.ts` (+tests).
- Git-ignored holders of pack text (must stay out of git): `.english-pack/`, `.english-pack-dummy/`, `**/api/english-pack.mjs`, `.preview`, `/English */`, `English ` (`.gitignore:17,27-33`). `.english-pack/` is ABSENT on this machine (no pack count possible). Nothing in the repo may store pack text: new `seen` fingerprints are 32-bit hashes - acceptable; NEVER log or commit fingerprints keyed to pack sentences with their text.

## 3. Audio: steps to add a clip for a new spoken sentence

1. Add the sentence to content (bank / reading / look-wb file). Spoken text sources: `tools/english-audio/collect-items.ts` (CEC/LOOK content tables -> `items.json` / `items-look.json`) and `collect-look-sentence-clip-texts.ts`, `collect-speakable-texts.ts` (texts items build at play time, 40 seeds).
2. Regenerate list + clips: `node tools/english-audio/generate-clips.mjs --book cec|look` (docs/code-standards.md:54, docs/deployment-guide.md:106-118). Pipeline: items json -> Kokoro-82M (`synthesize.py`, voice `af_heart`, speed 0.9) -> `ffmpeg-normalize` -> ffmpeg trim/limit, mono 24 kHz, libmp3lame 40k -> `public/english-audio/` (cec) or `public/english-audio/look/`. Idempotent; hash of (text, voice, speed) in the file name `<slug>-<hash8>.mp3`. Updates manifest (`tools/english-audio/clips.json` / `clips-look.json`) and map (`src/english/content/audio-map.ts`, `look/audio-map-look.ts`; look sentences in `look/audio-map-look-sentences.ts`, 837 lines, generated).
3. Commit mp3s + manifest + maps. Look-wb has no own book config in `BOOK_CONFIG` (`generate-clips.mjs`): it uses LOOK clips by text hash (`clipLookupFor`).
4. Gate: `tools/english-audio/speakable-texts-coverage.test.ts` (all texts of cec/look/look-wb resolve to files that exist, own map and daily "both" map) and `audio-coverage.test.ts` fail until the clip exists.
- Size: `public/english-audio` = 1253 mp3, 9.1 MB (~7 KB/clip; 160 clips ~ +1.1 MB). SW precache impact: none - `vite.config.ts:45` `globIgnores: ['english-audio/**']`, runtime CacheFirst `english-audio` cache (:51-54); only first-play download.
- Runnable here? NO. `ffmpeg` and `python3` exist (`/opt/homebrew/bin`), but the default venv `~/workspace/kokoro-venv` (override `--venv=`) does not exist; no `~/workspace`; needs `bin/python` with `kokoro` + `soundfile`, `bin/ffmpeg-normalize`, `bin/pip`. No install attempted. Prerequisites are documented only in the generator header and `--venv` flag (no README for the venv setup).

## 4. Tests pinning sizes / orders (edit needs owner approval)

Count pins (grow-sensitive):
- `src/english/content/look/look-content-schema.test.ts:189-191` LOOK_PATTERN_SENTENCES: exactly 6 per unit (`toBe(6)`, per unit u1-u12; title also says 6).
- same file `:203-211`: question bank exactly 6 per unit (`toBe(6)`).
- same file `:288-290`: each reading text exactly 2 questions (`toBe(2)`); `:274` `LOOK_READING_TEXTS` units equal `[1..12]` exactly (12 texts; adding texts per unit needs this + `:277-293` shape rules re-read, which assume one text per unit).
- `src/english/content/look/look-reading-texts-natural-english.test.ts:575-586` pins `all` questions `toHaveLength(24)` and an `expected` table of 24 rows (every new question needs a row; the loop compares per prompt+answer).
- `src/english/content/cec-1b-content.test.ts:157` CEC review sentences exactly 4 per template (how-many, o-clock, i-am); `:117,160` <=4 words.
- `tools/english-audio/collect-items.test.ts:104` CEC sentences `toHaveLength(42 + 6 + 26 + 12)`; `:127` and `generate-clips.test.ts:344` `SEED_TEXTS` `12+5+4`.
- `src/english/engine/item-generators.test.ts:326-327` phonics pool sizes 8 and 12 (`poolFor`).
- Skill/stage counts (move only if skills/stages are added, not sentences): `english-skill-entries.test.ts:10,36` (52 / 104), `english-books.test.ts:18,92` (52 / 46 skills), `english-home-stage-cards.test.ts:9,110,119` (49 cards, 8 blocks, 8 per block).
Floors only (>=, safe when growing): `content-schema.test.ts:54,66,132`; `look-content-schema.test.ts:386`; `look-wb-builder-sentences.test.ts:16` (>=36), `:18`; `look-wb-item-rules.test.ts:19`; `true-false-item.test.ts:147`.
Order / digest pins (break if draw consumption or pool order changes):
- `src/english/engine/items/fill-pattern-golden.test.ts:37` digest `50119b9b` over JSON of every plain fill item of every fill skill/stage/tier (seeded). ANY new pattern sentence or change in rng consumption in `fillPatternItem` changes it. Safest: leave `fillPatternItem` untouched, retry only in the round layer.
- Seeded planner/generator tests: `item-planner.test.ts:239-241` (review count 2, own 8), `scripted-planner.test.ts`, `look-wb-stage-scripts.test.ts:141,160` (spell x2, row layout x2), `look-wb-units.test.ts:16` (script length = rounds), `look-wb-generated-items.test.ts`, `look-wb-picture-stories.test.ts:15` (some 4-step story must exist), `english-run.test.ts` (run-level tests; no direct pack-order assertion found by grep).
- E2E seeded by stage+seed that rely on a given kind/first round (`window.__game.island.start(stage, seed)`): `tests/e2e/english-island-bugfix.spec.ts:1-35,154` ("stage 1 seed 1 has an order-words and a letter-pick round; stage 2 seed 2 listen-pick-picture"), `english-drag-pair.spec.ts:33`, `english-exercises.spec.ts:277`, `english-new-kinds.spec.ts`, `english-trace-letter.spec.ts`, `english-look-wb-*.spec.ts`, `english-1b-units-playthrough.spec.ts`, `english-2b-look-playthrough.spec.ts`, `english-stage-map.spec.ts`. An anti-repeat retry changes which item/kind rounds 2+ get only when a repeat is hit, but a seeded run that used to repeat will differ -> re-run, owner approves any edit.
- Parity (`tests/parity/**`): grep shows NO english/look scenario or baseline (`baselines/local|live|oracle-scene` hold none) -> English changes do not need a baseline recapture (brainstorm item 7 is wrong for English; math only).
- Pack contract tests (`english-pack-contract*.test.ts`, `tools/english-pack/*.test.ts`) unaffected by bank size.

## 5. Content shape (200-line rule, vocab gates)

- CEC: `src/english/content/` : `cec-letter-sentences.ts`, `cec-review-sentences.ts`, `patterns.ts`, `topics.ts`, `word-bank-*.ts` (a-d..y-z), `cec-units-block-1..7.ts`, `units.ts`.
- LOOK (`src/english/content/look/`): patterns `look-patterns.ts` (135 lines, 6/unit, format `{words[], question}`, 3-4 distinct words, ends with the blank word, American spelling), `look-patterns-questions.ts` (150), `look-reading-texts.ts` (154; 2-3 lines <=6 words, present tense, 2 questions, choices 2-3), `look-phonics.ts` (129), word banks `look-word-bank-starter|u1-u4|u5-u8|u9-u12.ts` (67-124), `look-units*.ts`, `audio-map-look*.ts`. Over 200: only `audio-map-look-sentences.ts` (837, generated). Splitting needed before 9/unit: `look-patterns-questions.ts` and `look-reading-texts.ts` are the only near-limit files (150/154; 6->9 adds ~25 lines per file for patterns -> 160-175 OK; 12->24 reading texts roughly doubles -> split into 2 files).
- Allowed vocabulary: sentence words must come from the unit's word bank + earlier unit banks + phonics words + function-word allowlist (checked in `look-content-schema.test.ts`, `content-schema.test.ts`); look-wb: `look-wb-known-words.ts` (`lookWbKnownWords(stage)` = words of the stage's `wordUnits` and earlier), each sentence carries `minStage` (tests check it against the stage list).
- look-wb (`src/english/content/look-wb/`): `look-wb-match-sentences.ts` (82; `{minStage, word, sentence}`, <=6 words, names its picture word, no other picture's word on same board), `look-wb-builder-sentences.ts` (65; >=36 floor), `look-wb-picture-stories.ts` (78; `{minStage, steps[{word,line}]}`, lines start with I/We, <=8 words, <=4 steps), `look-wb-spell-words.ts` (65), `look-wb-true-false-objects.ts` (60), `look-wb-word-search-words.ts` (123), scripts `look-wb-stage-scripts.ts` (133), rules `look-wb-item-rules.ts` (126). Room under 200: match-sentences +118, stories +122, builder +135, spell +135, true-false +140; word-search +77.
- Gate: `LOOK_WB_READY_STAGES = [1, 2, 3]` (`look-wb-stage-table.ts:21`, comment: "the only switch, units read it too"); stage 1 = Starter, 2 = U1, 3 = U2; `LookWbStageRow.kind` lesson/review, 6 blocks x 3 stages + Starter (21 rows). Stages are marked `ready` on the unit (`EnglishUnit.ready`, `english-types.ts`). New content with `minStage > 3` is unreachable until the owner extends that array.

## 6. Repeat meter

- Math meter: `tools/practice/repeat-report.test.ts` (+ `repeat-metrics.ts`, `repeat-run-simulators.ts`, `pool-counter*.ts`). Metrics: in-run repeats and previous-5-runs repeats (`recordRuns`, K=5) per run; fresh-draw state `createFreshDraw` mirrors runtime. Last numbers: `plans/261127-1620-question-variety-anti-repeat/reports/repeat-after.md`.
- English is ALREADY partly in it: `repeat-report.test.ts:510-700` has "3B repeat rows" (generateItem per cec/look stage 1-52, kinds from `kindsForSkill`, `lookUnitForStage`/`unitForStage`) and "LOOK workbook repeat rows" (`:601-700`: true-false, number-pictures, spelling, sentence match, picture fill, word search, sentence building at first/last stage), each asserting a distinct-items bar. Note `:182` states English ids are skipped in the math table.
- Gap: these rows measure pool distinctness, not the real run (planner + draw + `seen`). Pointing the existing sim at English needs a new sim in `repeat-run-simulators.ts`: loop `createItemPlanner`/`plannerForUnit` for a stage (rounds from the unit), call the same round-level draw (the new `drawFresh` helper) with `rememberSeen` between runs (cap 24), count in-run repeats (same fingerprint within a run) and repeats vs previous 5 runs. Reuses `recordRuns`/`RunRecord`. Estimate matches brainstorm PR1 (1 day). Use the new `englishItemFingerprint` so meter and runtime agree. Run it BEFORE touching the draw for the "before" numbers.

## 7. Stale statements in docs/code-standards.md (English section, lines 33-55)

- :47 "`stages` (8), `rounds` (8)" - CEC has 49 stages, LOOK 52, round counts vary per unit (`EnglishUnit.rounds`, look-wb 8 or 10); home shows 49 cards in 8 blocks (`english-home-stage-cards.test.ts`).
- :47 "41 `en-*` skills ... 29 `en-look-*`" and :48 "CEC's 41 first, then Look's 29" - now 52 CEC + 46 LOOK (+ `en-lwb-*` workbook skills; tests `english-skill-entries.test.ts:10`, `english-books.test.ts:18,92`).
- :54 clip counts "232 / 206 / 300 Look texts" - repo has 1253 mp3 (9.1 MB) after the 508-clip play-time batch (docs/project-changelog.md:49).
- :55 "There is no build-pack.mjs, check-overlap.mjs or emit-pack-function.mjs in the repo yet" and "server function ... pending" - all three exist in `tools/english-pack/` with npm scripts `pack:build|check-overlap|emit`; `look-wb` is a third book id; contract stage bound is per book (`english-pack-contract.ts:174`), not "stages 1-8".
- :50 "Look gate reads `englishBookHasWords`" / :52 daily lists look in both maps: not re-verified; only the points above were checked against code.
- :33-34 reward rules reference "grade-3 child"; the current profiles are the grade-3 (Minh Vu) and grade-1 (Linh My); no change needed beyond that.
- Also absent from the doc: `LOOK_WB_READY_STAGES` gate, look-wb book/skills, scripted planner (no no-repeat), English `seen` (after this work).

## Unresolved questions
1. Cap of 24 vs pools: trace skills (26 glyphs) and any pool > 24 simply cycle; accept or raise per-skill cap for English? (Math fixed at 24.)
2. Per-skill `seen` is shared by all kinds of the skill: confirm one list is enough, or keep kind-qualified fingerprints in the same list (assumed here).
3. Is "in-run no-repeat" required for scripted look-wb units whose pool is smaller than the script (e.g. U1 sentence builder 12 distinct for 8 rounds)? Fallback = least-recently-seen, so allowed repeat when pool < rounds.
4. Pack rotation: `seen`-based vs `sessionNo`-based start - the `seen` route also needs pack-item fingerprints stored; owner choice (both hold no pack text).
5. Reading texts 12 -> 24 breaks the "one text per unit, units == [1..12]" assumption in `look-content-schema.test.ts:274-293` and `...natural-english.test.ts` - needs owner approval to change.
6. Kokoro venv: where does the owner have it (default `~/workspace/kokoro-venv` missing here)? Without it no new sentence can ship (coverage tests fail).
7. `.english-pack/` absent here: number of surplus pack items per slot unknown, so how urgent pack rotation is cannot be measured on this machine.
8. Not checked: `look-wb` audio generation path in detail (no `look-wb` entry in `BOOK_CONFIG`); `docs/code-standards.md` lines 50/52 claims not verified.
