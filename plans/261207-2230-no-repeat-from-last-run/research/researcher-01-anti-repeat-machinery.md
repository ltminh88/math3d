# Researcher 01: anti-repeat machinery (origin/main, 2026-12-07)
No skill activated (tool budget); git grep/show only. Paths relative to repo root.

## 1. What exists
**Seen key = item fingerprint (number), per skill key, not per run/stage.**
- `FactStat.seen?: number[]` `src/learning/learning-types.ts:25` (also `FactLocalState.seen` :36). Last 24 fingerprints, oldest first, newest last. Device-only, never in a save code.
- Writer: `rememberSeen(stat, fp)` `src/learning/recent-items.ts:9` (dedupe, move to newest, `slice(-RECENT_ITEMS_KEPT=24)` :6). Called from `src/learning/session-recorder.ts:149-150` (`itemFingerprint(o.item)` or `o.seenFingerprint` for English) and `lesson-walkthrough.ts:153` (sim only).
- Table facts: `seen` holds `tableFormFingerprint(key, form)` (`src/quiz/table-question-forms.ts`), so form rotation only, not per-run.
- Per profile: yes. `factStats` lives in IndexedDB store `factStats` (`src/store/progress-repository.ts:28,108,120`, keyed `profileId+key`). Not in the save code.
- Fingerprints: math `itemFingerprint` (`src/practice/item-fingerprint.ts`), English `englishItemFingerprint` (`src/english/engine/english-item-fingerprint.ts`). Pure hash of item content (numbers/answers), not skill+params string.
- Limit: 24 per skill, and shared by ALL contexts (levels, lesson, daily, English). "Last run" is not isolated: other contexts using the same skill push it out. Table `mul/div` facts: only form fingerprints, no item-level history.

**`drawFresh`** `src/learning/fresh-draw.ts:15-35`: generic re-roll (maxTries 8) until fingerprint not in `seen`; else least-recently-seen candidate (smallest index in deduped-keep-last `seen`). Never loops/throws. Math wrapper `drawFreshItem` `src/practice/fresh-item-draw.ts:18`. Hits `seen` only when `seen` is passed merged (`stat.seen + shown`).

**Per-run no-duplicate**: `run.shown: number[]` in `src/ui/practice-run.ts:44-46,142` (daily + lesson run), merged by `skillPlan(skillId, box, rng, seen, shownThisRun)` `src/ui/daily-skill-item.ts:44-58` -> `drawFreshItem(..., [...seen, ...shownThisRun])`. Lesson walkthrough: `src/learning/lesson-walkthrough.ts:149` `drawFreshItem(id, rng, tier, stats[key]?.seen ?? [])`. Levels: `src/levels/shared/reasoning-round-slot.ts:82` `[...(stats[skillKey(id)]?.seen ?? []), ...shown]`.

