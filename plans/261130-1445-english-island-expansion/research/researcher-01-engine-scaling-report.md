# Engine scaling report: English Island 8 -> ~41-48 stages

Preflight: tkm:help run (returned generic router, no research skill needed); codebase-only research via Bash. All paths under src/. Did not open "English /". ~10 tool calls.

## 1. Where stages/rounds/units live

- EnglishBook descriptor: english/english-books.ts:19-29 (`stages`, `rounds`, `stageNames`, `unitForStage`, `skillIds`, `packKey`). Literals `stages: 8, rounds: 8` at :71-72 (cec) and :83-84 (look). Name arrays CEC_STAGE_NAMES :32, LOOK_STAGE_NAMES :38 (8 hard-listed names). `englishBookHasWords` loops 1..book.stages :56.
- Units: english/content/units.ts:45 `ENGLISH_UNITS` (8 units, letter blocks; stage 8 = A-Z review), `unitForStage` :127 throws outside 1-8, `unitForSkill` :138 (home stage = earliest unit teaching skill). Look: english/content/look/look-units.ts:83 `LOOK_UNITS` (8), `lookUnitForStage` :161, `lookUnitForSkill` :172, `LOOK_SKILL_WORDS` :43.
- EnglishUnit = {id, stage, title, skillIds, words, items} (english-types.ts:160). A unit is a skill-pool + word list, rounds are generated, not authored.
- Planner: engine/item-planner.ts:46 `createItemPlanner`; `kindsForSkill` :11 maps skill-id PREFIX -> kinds (en-letters/sounds -> letter-pick; en-words/topic -> listen-pick-picture/match-pairs; en-look-*-pattern -> order-words/fill-pattern; en-look-phonics-* -> letter-pick). New kinds must be added here. Weakest-first by Leitner box over unit.skillIds; no spaced review of OTHER stages.
- Generators: engine/item-generators.ts (294 lines; `generateItem` switch ~:283; phonics pools keyed by `unit.stage` :59-60 -> stage-number-coupled, must move to unit id/skill).
- Run: ui/english/english-run.ts:54 `export const ENGLISH_ROUNDS = 8` used at :81,:166,:171,:202,:214,:228 (ignores `book.rounds`!). `book.unitForStage(port.stage)` :99. Round: ui/english/english-run-round.ts (:52-61 pack item joins if skill+kind match, else generateItem).
- Scene: levels/shared/english-level-scene.ts:97 stage name from `book.stageNames[stage-1]`, :127 test hook total `kit.book.rounds`, :150 stageLine uses `ctx.definition.stages`. Shared by island+look.
- Island: levels/island/index.ts:5-14 `rounds: ISLAND_ROUNDS, stages: ISLAND_STAGES` from levels/island/island-stage-plan.ts:6,9 (8, 8) plus duplicate `ISLAND_STAGE_NAMES` :12 and `islandStageName` :24 (DRY violation with english-books). Look: levels/look/index.ts (same shape; not read in detail).
- Hard-coded "/8" strings: levels/island/island-strings.ts:13 `'Chặng {n}/8 · Chữ {block}'`, :29 `'Stage {n}/8 · Letters {block}'`; comments in island-celebration.ts:18, island-panel.ts:36, look-panel.ts:36. Look strings likely same (check look-strings).
- Home stage cards: ui/english/english-home-stage-cards.ts:25-27 iterates `book.stageNames` (one card per stage; 41-48 cards need grouping/scroll; also english-home.css).
- Result stars: levels/island/island-result.ts:9, look-result.ts:9: 3 stars >=90%, 2 >=70%, 1 on completion, 0 otherwise. `completed` requires roundsPlayed === ENGLISH_ROUNDS (english-run.ts:228). Stage gate today = previous stage >=1 star (levels/shared/level-stages.ts:17-22).
- Pack contract: english/english-pack-contract.ts:16 `ENGLISH_PACK_STAGES = [1..8]` (hard 8).
- Generic stage consumers (already count-agnostic): levels/shared/level-stages.ts, level-gates.ts:82-87, level-host-ports.ts:51-59, level-registry.ts:34, ui/map-overlay.ts:97-104 (renders one replay button per stage, 41 buttons = layout problem), ui/quest-stage-line.ts:18.

