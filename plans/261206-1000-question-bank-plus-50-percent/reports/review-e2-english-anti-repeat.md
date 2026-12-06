# Review — E2 English anti-repeat draw (branch `reviewer/e2-english-anti-repeat`, 32782ba0)

Verdict: **APPROVE_WITH_NITS** (no blocking findings)

Diff reviewed: `origin/reviewer/e1-english-repeat-meter..32782ba0` (20 files; src 11, tools 4, reports 5).

## Runs (worktree agent-a00456d75e47e282b)
- `npx tsc --noEmit` → exit 0
- `npx vitest run src/learning src/practice src/english src/ui/english tools/practice/english-repeat-report.test.ts src/store/save-code-*.test.ts (12 files) src/arithmetic/arithmetic-seed-equal.test.ts` → exit 0: 143 files, 1396 passed, 2 skipped (the two REPEAT_REPORT writers), 11 s. Includes `fresh-item-draw.test.ts`, `catalog-seed-equal`, `arithmetic-seed-equal`, `fill-pattern-golden`, session-recorder, recent-items.
- Timing probe (scratch, not committed): `freshDraw` over every stage of cec/look/look-wb, 5 runs each = 5290 rounds in 0.9 s total. Slowest kind read-and-answer: avg 2.0 ms, max 24.6 ms (first call, JIT); everything else max under 5.3 ms. 32 re-rolls give no visible lag.
- Not rerun: English Playwright e2e (implementer: 96 passed, 12.6 min, desktop-chromium; built before the move-only `freshPlannedItem` refactor).

## 1. Math unchanged after the `drawFresh` extraction — OK
`src/learning/fresh-draw.ts:15-35` is the old `drawFreshItem` body moved verbatim: same last-occurrence dedupe, `Math.max(1, maxTries)`, default 8, same `indexOf`/`bestIndex` fallback, one `draw()` per try. `src/practice/fresh-item-draw.ts:25` passes `() => itemForSkill(id, rng, tier)` and `itemFingerprint`, so rng consumption and the result are bit-identical. `fresh-item-draw.test.ts` and both seed-pin suites pass unedited.

## 2. English draw — OK
- Bounded: the loop is `for t < tries` (`fresh-draw.ts:26`), 32 for English (`fresh-english-item.ts:16`). Never loops forever, never throws on a one-question pool.
- Deterministic: only `learning.rng`, through `generateItem`. With empty `seen` it is exactly one `generateItem` call (pinned by `fresh-english-item.test.ts:57-66`, including the next rng value), so a fresh profile's round 1 is unchanged. Later rounds consume extra rng only when a re-roll happens, which is when the old draw would have repeated. That is the T10 condition; implementer reports no seeded e2e turned red. `fill-pattern-golden` green (no generator edited).
- Fallback when every try repeats: the least-recently-seen candidate among the tries. `seen` is `[...stat.seen, ...ctx.shown]` (`english-run-round.ts:52`), so in-run items rank newest and a cross-run repeat is chosen over an in-run repeat. Correct ordering.
- Pack items: the selection is unchanged (`english-run-round.ts:40-50`, first unused match in index order). Only their fingerprint is now pushed to `shown` and recorded (`:55-57`). Pack choice does not consult `seen`. That matches the plan: rotation is E3 (`phase-e2 … Next steps`).
- 32 tries: justified by measurement (8 tries left 22 of 62 unit cases red). Cost measured above.

## 3. `seenFingerprint` recording — OK
- Set on the outcome only at `english-run-round.ts:182`, i.e. after the round is answered. An aborted round returns at `:150-153` without `learning.record`, so it is not stored. It still sits in `ctx.shown`, which only affects the rest of that (already ending) run.
- Abandoned run: the recorder keeps `seen` for answered rounds in `local` (`session-recorder.ts:150,191-201`). Same semantics as math. No new behaviour.
- Review rounds: `stat` and the recorded `factKey` both come from `planned.skillId` (`:31`, `:170`), so a review round reads and writes the reviewed skill's own `seen`. `ctx.shown` spans all skills in the run, which is right because some slots share questions (letters and sounds of A–D).
- Daily-practice English (`src/ui/practice-run-english-step.ts`, `src/ui/english/english-daily-item.ts`) is untouched and still calls `generateItem` with no `seenFingerprint`. Nothing is half-wired. `freshEnglishItem` has one game call site.
- Old saves: `stat?.seen ?? []` (`:52`). Covered by `english-run-seen.test.ts` "reads an English stat without seen as empty". `FactStat`, the recorder, `rememberSeen` (24 cap) and save codes are unchanged. The save-code-equality test shows English `seen` never reaches a code.