**`runStartSeeds.seedFor(scope, base)`** `src/learning/run-start-seed.ts:32-41`: per-scope start counter in localStorage key `math3d.runStarts` (:11), cap 200 scopes (:13), memory fallback. First start of a scope returns base seed; n-th returns `mixStartCount(base, n)`. Counts only, no items. Callers:
- levels: `src/levels/shared/level-host-ports.ts:87` scope `${profile}:${levelId}:${stage}:${sessionNo}` -> `learning.runSeed`
- daily: `src/ui/daily-practice.ts:97` scope `${profile}:daily:${today}` (set stays day's set, only item seed re-mixes)
- lesson: `src/ui/lesson-practice.ts:47-57` scope `${profile}:lesson:${n}:attempts:${total}`
- English reads `learning.runSeed ?? sessionNo` `src/ui/english/english-run.ts:186`.
Re-entry seeds change the plan but do NOT guarantee no overlap with the last run.

**English E2/E3**: `freshPlannedItem` / `freshEnglishItem` `src/english/engine/fresh-english-item.ts:29-61` (`ENGLISH_FRESH_TRIES=64` :17, wraps `drawFresh`). `pickPackItem` `src/english/engine/pack-item-pick.ts:24-43`: among unused-this-run pack items matching slot (skill+kind+pictureFill), first with fingerprint not in `seen`, else smallest `seen.lastIndexOf`. Wired in `src/ui/english/english-run-round.ts:41-48` (`seen = [...stat.seen, ...ctx.shown]`); pack item fp also pushed to `ctx.shown` :52 and stored via `seenFingerprint`.

**Daily**: `planDailySet` (`src/learning/daily-planner.ts`, bucket/priority, `dailySeed`) picks KEYS by stats/interval; items come from `skillPlan` above. Day set is stable; no "avoid last run" for keys. (Not read in full: see unresolved.)

## 2. "Last run's items" per stage/lesson: NO record
Closest: per-skill `seen` (24, mixed contexts) and start counters. Nothing keyed by run scope.
Cheapest store (rank):
1. **Extend `math3d.runStarts` localStorage approach**: new sibling key e.g. `math3d.lastRunItems` = `{ [scope]: number[] }` (fingerprints of last COMPLETED/started run), capped ~200 scopes like `RUN_STARTS_KEPT`. Reuse `deviceStorage()`/`touch`/memory-fallback pattern of `run-start-seed.ts`. No schema change, no save-code impact (a save code is cross-device anyway; seen is device-only too). Scope strings already exist: `profile:levelId:stage` (drop `:sessionNo`), `profile:daily:today` (-> `profile:daily`), `profile:lesson:N` (drop attempts).
2. `FactStat` new field `lastRun?: number[]`: poor, per skill not per run, IndexedDB migration.
3. New IndexedDB store: overkill (YAGNI).
Write point: where `run.shown` / `ctx.shown` is complete (practice-run `finishRun`/leave-after-answer, English run end, level end) or incrementally on each shown item (survives abandoning). Incremental avoids losing history when a child quits.
Feed: add the stored last-run fps into the `seen` array passed to `drawFresh`/`pickPackItem` as the OLDEST-first segment? Careful: `drawFresh` treats lower index as "less recent" so put last-run fps LAST (they must be most avoided) or use a separate `avoid` set (see 4).

## 3. Repeat meter
- No `tools/practice/repeat-report.ts`: the report is `tools/practice/repeat-report.test.ts` (vitest, runs only with `REPEAT_REPORT=1`, writes md+json under a plan's reports/, deterministic). English: `tools/practice/english-repeat-report.test.ts` + `english-repeat-report-table.ts` + `english-repeat-run-simulator.ts` + `english-repeat-slot-pool.ts` (E1).
- Core: `tools/practice/repeat-metrics.ts` `recordRuns(runs, k=REPEAT_WINDOW=5)` :56-74 -> `RunRecord {items, inRunRepeats, seenInPreviousRuns}`. `seenInPreviousRuns` = distinct signatures of a run that appear in ANY of the previous K runs. Set k=1 for "overlap with last run" with zero new code. `REPEAT_SEED=20261113` :16.
- Sims: `tools/practice/repeat-run-simulators.ts` (lesson via `planLessonRun`, daily via `planDailySet`, level rounds mirroring `planReasoningRound`); `createFreshDraw()` :74-94 models `seenBySkill` + run shown with `endRun()` between runs; opts `freshDraw`. Replay overlap read as second record's `seenInPreviousRuns` (:213 comment). Aggregation: `repeat-report.test.ts:87` (`sum(rs, r => r.seenInPreviousRuns)`), English `english-repeat-report-table.ts:49`; tests assert e.g. `repeat-report.test.ts:247-249,446-459`.
- New metric: add `overlapWithLastRun` to `RunRecord` in `recordRuns` (k=1 variant: count of items present in previous run only, plus ratio over run length) and add a column in both report tables; sims need `endRun()` to also persist the run's fps as "last run". Acceptance: with the new rule, overlap-with-last = 0 whenever pool size per skill >= 2x run slots, else = minimal.

## 4. Plug-in points ("avoid these keys", i.e. last-run fps)
Single cheapest seam: all draws funnel through `drawFresh(draw, fingerprint, seen, tries)`. Add last-run fps to the `seen` array tail (as most-recent) at each caller, so `drawFresh` (and `pickPackItem`, which uses the same lastIndexOf rule) re-rolls them first and falls back to least-recently-seen = natural "bank too small" fallback; no change to `drawFresh` itself. Caveat: `seen` order is oldest-first; fallback picks smallest index, so a last-run fp placed last is the LAST to be reused, correct. But with a pool smaller than run length, in-run duplicates vs last-run avoidance compete; shown (this run) must stay newest of all.
- Map levels: items are drawn in the level's own stage plan after `learning.planSession(pool, rounds)` (`level-host-ports.ts:92`, called in `city/field/forest/cave/garden/tower/valley-*-plan.ts`; `planSession` `src/learning/session-planner.ts:55` picks KEYS only, due/new/mastered by box and `lastSeenSession`). Fact keys (mul/div) repeat by design; avoiding last-run there = key level: prefer keys not in last run's key list is possible inside `planSession` (extra optional `avoid` in `PlanInput` :14) but would fight Leitner. Item-level: `planReasoningRound` -> `reasoning-round-slot.ts:82` add last-run fps to the merged array; `learning` context (`level-types.ts:60`) would gain `lastRunSeen(scope)`/`remember`.
- Daily: `skillPlan` `src/ui/daily-skill-item.ts:44` (add arg or merge into `seen` in `practice-run.ts` where it builds it); key-level in `planDailySet`.
- Lesson "Ôn theo bài": `planLessonRun` `src/learning/lesson-planner.ts:95` picks keys (box, then `lastSeenAt`, seeded shuffle; round-robin up to 6 per skill key) then items drawn via the same `practice-run` -> `skillPlan` path; scope `lessonStartSeed` in `lesson-practice.ts:47`.
- English: `playEnglishRound` `english-run-round.ts:41` (`seen`), plus `pickPackItem`; planner `createItemPlanner`/`plannerForUnit` (`english-run.ts:181-186`) picks skills/kinds, not items.
- Practice runs: `practice-run.ts` `run.shown` is the natural place to load previous list and persist.

## Unresolved
- `src/learning/daily-planner.ts` not read in depth: does daily avoid repeating keys day to day (it uses `dailyIntervalDays`)?
- Run "completed" vs "abandoned": store items on show (recommended) or on commit? Abandoned runs re-deal via `seedFor` anyway.
- Table `mul/div` facts have only form fingerprints: is "same fact, same form" enough, or must tables rotate keys (conflicts with Leitner)?
- Pack (passphrase) items fp feeds `seen` via `seenFingerprint`; verify pack size vs slot count for avoidance headroom.
- Cross-device: last-run store is device-only (not in save code); acceptable?