## 2. Progress storage / migration

- Stored as `levelProgress[levelId].stageStars: number[]` sparse, index = stage-1, values 0-3. Stage count is NOT stored; always taken from `LevelDefinition.stages` (level-stages.ts:7). Invariant `stageStars[0] === stars` (store/progress-repository.ts:134-162; merged by max per index :156-162; code-standards.md:34-35). First-completion bonus only on stage-1 completedAt; stage 2+ record own slot only.
- **Hard caps at 8 (will REJECT growth):**
  - store/delta-validation.ts:47 `l.stageStars.length > 8` (runtime write validation; every new run commit with stage>8 fails).
  - store/save-code-v4-payload.ts:32 `MAX_STAGE_STARS = 8` (check :66) and store/save-code-v5-payload.ts:27 (check :45) -> decode returns false = whole code import fails. v6 (save-code-v6-payload.ts) reuses v5 path (assumed, not verified).
  - session-recorder.ts:145 builds `Array.from({length: stage})` (fine).
- Codes: codec writes `t` = {levelId: stars[]}. Raising cap to 64 in all three places is backward-safe for old codes; NEW codes with >8 entries fail on OLD app builds (acceptable, forward-compat only; old devices simply must update). No version bump strictly needed, since field shape unchanged; bumping optional.
- What breaks at ~41: (a) 3 caps above; (b) ENGLISH_ROUNDS/ISLAND_* literals; (c) unit tables throw; (d) "/8" strings; (e) map-overlay/quest chain/home cards UI sizing; (f) ENGLISH_PACK_STAGES; (g) test-debug-hook `seedStageProgress` (levels/shared/test-debug-hook.ts:57,114) fine but e2e fixtures assume 8.
- Migration options (old stage N -> new index):
  1. **Append (recommended for CEC)**: keep old 8 stages as stages 1-8 (letters/phonics foundation), append 35 units + 6 reviews as stages 9-49. Zero data migration, stars + codes unchanged, gate logic unchanged. Cost: unit order starts with alphabet block, which is pedagogically fine.
  2. **Remap**: old N -> list of new stages; copy star to every covered new stage, write once. Needs a "migrated" marker; there is none (no per-level schema version; `migrateLevelProgress` save-migrations.ts:101-109 only repairs stage 1). Distinguishing old-8 array from new play is ambiguous without a marker => needs IDB/schema bump (save-schema.ts, idb-database.ts) + save-code field. High risk, only do if option 1 unacceptable (Look: old stages Starter,U1-2..U11-12,Review do map naturally to unit groups, so remap is plausible there; a lazy alternative is also "append" with stages renamed).
  3. Keep 8 "chapters" and add sub-stage array per chapter: new storage shape; most invasive.
- Gate by stars: already "prev stage >=1 star". To require e.g. >=2 stars change `stageStatus` (level-stages.ts:17) per book (add `unlockStars` to descriptor); but old saves with 1-star progress would then lock later stages -> grandfather rule needed (treat existing stars>=1 stages as open, or apply threshold only to stages > legacy count).
- Spaced review of old stages: store has `sk:{skillId}` Leitner stats (item-planner.ts:49-51). Cheapest: planner pool = unit.skillIds + N weakest skills from earlier stages' skillIds (`unitForSkill` already gives home stage). No new storage.

## 3. Item kinds: steps to add one end to end

