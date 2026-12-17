# Scout 01 — English island code map (origin/main c16fb496)

Read-only scout of `.takumi/state/reviewer/review-wt` (detached at origin/main). Paths relative to repo root.

**Key fact:** CEC = 49 stages (1–8 letter blocks, 9–49 book units + reviews). `ISLAND_STAGES = 49`
(`src/levels/island/island-stage-plan.ts`). New units append past 49; `MAX_STAGES = 64`
(`src/store/stage-limits.ts`) caps stageStars.

## 1. Pack schema, loader, gate, server, stage registration
- `src/english/english-books.ts` (103) — `EnglishBook` per book (cec, look, look-wb); `stages = ENGLISH_UNITS.length`; `roundsFor = unit.rounds ?? 8`; `packKey` ('current' for CEC); stage names from unit titles.
- `src/english/content/units.ts` (135) — `ENGLISH_UNITS`: stages 1–8 inline + spread of 7 CEC blocks. Stage id = 1-based position.
- `src/english/content/cec-units-block-1.ts` … `-7.ts` (73–97 each) — stages 9–49 via `cecUnit(stage, title, skillIds, words)` (rounds 10, optional review kind).
- `src/english/content/cec-unit-helpers.ts` — `cecUnit`, `unitWords`, `topicWords`.
- `src/levels/island/island-stage-plan.ts` — `ISLAND_STAGES` 49, `ISLAND_BLOCK_STARTS` [1,9,16,22,28,34,40,46], `ISLAND_LEGACY_STAGES` 8, `ISLAND_UNLOCK_STARS` 2. New pages need a new block start.
- `src/ui/map-stage-list.ts`, `src/ui/english/english-home-stage-cards.ts` — card grouping by block starts.
- `src/levels/shared/level-stages.ts`, `stage-progress-for.ts`, `stage-blocks.ts` — stage-open gate, block grouping.
- `src/levels/shared/english-level-scene.ts` (199) — shared level scene (look, look-wb too).
- `src/english/english-pack-contract.ts` (199) — `POST /api/english-pack` shape, `isEnglishPack()`, `no-store`, checks `stage <= book.stages`; per-kind checks in `english-pack-shape-checks.ts`.
- `src/english/pack/pack-client.ts`, `pack-storage.ts` (167, IndexedDB one key per book), `fetch-all-pack-images.ts`, `resolve-pack-images.ts`.
- `src/ui/english/pack-unlock-dialog.ts`, `english-run-pack.ts` (+ `english-run-pack-image-walk.ts`).
- `tools/english-pack/pack-handler.ts` (139) — server handler: timing-safe passphrase, `bookStages` bound, parts items|images.
- `tools/english-pack/emit-pack-function.mjs`, `render-pack-function.ts` — emit `api/english-pack.mjs` into `.preview/deploy` (never committed).
- `tools/english-pack/build-pack.mjs` (`npm run pack:build`), `local-pack-files.ts` (git-ignored `.english-pack/pack-<book>.json`, keys "1".."N"), `local-pack-validation.ts`.
- `tools/english-pack/check-overlap.mjs`, `sentence-overlap.ts` (`npm run pack:check-overlap`: own sentence must not equal a pack sentence), `pack-leak-scan.ts`, `dummy-pack.ts`, `pack-card-labels.ts`.
- `src/english/fixtures/synthetic-pack.ts` — test fixture.
- Hard-coded book ids / stage maps: `BOOKS` (pack-handler.ts), `PACK_BOOKS` (local-pack-files.ts), `PackBookId`.

## 2. Exercise kinds
- Types: `src/english/english-item-types.ts` (listen-pick-picture, match-pairs, order-words, fill-pattern, letter-pick, trace-letter, listen-choose-sentence, read-and-answer, same-initial-sound); `english-workbook-item-types.ts` (word-search, sentence-builder, place-sticker, true-false, number-pictures, color-by-text, case-pair).
- `src/english/engine/kinds-for-skill.ts`, `item-generators.ts` (`generateItem`), `item-planner.ts` (196, Leitner + spaced review `floor(rounds/4)`), `scripted-planner.ts` (look-wb).
- `src/english/engine/items/` — one generator per kind.
- Answer check: `answer-check.ts`, `answer-expected.ts`. Renderers: `src/ui/english/*` (widget mount, choice grids, boards, trace pad, pair links, word tiles).
- Pack-driven: a pack item fills a round when skill + kind (+ picture fill, + true-false layout) match the slot; `source:'pack'`. Pack-validated kinds: listen-pick-picture, match-pairs, order-words, fill-pattern (picture), word-search, sentence-builder, place-sticker, true-false, number-pictures, color-by-text, case-pair.
- Own-content only (not pack): letter-pick, trace-letter, same-initial-sound (unit words + banks in `src/english/content/`: word-bank*, patterns, topics, cec-letter-sentences, cec-review-sentences).

