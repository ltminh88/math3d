# Researcher-02: English content baseline (CEC scans merge + 30% per unit)

Date 2026-12-17. Read-only. Sources: origin/main c16fb496 worktree, `.english-pack/` local files (structure counts only), plan reports under `plans/261206-1000-question-bank-plus-50-percent/reports/`. No book text quoted. Skill activation: `tkm:help` called; task had no routable need, fell back to Read/Bash.

## 1. Inventory

Three layers feed a round: (a) public generated content (own words/patterns/sentences in `src/english/content/`, items built by `src/english/engine/item-generators.ts`; a unit's `items` stays empty); (b) pack items (local JSON, passphrase API) that fill a round when skill + kind (+ picture fill) match; (c) audio clips for public sentences.

### 1a. Pack (local, `.english-pack/pack-*.json`, measured 2026-12-17; files dated 12-08/12-09)

| pack | stages in pack | items total | items per stage (min-max, typical) |
|---|---|---|---|
| cec | 39 (stages 9-47 only) | 282 | 3-10, typical 7-8 |
| look | 44 (stages 9-52) | 259 | 1-17, typical 4-6 |
| look-wb | 21 (1-21, all) | 153 | 4-11, typical 6-8 |

Items per kind:
- cec: listen-pick-picture 79, letter-pick 73, same-initial-sound 49, match-pairs 44, listen-choose-sentence 37.
- look: order-words 50, fill-pattern 50, listen-pick-picture 41, read-and-answer 36, listen-choose-sentence 24, same-initial-sound 24, match-pairs 22, letter-pick 12.
- look-wb: order-words 28, match-pairs 27, true-false 27, listen-pick-picture 19, letter-pick 15, read-and-answer 12, fill-pattern 10, word-search 8, number-pictures 6, sentence-builder 1.

CEC pack per stage (stage: items): 9:5 10-13:8 14:7 15:6 16-19:8 20:7 21:10 22-25:8 26:7 27:3 28:8 29:7 30-31:8 32:7 33:3 34:7 35-37:8 38:6 39:5 40-41:8 42:7 43:7 44:5 45:9 46-47:7. Standard unit stage = same-initial-sound 2, listen-choose-sentence 1, letter-pick 2, listen-pick-picture 2, match-pairs 1 (=8). "Nhan biet" stages (14, 20, 26, 32) = letter-pick 4, listen 2, match 1 (=7). Thin: stage 27 (3), 33 (3), 9 (5), 39 (5), 44 (5). Stages 1-8 and 48-49 have no pack items.

LOOK pack per stage: unit "Tu moi" stages 6 (listen 3, match 2, listen-sentence 1); "Cau hoi" 5 (order 2, fill 2, listen-sentence 1); "Luyen tu" 4 (read-and-answer 3, listen-sentence 1); reviews 12-17 (order 4, fill 4, initial-sound 4, letter 0-5). Thinnest: stages 18 and 21 (1 item), 20, 23, 51 (3). Starter stage 9 has 11.

look-wb pack: scripted stages, 4-11 items; stage 20 = 11 (true-false 7, order 4), 4/10 = 10.

### 1b. Public generated content: distinct questions per stage (E8 meter, 10 runs, `reports/english-repeat-after.json`)
No public count of "items per stage" exists; the pool is generated. Meter column "distinct" is the closest baseline (no pack in the draw):
- CEC (49 stages), distinct: letter blocks 1-6 = 70-72; 7 Y-Z = 52; 8 = 77; "nhan biet" 9/14/20/26/32/38 = 32; 44 = 43; single-letter stages 10-13 = 40,55,43,43; 16-19 = 38,52,49,42; 22-25 = 40,54,42,42; 28-31 = 55,49,44,57; 34-37 = 43,53,53,53; 40-43 = 39,42,42,37; 46-47 = 42,54; reviews 15,21,27,33,39,45 = 65,66,70,64,62,63; 48-49 = 44. Total over 49 stages = 2471 (sum, includes repeats across stages).
- LOOK (52 stages): total 3129. Unit "Tu moi" 52-59, "Cau hoi" 46-47 (starter 38), "Luyen tu" 44-51, reviews 97-100, legacy 1-8 = 69-80.
- look-wb (21 stages): 58-95 per stage; total 1583.
- Rounds per run: CEC unit 8 (reviews 10), LOOK units 8 (reading 6, reviews 10), look-wb up to 10.

### 1c. CEC stage to book unit/page mapping
- Stage names come from `ENGLISH_UNITS` titles (`src/english/content/units.ts`, `cec-units-block-1..7.ts`): stages 1-8 own letter blocks (not book pages), 9-49 = book units/letters/reviews (A-D recognition, single letters A..Z, six "Review" stages, 44 W-Z recognition, 48-49 A-Z build-letters).
- Book page numbers per stage are NOT in committed docs. Local sources: `.english-pack/work/cec/p-NN.png` page scans, `lib-spec.json`, `crops/`, `coverage-cec.md` (per stage: pictures used x/y, sentence count, item kinds), `cec-offered.json` (stages 9-22 only: 4-8 offered words per stage). Mapping page -> stage must come from `lib-spec.json`/`build-cec.mjs` (unresolved, see end).
- `coverage-cec.md` shows 48 lines (a table of stage rows). In every stage read, book pictures used = all offered (no "not used"); new scans would add pages beyond those already cropped.

## 2. Exercise kinds in code (src/english)

Kind union: 16 kinds. Data-only vs code:
| kind | generated for skills | pack data enough for more items? |
|---|---|---|
| listen-pick-picture | words/topic skills | pack data only |
| match-pairs | words/topic, `en-lwb-sentence-match` | pack data only |
| order-words | patterns, `en-lwb-spell` | pack data only |
| fill-pattern | patterns | pack data only |
| letter-pick | letters/sounds, alphabet order, phonics | pack data only |
| same-initial-sound | `en-initial-sound-match`, `en-look-*` | pack data only |
| listen-choose-sentence | `en-listen-sentence`, `en-look-listen-sentence` | pack data only |
| read-and-answer | `en-look-read-answer` | pack data only |
| true-false, number-pictures, word-search, sentence-builder | workbook `en-lwb-*` | pack data only (kinds added in PR 01: #206, #195, #209, #213, accepted in `isEnglishItem`) |
| trace-letter | `en-trace-*`, `en-look-trace` | generated only (glyph tables); no pack |
| place-sticker, color-by-text, case-pair | `en-lwb-place-sticker/color-by-text/case-pair` | exist in code and contract tests; no items in any local pack today. Pack data likely enough; verify in `pack-handler`/`local-pack-validation` |

Adding public (non-pack) content needs code-side data edits (word banks, `patterns.ts`, reading texts, CEC review sentences) plus new audio clips (`tools/english-audio/generate-clips.mjs`), not a new generator. A new kind (none requested) needs engine, answer-check, renderer, fingerprint (switch is exhaustive), reward-policy review. Pack stages/kinds gate: `src/english/engine/pack-item-pick.ts` (stage <= current stage, nearest stage first, each pack item once a run).

## 3. How +50% was defined and measured

- Unit of counting: "distinct questions per stage" (fingerprint = kind + what the child sees + the correct answer, option order ignored; `englishItemFingerprint`, FNV-1a 32-bit, `src/english/engine/english-item-fingerprint.ts`). Not words, not sentences. Sentence counts only as content lever (e.g. LOOK patterns 6 to 9 per unit, reading texts 12 to 24).
- Plan `261206-1000-question-bank-plus-50-percent`: E1 meter (new, no behavior change), E2 fresh draw (64 tries vs `seen`), E3 pack rotation, E4-E7 content (LOOK patterns, LOOK reading texts, look-wb stage sentences, CEC sentences and review sentences), E8 remeasure + docs.
- Meter: `tools/practice/english-repeat-report.test.ts` with `english-repeat-run-simulator.ts`, `english-repeat-slot-pool.ts`, `english-repeat-report-table.ts`. Command: `REPEAT_REPORT=1 npx vitest run tools/practice/english-repeat-report.test.ts` writes `reports/english-repeat-after.md|.json`. Setup: seed 20261113 + stage, 10 runs per stage, game planner + game fresh draw, no pack, all answers correct. Columns: in-run, forced, seen (vs previous 5 runs), distinct, pool < rounds.
- Before/after (distinct, sum over stages; E1 baseline 18b5244f to E2 to final main 1dcdca5a): CEC 2189 to 2429 to 2471 (+13%); LOOK 2495 to 2839 to 3129 (+25%); look-wb 169 to 204 to 214 on first 3 stages (21-stage total 1583). So the earlier "+50%" was NOT reached as distinct-count growth on CEC (+13%) or LOOK (+25%); the real targets were behavioral (0 avoidable in-run repeats, <=10% seen over 5 replays), met in 122/122 and 38/122 stages. CEC seen% 43.8 to 42.5; LOOK 29.5 to 19.1; look-wb 7.1.
- Limit: the meter excludes pack items, so adding pack items would not move "distinct" unless the meter is extended with a pack mode.

### Recommendation: counting unit for "+30% per book section"
Count **distinct questions per stage (fingerprint), pack-inclusive**, per book section (= stage, i.e. unit):
1. Baseline B(stage) = distinct fingerprints in the public generator pool for that stage (meter "distinct" above) plus distinct pack items eligible for it (pack items of stage <= s per `pickPackItem`; count items of that stage as new).
2. Target = ceil(1.3 x B) per stage. Extend the meter (new file under `tools/practice/english-repeat-*.ts`, E1 style) with a `--pack` mode that loads `.english-pack/pack-*.json` locally and reports per stage before/after. It reads the pack only locally; never commit its output with sentences.
3. Report "items" per stage only as a cross-check; do not use sentences or words (a sentence of 5 words can yield 0 new questions for a skill with a small slot pool).
4. Stages with small slot pools (CEC "nhan biet" 32 distinct, letter stages 37-57) need content in the limiting slot, not just more items: +30% there is 10-17 new distinct questions each.
5. Exclude from the +30% rule stages whose limit is book vocabulary (4-8 words) and report them explicitly (E8 did the same).

## 4. Process facts a plan must respect

Builders and tools (all local, git-ignored `.english-pack/`):
- `work/build-cec-src.mjs`, `build-look-src.mjs`; `work/scripts/build-cec.mjs`, `build-look.mjs`, `build-look-wb-src.ts`, `write-coverage.mjs`, `crop-lib.mjs`/`crop_lib.py`/`find_tiles.py`, `pack-dsl.mjs`, `look-wb-dsl.ts`, `check-own-rules.ts`, `check-look-wb-own-rules.ts`, `overlap-detail.ts`, `leak-detail*.ts`. Pipeline: scan page -> crop -> `cec-src.json` (copy of pack) -> `pack-cec.json`; `cec-offered.json` lists offered words per stage (9-22). Rebuilt files carry `fix-r1/r2` fixes. Public tools in repo: `tools/english-pack/` (`build-pack.mjs`, `check-overlap.mjs`, `emit-pack-function.mjs`, `pack-leak-scan.ts`, `local-pack-validation.ts`, `sentence-overlap.ts`).
- Backup: `.english-pack/` has no off-machine backup yet (open note in roadmap). A deploy from a machine without it falls back to "packs: none" and serves 503.
- Deploy: `npx vite build --outDir .preview/deploy --emptyOutDir` -> `npm run pack:emit` (runs `pack:check-overlap` for cec, look, look-wb; then emit + leak scan; check the line "packs: cec, look, look-wb") -> `npx vercel@65.9.0 deploy .preview/deploy --prod --yes --project mathgame`. Preview first, then prod only on the owner's "deploy di" (plan 261207 phases 07-08). Passphrase is env `ENGLISH_PACK_PASSPHRASE` on Vercel (never in repo, never read by agents). Verify 401 on wrong passphrase.
- Guards: `tools/english-pack/pack-leak-scan.ts` (+ tests), `sentence-overlap` gate (3 consecutive words overlap with own content blocks emit; fix own sentence, not the gate), `src/english/english-pack-contract*.test.ts` (shape and per-kind contract), `local-pack-validation.test.ts`, `pack-handler*.test.ts`, `emitted-pack-function.test.ts`, `src/english/engine/pack-item-pick*.test.ts`. Public-content pins: `tools/english-audio/collect-items.test.ts` (count thresholds, e.g. patternTexts >= 63, reviewTexts >= 18, `:57` total sentence count changes when sentences are added), `speakable-texts-coverage.test.ts` and `audio-coverage.test.ts` (every public sentence needs a clip), `src/english/engine/items/fill-pattern-golden.test.ts` (golden), `english-skill-entries.test.ts` (catalog order append-only), `english-item-fingerprint*.test.ts`.
- Copyright rule (docs/code-standards.md, plan 261207 hard rules): public repo; no book text, sentence, picture in any tracked file (plans, reports, code, tests, commits, PRs, issues). Pack content stays under `.english-pack/` (`git check-ignore` first; never `git add`). Plans/reports record counts and structure only. Skip scanned pages that carry a child's name, phone or handwriting (cover pages). Own sentences must not copy 3 consecutive words of pack sentences.
- Pack runtime facts: `items` part returns every sentence of the whole book; a pack item fills any slot of matching skill+kind at any stage >= its own; pack never joins daily practice; no audio for pack items (browser speech). Budget: items < 1 MB target (4.5 MB ceiling), images per stage < 300 KB, function < 10 MB (45 MB ceiling); current disk size: pack-cec 1.6 MB, look 1.1 MB, look-wb 0.9 MB (images included).
- Muse workflow: English content PRs follow `plans/261206-1000-question-bank-plus-50-percent/english-content-pr-recipe.md` (red test first, content tests, clips via Kokoro venv rebuilt at `/tmp/kk-venv`, coverage tests, E1 meter before/after in PR body, independent reviewer). Reviewer pushes as ltminh88; merge by full sha.

## Open questions / not verified
1. Mapping of the new scanned pages to CEC stages: no committed doc; need `.english-pack/work/cec/lib-spec.json` and `build-cec.mjs` (not opened for lack of budget). Likely candidates: stages 48-49 and any stage missing from `pack-cec.json` (1-8, 48, 49 are not in the pack; 9-47 are).
2. `cec-offered.json` covers only stages 9-22 (what "offered" means for later stages is unknown; maybe built later in `look-offered.json`-style).
3. Whether place-sticker, color-by-text, case-pair items exist in any pack: none found in the three local packs (check `fix-r*` and `look-wb/` dirs for staged items).
4. Public-content item counts per stage were not measured directly; "distinct" from the meter was used. A pack-inclusive meter does not exist yet.
5. Whether the 30% target should apply to pack items only (what the scans add) or to pack + public generated pool; the owner should decide before the plan fixes a number per stage.
6. Pack file dates (12-08/12-09) are older than the prod deploy and `fix-r2`; confirm packs match prod before computing baselines.