Union: english-types.ts:63 `EnglishItemKind` (5 kinds) + `EnglishItem` :145. Touch points (grep'd, each has an exhaustive switch):
1. english-types.ts: kind literal + interface + add to `EnglishItem`.
2. engine/item-planner.ts `kindsForSkill` :11 (new skill-id prefixes or kinds per skill).
3. engine/item-generators.ts `generateItem` switch ~:283 (+ per-kind generator, tier rules; file at 294 lines already > 200 limit: split).
4. engine/answer-check.ts: `EnglishAttempt` :7, `checkAnswer` :20, `EnglishExpected` :62, `expectedOf` :69.
5. engine/english-wrong-feedback.ts:19 (switch).
6. english-pack-contract.ts:48-78 validator `switch (v.kind)` (add case; also `ENGLISH_PACK_STAGES` :16).
7. ui/english/english-widget-mount.ts:31,:52,:79 (widget mount switches) + new widget file (pattern: letter-choice.ts, fill-choice.ts, picture-choice-grid.ts, tap-pair-matcher.ts, word-tile-order.ts) + english-widgets.css + english-widget-layout.ts.
8. ui/english/english-run-round.ts:108,:129 (kind-specific tweaks: speech, helpOnce).
9. Test hook: ui/english/english-test-hook.ts (expected shape per kind) + vitest cases in item-generators.test.ts, answer-check.test.ts, english-pack-contract.test.ts; e2e via hook.
10. Daily practice item: ui/english/english-daily-item.ts (daily reuses kinds; check it handles unknown kinds).
- Reusable pointer code for tracing: ui/english/pair-link-lines.ts :157-187 does document-level `pointerdown/pointermove/pointerup` drag (SVG overlay line). Also ui/keyboard-joystick.ts:102-107 and ui/kit/clock-setter.ts:148-157 use `setPointerCapture` (best pattern for finger drag, works on iPad). **No existing canvas 2D / stroke-recording code** (grep for getContext('2d') in ui/: none in ui/english; `<canvas>` only for world/map/minimap). Finger tracing = new widget: SVG or canvas overlay, `touch-action:none`, pointer events with capture, sample points, compare to letter path polyline (glyph path data not in repo; need stroke templates per letter, 26x2 cases or tolerance on coverage of a rendered glyph mask). Answer check = coverage + stroke-order tolerance (pure function, testable).
- New kinds for "listen->choose sentence" and "read text->answer" are structurally listen-pick-picture/fill-pattern variants (choices of strings): cheap. "Same initial sound pictures" = multi-select variant of picture grid or reuse `match-pairs`-like; needs phonics pool (generator already has `phonicsInitialPool`).
- Audio: speaker is TTS (english-speaker.ts, english-run-speech.ts, content/audio-map.ts); sentence/text listening needs sentence audio or TTS of sentences.

## 4. Book pack client

- ui/english/pack-unlock-dialog.ts holds passphrase; english/pack/pack-client.ts:31 `fetchEnglishPack(passphrase, {part, stage, book})` POSTs JSON {passphrase, part ('items' default), stage?, book?} to `ENGLISH_PACK_ENDPOINT = '/api/english-pack'` (contract :10); maps 401->bad-passphrase, 503/other->pack-unavailable, network->offline, non-validating body->malformed; accepts `{ok,pack}` or a bare pack. Passphrase only in body, `cache: 'no-store'`. pack-storage.ts (131 lines) keeps it in IndexedDB under book.packKey ('current' cec, 'look').
- Server side NOT built: `api/` does not exist. plans/261126-0700-english-island/phase-04-book-pack-function-deploy.md (status pending, owner reviewer only): needs tools/english-pack/{pack-handler.ts,build-pack.mjs,emit-pack-function.mjs,check-overlap.mjs}, `public/vercel.json` rewrite `/((?!api/).*)`, `vite.config.ts` `navigateFallbackDenylist: [/^\/api\//]`, env `ENGLISH_PACK_PASSPHRASE` (author sets), per-stage image parts (<4.5MB per response, Hobby), deploy command with emit step before `vercel deploy .preview/deploy --prod`. Step 1 mandatory: preview-deploy dummy pack + 5 curl checks (401/403 wrong, 200 right, source not served at /api/english-pack.mjs, SPA routes fine, function in deploy log); fallback = Build Output API v3 `--prebuilt` (vercel.json ignored there => duplication). Research 02 ranks: A zero-config `api/english-pack.mjs` > B Build Output API > C Blob store. Several Vercel claims there are [MEMORY]/unverified (api/ file source exposure, preset risk).
- Still missing for expansion: pack `part`/`stage` params assume stages 1-8 (`ENGLISH_PACK_STAGES`) -> per-stage packs for 41-48 stages: change to unit-id/stage up to N or pack-per-book. Overlap check vs repo sentences. Whole server side, passphrase set, curl verification. New item kinds (tracing, text) must be accepted by `isEnglishPack`.
- Pack items join a round only if skillId+kind match planned round (english-run-round.ts:52).

## 5. Daily practice + stickers

- learning/daily-planner.ts:74 `isEnglishKey` = skill entry family 'english'; :80 Look check via `LOOK_SKILL_IDS`; :162-164 caps english picks at `DAILY_ENGLISH_MAX`. Keys are `sk:<skillId>`; daily is independent of stage count, only of skill ids.
- learning/sticker-book.ts:4-5,:141-142 pages `english: ENGLISH_SKILL_IDS` (41), `'english-look': LOOK_SKILL_IDS` (29); sticker count = skill count, not stage count. Header "x/8" comment at :170 is a generic topic page count.
- Effect: **if stages reuse existing skill ids (unit.skillIds from the ~70 existing), nothing changes.** Per-unit new skill ids (e.g. `en-cec-u1..35`) would: extend `EnglishSkillId` union, `ENGLISH_SKILL_IDS`, sticker pages (grow big; paging), daily pool dilution (cap DAILY_ENGLISH_MAX means more skills = less coverage per skill), pack validator (skill ids), save-code skill stats (`save-code-v3-skills.ts`, `v5-skills-lenient` accept unknown ids? lenient decode exists; strict v3 may not). Look already has per-unit `en-look-uN-words/pattern` ids; CEC stays topic/letter-based. Recommend: keep skill ids unchanged for CEC, map unit -> existing skills; add few new ids only for new kinds (tracing, phonics-initial).

## Risks
- Caps at 8 in 3 files (runtime delta validation silently rejects stage>8 commits => stars not saved; highest-priority bug-in-waiting).
- ENGLISH_ROUNDS literal ignores book.rounds; island/look duplicate stage constants (drift).
- Remap migration has no marker; wrong remap can lock children out or erase stars. Append avoids it.
- 41-48 stages in map-overlay replay buttons, home cards, quest stage line: UI density/iPad layout.
- Finger tracing: no glyph/stroke data, no canvas code; accuracy tuning, palm rejection, kid motor tolerance; needs real iPad test.
- Content volume: 35+ units of authored content derived from copyrighted books; only reviewer may open `English /`; Muses write nothing from it (repo rule).
- Pack function unverified on Vercel; large pack for ~45 stages (images) near 4.5MB per response.
- Safety-critical per dev rules: save-code/schema/delta-validation changes => full test run.

## Unresolved questions
1. Append (old 8 stages first) vs remap for CEC and Look? Who accepts the pedagogical ordering?
2. Gate threshold: still >=1 star, or >=2? Grandfather existing 1-star progress?
3. Rounds per stage stay 8? (review/text stages may need different counts => per-stage rounds.)
4. New skill ids per unit, or reuse? (affects stickers/daily/pack validator/save skill stats.)
5. Spaced review: dedicated review stages only, or injected old-skill rounds in every stage (planner change)?
6. Does v6 save-code reuse v5 decodeStageStars (not verified), and does save-code-v3-skills reject unknown skill ids?
7. Tracing: letter stroke templates source (hand-authored SVG paths vs font outline mask)? iPad-only or mouse too?
8. Is the pack function in scope of this expansion, or ship own-content only first?
9. Look strings file (levels/look/*strings) not read: confirm "/8" hard-codes there.