## 4. Number-pictures story key — OK
`storyKey` (`english-item-fingerprint.ts:13-19`) reverses `describedOrder` (`number-pictures-item.ts:23-34`). The first line splits into the two clauses, "Then " is stripped from later lines, and `clauseOf` lowercases a leading "We " and drops the period exactly as `clause()` does. The lines form maps through the same `clauseOf`. Picture order is not part of the key. Tests check equality for every `PICTURE_STORIES` entry plus a "We" story, and that all stories stay distinct (`…-number-pictures.test.ts`). Collision needs a story whose first plain line is itself "First …, then …." — none exist. Changing this fingerprint touches no stored data, because English never wrote `seen` before E2.

## 5. Slot-pool "forced" measure — sound, small caveat (nit N2)
`forcedInRunRepeats` = rounds minus maximum bipartite matching (rounds to distinct fingerprints their slot can make), using Kuhn's algorithm (`english-repeat-slot-pool.ts:51-72`). That is the exact lower bound on in-run repeats, not a generous exemption. It is better than E1's `pool < rounds` stage flag because slots share questions. The caveat is that a pool is *sampled* (400 draws, fixed seed, `:13-14,30-45`). If a slot had a large or skewed pool, the sample could miss items, the matching would overstate `forced`, and an avoidable repeat could hide. Also, `inRun > forcedInRun` is compared on the 10-run row total (`english-repeat-report.test.ts:126-135`), not per run.

## 6. Tests — meaningful; no existing test weakened
- Would fail if the draw ignored `seen`: `fresh-english-item.test.ts` "remembered from earlier runs come last" and `english-run-seen.test.ts` "next run avoids" (same seed both runs, so the old draw would give an identical run).
- Would fail if the in-run list were ignored: the 6-pool and 4-pool-over-10 tests, and "none twice" on LOOK 12, where the old draw repeats (E1 test).
- `git diff --name-status` on test files: 4 added, 1 modified (`tools/practice/english-repeat-report.test.ts`). That modification only appends a new `describe` (after E2) and an import. No existing case was changed. That file is E1's own new meter test, not a pre-existing pin listed in tests-to-edit.md. No e2e spec edited.
- `fresh-draw.test.ts` was never red on an assertion (move-only). That is acceptable because the unchanged `fresh-item-draw.test.ts` pins the behaviour.

## 7. Sizes / ownership — OK
New/changed files are all under 200 lines (`english-run-round.ts` 193, `english-repeat-report-table.ts` 170), except `english-run.ts`, which was already 334 and is now 336 (+2, pre-existing). The only math-stream files are `src/practice/fresh-item-draw.ts` and the new `src/learning/fresh-draw.ts`.

## Findings
Blocking: none.

Nits:
- **N1** `english-run-round.ts:40-50` — a pack item is used even when its fingerprint is in `seen` or `shown`. This is intended (E3), but E3 should include an explicit test that a pack item already in `seen` is skipped while an unseen one exists.
- **N2** `english-repeat-slot-pool.ts` — the pool is sampled, and the avoidable check runs on row totals. To make the measure unable to hide anything, assert per run (`inRun_i <= forced_i` and equality) or check that each slot's sampled pool is saturated (for example, a second seed adds nothing).
- **N3** `english-run.ts` is still over 200 lines (pre-existing). Track it, no action in E2.
- **N4** The e2e gate ran before the last move-only refactor. Rerun it once at merge time (or rely on CI) so the final tree has e2e evidence.

## On E1's "LOOK stage 12 repeats a question inside a run today" test
Keep it as a "before" guard and do not flip it. It pins `generateDraw` (the pre-E2 draw), not the game, so it no longer claims anything about live behaviour. It also proves the meter can still *see* a repeat: if the fingerprint or simulator broke and always returned 0, the new "no longer repeats" test (`:103`) would pass for the wrong reason, and this one would go red. The only problem is the word "today" in the title. When someone next touches that file with owner approval (a title-only change, outside tests-to-edit.md), rename it to something like "the pre-E2 draw (generateDraw) repeats on LOOK stage 12".

**Status:** DONE
**Summary:** E2 is correct and bounded. The math extraction is bit-identical (seed pins green), English `seen` is wired only into the run with old saves safe, and the number-pictures story key is right. tsc and the 143-file vitest set exit 0. APPROVE_WITH_NITS.
**Report:** plans/261206-1000-question-bank-plus-50-percent/reports/review-e2-english-anti-repeat.md
**Concerns:** e2e not rerun by reviewer (N4). The forced measure relies on sampled pools (N2).