## 3. Rounds and variety
- Rounds/run: `unit.rounds ?? 8` (CEC 8 for 1–8, 10 from 9). ≤2 tracing rounds/run. Spaced review from stage 9.
- Seed: `src/learning/run-start-seed.ts`. Anti-repeat: `fresh-english-item.ts` (64 tries) + `english-item-fingerprint.ts`.
- `src/english/engine/pack-item-pick.ts` (73): nearest-stage unseen, else least recently seen; once per run; never a later stage.
- `src/ui/english/english-run-round.ts` (200, AT LIMIT) — `mergeAvoid(stat.seen, lastRun.previous, shown)`; `src/learning/last-run-items.ts` (126).
- Daily English ≤2 items, never pack.

## 4. Tests and tools
- Content: `content-schema.test.ts`, `cec-1b-content.test.ts`, look/look-wb schema tests, `english-books.test.ts`, `english-skill-entries.test.ts` (append-only catalog).
- Pack: `english-pack-contract*.test.ts`, `pack/*.test.ts`, `english-run-pack*.test.ts`, `pack-item-pick*.test.ts`, `tools/english-pack/*.test.ts`.
- Golden: `fill-pattern-golden.test.ts` (changed pattern bank re-pins), picture-fill tests.
- Anti-repeat: fresh-item, planner, last-run, reentry tests.
- Meters (`tools/practice/`): `english-repeat-report.test.ts` (`REPEAT_REPORT=1` whole-book report; fails if a stage repeats in a run when pools allow fresh), `english-repeat-slot-pool.ts`, `last-run-overlap-guard.test.ts`, `level-stage-replay.test.ts`.
- Audio: `tools/english-audio/collect-items.ts`, `generate-clips.mjs` (452), `audio-coverage.test.ts`, `speakable-texts-coverage.test.ts` — every new sentence needs a clip.
- E2E: `english-pack-unlock`, `english-stage-map`, `english-1b-units-playthrough`, `english-2b-look-playthrough`, look-wb specs, kinds specs, `level-last-run-record`, `full-chain-stages.ts`, `quest-chain-stages.spec.ts`, `stage-migration.spec.ts` (stage-count pins).

## 5. Docs
- `docs/code-standards.md` — "English (three books, two modes)", "Adding an English sentence", "Item variety (anti-repeat)".
- `docs/system-architecture.md` — "English layer". `docs/deployment-guide.md` — audio clips + book pack.
- Precedent plans: `plans/261206-1000-question-bank-plus-50-percent/` (english-content-pr-recipe.md, phase-e1..e8), `plans/261207-2100-english-book-pack-build/`, `plans/261207-2230-no-repeat-from-last-run/phase-03-english-runs.md`, `plans/261130-1445-english-island-expansion/phase-01b-cec-per-unit-content.md`.

## 6. 200-line hotspots
- Over: `english-run-round.ts` 200, `color-by-text-board.ts` 200, `svg-pictures.ts` 203, `look-svg-pictures.ts` 232, `trace-stroke-geometry.ts` 208, generated audio maps, `generate-clips.mjs` 452.
- Near (190–199): `last-run-overlap-table.ts`, `place-sticker-board.ts`, `english-strings.ts`, `english-level-scene.ts`, `english-pack-contract.ts`, `pair-link-lines.ts`, `item-planner.ts`, `english-speaker.ts`, `trace-letter-feed.ts`, `read-answer-item.ts`, `repeat-run-simulators.ts`, `trace-glyphs-lower.ts`, `english-run.ts`, `english-repeat-report-table.ts`.
- Room: `units.ts` 135, cec blocks 73–97, `pack-handler.ts` 139, `pack-storage.ts` 167.

## Open points
- "30% per unit" has no stored count: CEC units carry no `items`; counts come from word lists, pattern banks and the pack. Pack items rotate in, never raise per-run count. The meter's slot pools measure distinct questions → natural counting unit.
- Stage 50+: `ISLAND_STAGES`, `ISLAND_BLOCK_STARTS`, new block file in units.ts, handler `bookStages` (from ENGLISH_BOOKS), pack keys "50"+, and the `MAX_STAGES = 64` cap (stage-progress storage).
