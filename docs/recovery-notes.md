# Recovery notes (math3d, ex "Math AI Game 3D – Vương Quốc Cửu Chương")

The source of the original game (https://math.aigame3d.com) was lost. Only the production
bundle survived. This repo rebuilt it as typed, modular TypeScript on three r180 with
pixel/behavior parity to the live site, then renamed it to **math3d** (guide NPC Milo → **VLM**).
Plan: `plans/261018-1917-recover-and-continue-math-game/` (phases 01-09).

## What was recovered

| Input (committed) | Output |
|---|---|
| `recovered/original/` – prod `index.html`, `index-CO4MPNqj.js`, `index-D1ngBGok.css`, favicon | reference oracle, served locally by the parity tools |
| `recovered/formatted/game-app-section.js` (≈2.5k lines app code) + `three-section.js` (vendored three r180) | `src/config`, `src/save`, `src/game`, `src/quiz`, `src/audio`, `src/i18n/legacy-*`, `src/world`, `src/map`, `src/ui`, `src/webmcp` |
| `recovered/formatted/game-styles.css` | `src/styles/game/NN-*.css` (split once from it; the split files have been edited directly since, so they no longer match it byte for byte) |

`src/legacy/**` (the intermediate unminified chunks and shims) is gone since f3931c9; the app
imports the typed modules directly. Since phase 12 progress lives in IndexedDB (`math3d`) and
settings in `math3d.settings`; the original keys (`aigame3d_*`, save format v1) are only read
once to migrate and are never written again (see "Progress storage and save codes" below).

## Tooling pipeline (`tools/recovery/`)

1. `strip-three.ts` + `strip-three-id-map.ts` – replace the minified vendored three with named
   imports from npm `three@0.180.0`; every minified id is verified by a marker string.
2. `unminify-app.sh` (`npm run recover:legacy`) – wakaru `--level minimal` (syntax only, keeps
   identifiers), Biome format, `split-legacy-chunks.ts` by inventory line ranges.
3. `apply-rename-map.ts` – reviewed rename maps applied with ts-morph's scope-safe rename
   (never text/regex renames). Then modules were moved to TS one group at a time (phases 03-08),
   each swap gated by the parity suite.
4. The CSS split (sha256 concat check) that produced `src/styles/game/NN-*.css` from
   `recovered/formatted/game-styles.css`; the splitter is gone now that the split files are
   edited directly and no longer match the recovered stylesheet byte for byte.
5. `golden/` – runs the ORIGINAL pure functions (save parse, quiz picker, hints, xp, i18n corpus,
   map hit test, …) and writes `tests/parity/golden/*.json`;
   `node tools/recovery/golden/generate-golden-traces.mjs --check` must stay byte-identical.
   Vitest asserts the recovered modules equal these traces (rename applied to expected strings).

## Parity method

- `tools/recovery/capture-live-baselines.mjs` drives seeded, clock-controlled scenarios
  (`tests/parity/scenarios/parity-scenarios.ts`, 10 scenarios × projects `desktop-chromium`
  1280×720 and `mobile-pixel` 412×839, dpr 1) in Chromium with SwiftShader WebGL.
- Determinism: `capture-parity-hooks.js` (mulberry32 `Math.random`, silent AudioContext that
  records synth calls, GL draw-call counters, localStorage write log) and
  `capture-parity-virtual-clock.js` (virtual `performance.now`/`Date`/timers/rAF, CSS animations
  seeked to virtual time; frames advance only via `__parityStep`).
- Per shot: canvas PNG, DOM-overlay PNG, shot JSON (DOM html, computed-style hash, storage, GL
  calls/triangles), per-scenario trace JSON, scene-graph dumps (`window.__parity`, test-mode build).
- Gates (`capture-baseline-compare.mjs`): canvas PNG + all JSON exact; DOM PNGs exact except the
  shots listed in `tests/parity/parity-shot-tolerances.json` (measured raster noise; noisy shots
  pass only when their shot JSON is byte-exact).
- Fonts: the harness serves any Google Fonts request from `tools/recovery/fonts-snapshot/`
  (pinned CSS + woff2), then waits for the used faces. Since the self-hosted switch the app makes
  no Google request; the route stays for the archived live/oracle runs.
- Baselines are machine-specific (Mac + Chromium 156 SwiftShader). Never compare across machines.

### Baseline sets

| Set | Source | Use |
|---|---|---|
| `tests/parity/baselines/live/**` + `oracle-scene/**` | live site / original bundle, 2026-10-19 | archived proof of the recovered-r180 parity; `npm run test:parity:live` is valid only at tag `recovered-r180` |
| `tests/parity/baselines/local/**` | renamed, self-hosted-font build on three r186 with the retuned lighting (`npm run parity:baselines`, phase 10) | current gate: `npm run test:parity` |

After the rename, `walk-to-bridge` and `tap-to-milo` wait 40 frames (was 30) after Play so
their first shot lands after the 600 ms area-badge `arrive` keyframe: its start frame raced by
one frame run to run (transform scale 1.00113 vs 1 on `#area-label`).

Regenerate local baselines only for an intended visual change, on the same Mac, and say why in
the commit. Check determinism after regenerating:
`node tools/recovery/capture-live-baselines.mjs --origin local` (twice, must be 0 diffs).

CI (`.github/workflows/ci.yml`, job `parity`) does not use the committed baselines: on one
runner it renders the base commit and the head commit (`mobile-pixel`, 3 scenario shards) with
the head tooling and requires them to be equal. PR label `parity-change` skips it.

## Tags

| Tag | Commit | Meaning |
|---|---|---|
| `recovery-p03` … `recovery-p08` | per phase | module groups recovered (rollback points) |
| `recovered-r180` | 1291325 | full recovery, original names, author-signed parity vs live |
| `renamed-math3d` | end of phase 09 | rename + self-hosted fonts + local baselines + CI parity |
| `recovery-p10` | end of phase 10 | three 0.186.1, Clock->Timer, PCFShadowMap, lighting retuned to the r180 look (author-approved), local baselines regenerated |

## Preserved quirks (kept for parity, fix only knowingly in phase 12+)

- Fixed in phase 12: the original reload kept only the first 30 `questionStats` entries and 30
  review ids. `parseSave` still does that by default (golden-exact, "legacy v1 compatibility"
  tests); migration and save codes read with `{ cap: false }`. Version ≠ 1 still means defaults.
- Losing window focus while playing opens the settings dialog (`keyboard-joystick.ts`,
  `settings-dialog.ts`).
- The forest region never counts in the scatter exclusion test (`world-scatter-exclusion.ts`).
- Mountains near the river axis are skipped after their random draws, so the RNG order still
  consumes them (`sky-decor-clouds-mountains.ts`). Never reorder `Math.random` calls in world code.
  three itself draws 4 `Math.random` per object UUID, so a three bump that creates extra objects
  shifts the seeded parity stream (r186: the first playthrough quiz question changed).
- Map screen layer inherits the fill style of the previous draw (`map-render-screen-layer.ts`).
- VI→EN DOM translator: plain-object table looked up through the prototype chain; the three
  "viên đá" patterns never match because an earlier rule already rewrote them
  (`legacy-translator.ts`, `legacy-translations-en.ts`).
- World text signs need Baloo 2 loaded before the world is built (`world-text-sign.ts`).
- Reset calls `setBridge(0)` without clearing bridge obstacles; `onFrame` UI work runs every 2nd
  frame (see `research/researcher-01-recovered-code-inventory.md`).

## Rename and fonts (phase 09, after sign-off)

- Rename: i18n strings (vi + EN translator table), `<title>`/meta, PWA manifest, favicon title,
  `src/ui/milo-dialog.ts` → `guide-dialog.ts`. Internal ids (`milo` world field, DOM ids, CSS
  classes, storage keys, scenario names such as `tap-to-milo`) are unchanged on purpose.
- Fonts: Google Fonts `<link>` replaced by `src/styles/fonts.css` (fontsource 5.3.0 woff2,
  latin + vietnamese, same weights as the old Google request: Baloo 2 600/700/800, Nunito
  500-900, so unweighted text still resolves to Nunito 500). Glyph outlines differ slightly from
  Google's build (DOM text raster shifts by a few pixels); canvas and layout JSON are unaffected.

## Progress storage and save codes (phase 12)

- Store: `src/store/**` (IndexedDB `math3d`, memory fallback when IndexedDB is unavailable, with
  a toast). Boot builds the shell and world and hides the loading card synchronously as before,
  then `src/ui/store-boot.ts` opens the store, imports the legacy save once and re-renders
  world + HUD (a few ms later). `<html data-boot>` is `store` until then and `ready` after; the
  parity runner and e2e wait for it. The HUD skips rewriting unchanged icon markup: re-inserting
  icons under the glass (backdrop-filter) buttons changes their raster.
- Parity clock: `__parityFlush` adopts new CSS animations synchronously, so an entrance
  animation (dialog `pop`) always starts at the interaction's virtual time instead of sometimes
  finishing in real time first (phase 12 saw `menus--book-welcome` flip between the two).
- Legacy import (`legacy-save-import.ts`): `aigame3d_multiplication_save` v1 -> a new guest
  profile in one transaction with the marker `meta.legacyImport`. Mapping: avatar ->
  `Profile.avatarId`; xp/coins -> wallet; bridge/questAccepted/questComplete ->
  `LevelProgress{levelId:'bridge', progress, acceptedAt, completedAt, stars}`; table/combo/started
  -> `meta game:<profileId>`; `questionStats m{a}_{b}` -> pooled `mul:{min}x{max}` (sums;
  totalMs = last response time x attempts; lastSeenAt = max); Leitner box: in review -> 1,
  correct >= 3 and no wrong -> 3, correct >= 1 -> 2, else 1. Invalid/unknown-version blobs import
  nothing and write no marker (retried next boot).
- Settings: one source, `math3d.settings` (`src/store/app-settings.ts`); until it is first
  written, language / quest card / sound / music come from the legacy keys.
- Save codes (`save-code-codec.ts`): `M3D<v>-` + base64url(compact JSON) + `-` + CRC32 (8 hex)
  of the payload; max 16384 chars. Export writes **M3D4** (phase 01, `save-code-v4-payload.ts`):
  every M3D3 field below, levels for bridge + field/forest/city/tower/garden/valley/workshop/cave
  (frozen list; a test fails when a new gate is not in it), plus `k` skill tuples
  `[id, attempts, correct, totalMs, box, lastSeenSession, lastSeenSec, streak?, fluent?]` (`id` =
  catalog id without `sk:`, errs not carried), plus `t` per-level stage stars
  `{levelId: [s1, s2, …]}` (only levels with a non-zero stage beyond stage 1) and `d`
  `[lastDailyDay, dailyStreak]` (phase 11 owns the semantics). An unknown skill id, a `sk:` key
  inside `f`, an unknown level, a `t` array that disagrees with the level's stars, or a
  malformed `d` -> `payload`. A full save (every × / : fact of tables 1-10, 39 skills, 9 levels,
  12 items, all stages maxed) stays under the cap. A new skill id or level gate needs **M3D5**
  (the catalog is append-only). M3D2/M3D3 carry no stage stars: on import, stage 1 inherits
  the level's stars (`decodeLevels` + `migrateLevelProgress`).
  **M3D2** (`save-code-v2-payload.ts`, still decoded exactly as shipped, frozen fixture test): the whole
  store snapshot — `x` xp, `c` coins, `a` avatar, `g` [table, combo, started], `s` [sound, music],
  `n` session count, `l` {levelId: [stars, bestScore, completedSec, progress, acceptedSec]} for
  bridge/field/forest/city/tower, `o` owned cosmetic ids, `e` {slot: equipped id}, `f` fact tuples
  `[key, attempts, correct, totalMs, box, lastSeenSession, lastSeenSec, streak?, fluent?, errs?]`
  (key without op prefix: `3x7`, `21/3`). Decoding is strict (unknown key, wrong type,
  out-of-range number, id not `^[a-z0-9-]{1,40}$`, unknown level, duplicate fact -> `payload`).
  A full save (126 facts, 5 levels, 12 items) is ~9 KB, a typical one ~4.5 KB. **M3D1** (old,
  still imported exactly as before): the v1 save (`[a, b, correct, wrong, responseMs,
  lastAnsweredSec, box?]` facts, bridge only, no levels or cosmetics) through the v1 validator.
  All versions import through `store.replaceProgress` (one transaction, new active profile). Import:
  start screen "Nhập mã lưu", for the English-only child (who never sees that screen) the same
  button in the settings; export: settings "Xuất mã lưu".
  **M3D9** (`save-code-v9-payload.ts`): M3D8's fields plus `rl`, the real-reward log as tuples
  `[entryId, rewardId, at, status, givenAt?, usedAt?]` (status 0 pending, 1 given + givenAt,
  2 used + givenAt + usedAt; epoch ms). Export (`encodeSaveCodeCurrent`) writes M3D9 when there
  is a log to carry (stored entries, or a purchase from before the log as its `legacy-{week}`
  entry, Q24), else the exact M3D8 code (no-purchase case pinned in
  `save-code-pre-reward-log-m3d8-fixture.ts`; that file's old-style-purchase M3D8 code still
  imports, with `rw` only). `rl` empty, over 52 entries, a duplicate or
  malformed id, a time outside [0, 2100-01-01] or stamps that disagree with the status or go
  backwards -> `payload`. An app from before M3D9 shows the "newer version" error and touches
  nothing. A purchase from before the log (week record with `rewardId` + `at`) shows as a
  virtual `legacy-{week}` entry; a code carries it, and the import dedupes it by entry id
  against the one the device's week record would show.
  **M3D10** (`save-code-v10-payload.ts`): M3D9's fields with its own level set
  (`M3D10_LEVELS` = M3D8's levels plus `look-ex`), so the Look Extra book has a slot.
  Export writes M3D10 only when the compact it built carries look-ex stars — in the
  level tuple `l` or in the stage stars `t` — decided by the same check import
  applies, so export never writes a code its own decoder refuses; without them it
  still writes the exact M3D8/M3D9 code. `rl` is optional in M3D10 (present only
  when there is a log to carry, decoded as in M3D9 when present). A claimed M3D10
  with no look-ex stars is a `version` error, and an app from before M3D10 shows
  the "newer version" error and touches nothing.
  **M3D11** (`save-code-v11-payload.ts`): M3D10's fields with one more level slot, `math1`
  (`M3D11_LEVELS`), where every grade-1 maths stage keeps its stars. Written only when the
  compact carries `math1` stars, by the same check import applies; without them export still
  writes the exact M3D8/M3D9/M3D10 code. The look-ex stars and `rl` travel in it when there
  are any. A claimed M3D11 with no `math1` stars is a `version` error; an M3D8/M3D9/M3D10 code
  that names `math1` drops that level and imports the rest. Skill stats of grade 1 (`g1-…`)
  travel in `k` like every other skill, in whichever version export writes; an app that does
  not know an id drops it.
  **M3D12** (`save-code-v12-payload.ts`) and **M3D13** (`save-code-v13-payload.ts`) go on the
  same way with the slots `viet1` (grade-1 Vietnamese) and `viet3` (grade-3 Vietnamese): each is
  written only when its slot has stars, carries every older slot and `rl` when there are any, and
  is a `version` error when it claims the version without them.
- Reward log: meta `reward-log:<profileId>` (no IndexedDB version bump), newest first, at most
  52 entries (the cut drops `used` oldest first, then `given`; `pending` only past 52 undelivered;
  a purchase clamps its time to the decoder's range and refuses an id outside the grammar); written with the E debit in the purchase transaction, one status step per
  transaction (`advanceRewardEntry`, re-read in the transaction; a stale step is refused). An
  import or reset merges the device log into the new profile id (`mergeRewardLogs`: one entry
  per id, the higher status wins, the device copy wins on a reward-id clash), like the weekly
  limit (R221.1). Exception (Q25): a code whose owner (`p` learner, M3D8+) is the other child
  than the slot brings only its own log, and the slot's week keeps only the week number (the
  limit, not the other child's purchase detail); codes without an owner still merge.
- Parent PIN (real-reward delivery steps): its own localStorage key `math3d.parentPin`
  `{ hash, salt, failedTries, lockedUntil, resets }` (not inside `math3d.settings`, which each
  tab rewrites whole from memory) — one PIN for the whole device, both children. Only the
  salted, iterated FNV-1a hash is stored (no `crypto.subtle`, which a plain-http LAN address
  lacks). Forgotten PIN: the shop's "Quên mã PIN" (hold 3 s, then confirm) clears
  `hash`/`salt`/lock and appends the time to `resets` (newest 10), shown in both children's
  "Lịch sử quà"; it works while locked. An adult with devtools can also run
  `localStorage.removeItem('math3d.parentPin')` and reload (that also drops the reset trace).
  Clearing site data removes the PIN and the traces together. The PIN never travels in save
  codes or the outbox, so a new device starts without one.
- Skill keys (chapter 2): `sk:<id>` next to `mul:`/`div:` in `factStats`, deltas and the
  outbox; `FACT_KEY_PATTERN_SOURCE` grew by alternation only
  (`^(mul:…|div:…|sk:[a-z][a-z0-9-]{1,38})$`). A future SQL check copies the pattern verbatim
  and must also whitelist the catalog ids (`src/learning/skill-catalog.ts`), since the pattern
  checks shape only. No IndexedDB migration: keys are plain strings. The legacy v1 export skips
  `sk:` keys; `parseFactKey` stays mul/div-only, `parseKey` adds skills.
- Quiz: facts from the Leitner session planner over the chosen table, options from the
  distractor classes (practice) or expression choice (bridge); rewards stay the original
  (`src/quiz/quiz-rewards.ts`, asserted against the original bundle).

### Behavior changes after the phase 12 review (`phase-12-reviewed`)

- Reset ("Chơi lại từ đầu") no longer resets sound and music. The original `defaultSave()`
  reset turned sound on and music off; settings now live in `math3d.settings`, separate from
  progress, and survive a reset. Intentional deviation.
- Boot window: Play, the avatar buttons, "Nhập mã lưu" and the book's practice buttons clicked
  while `<html data-boot="store">` are held and replayed in click order right after the store
  connects (`src/ui/boot-window-action-gate.ts`); before, the hydrate silently reverted them.
  After boot they run at once, as before (parity scenarios click only after `ready`).
- A store that opens but cannot be read now falls back to the in-memory store with the
  "chưa cho phép lưu" toast, instead of a session where every write was silently dropped.
- Several tabs: every store write checks, in its transaction, that its profile is still the
  active one. If another tab switched it (reset, save-code import, or won the legacy-import
  race), the write is refused, the tab follows the new profile and shows the reload prompt
  ("dữ liệu lưu đã thay đổi ở nơi khác"). A tab that lost the import race adopts the imported
  profile at boot.
- Any progress replacement (reset, save-code import) also writes `meta.legacyImport`, so a
  failed first import retried on a later boot never overwrites newer progress.
- Quiz batches: each correct bridge answer commits at once (the built segment survives a tab
  close on iOS); practice still commits every 5 answers, on close and on hide. Each commit is
  one Leitner session, so a bridge round counts one session per segment. A batch the store
  refuses for good (`InvalidDeltaError`) is dropped and logged instead of blocking later ones.
- Save codes: a fact time beyond the JS Date range is a `payload` error (`SaveCodeError`), not a
  raw `RangeError`.
- WebMCP `read_adventure_progress` stays read-only: it no longer commits the open quiz batch, so
  up to 4 practice answers in progress are not counted yet (the description says so).
