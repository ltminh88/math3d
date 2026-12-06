# Review — E1 English repeat meter (branch `reviewer/e1-english-repeat-meter`, 18b5244f)

Verdict: **APPROVE_WITH_NITS** (no blocking findings)

## Runs (worktree agent-ab82675ee91f3bb10)
- `npx tsc --noEmit` → exit 0
- `npx vitest run src/english/engine/english-item-fingerprint.test.ts tools/practice/english-repeat-report.test.ts` → exit 0 (55 passed, 1 skipped = the REPEAT_REPORT writer), ~0.7 s
- `REPEAT_REPORT=1 npx vitest run tools/practice/english-repeat-report.test.ts` → 10 passed; `git status` clean afterwards, so the regenerated report is byte-identical to the committed one (determinism confirmed).

## 1. Fingerprint correctness (`src/english/engine/english-item-fingerprint.ts`)
Checked every kind against its generator(s) in `src/english/engine/items/`. Exhaustive switch (tsc enforces), kind prefixed (`:42`), distractors/choice order/skill/source excluded. Correct for: listen-pick-picture, match-pairs (incl. sentence-match), order-words (incl. spell; extraTiles correctly ignored), fill-pattern (plain + picture fill; option count by tier ignored), letter-pick (alphabet-order, short-vowels, word), trace-letter, listen-choose-sentence, read-and-answer, same-initial-sound, word-search (grid placement ignored), sentence-builder. listenOnly / hearOnly / showWords / showPicture (tier/presentation flags) are ignored — reasonable "same question" semantics.

Splits found (same question, two fingerprints) — nits, but E2 should decide:
- **N1 true-false "find" scenes**: `:30` joins `pictures` in order, but `true-false-item.ts:109,141` build the 3-picture row from a shuffle. Probe (3000 draws, look-wb stage 9, row layout): 82 of 1358 distinct (sentence + picture set) questions got >1 fingerprint (~6%). Fix: `sorted(item.pictures)` (count scenes are all-identical pictures, single has one, so sorting loses nothing).
- **N2 number-pictures**: `:32` uses `lines`; `number-pictures-item.ts:57` renders the same story as either per-step lines or "First…, then…" (50/50). Same story + same answer order → two fingerprints. Defensible as different wording; flag for E2 (story id/steps would be the stricter key).

Collisions (different questions, same fingerprint): none realistic. Theoretical only: `sorted()` joins with `,` and sentence-match sentences may contain commas; `|` and `/` separators inside text. Negligible.

## 2. Simulator fidelity (`tools/practice/english-repeat-run-simulator.ts` vs `src/ui/english/english-run.ts:173-190`, `english-run-round.ts:27-55`)
Mirrors: `plannerForUnit` + `createItemPlanner` with own + `stageMapSkills`, `earlierSkillIds` past `legacyStages` (constants match `src/levels/*/index.ts:17`), review unit via `unitForSkill`, `pictureFill`/`trueFalseLayout` variants, tier from `skillTierOf`. Good.
Gaps (all minor, documented or measured):
- **N3** never stamps `lastSeenSession` (planner tie-break, `item-planner.ts:108-110`; game sets it in `leitner-box.ts:60`). Measured with a patched copy over all CEC+LOOK stages: seen-prev 3270 → 3280, in-run 618 → 610 of 8780 items — negligible, but a one-line add makes the baseline faithful before E2 compares against it.
- **N4** tier is frozen within a run (game re-reads `learning.stats()` per round, `english-run-round.ts:29`); sessionNo is 1..10 per stage, not the global counter; no pack. Acceptable; pack absence is stated in the report header.
- **N5** `poolBelowRounds` = distinct items over 10 runs < rounds (`english-repeat-report-table.ts:55`) is a lower-bound proxy for pool size, not the pool itself; header explains it. Fine.

## 3. Determinism
Planner seeded by `sessionNo`, item rng `mulberry32(REPEAT_SEED + stage)` (`simulator:61`); no Date/Math.random in the new files or in `src/english/engine|content`. Writer gated by `it.runIf(process.env.REPEAT_REPORT === '1')` (`report.test.ts:82`). Regeneration byte-identical.

## 4. Tests
Fingerprint test is meaningful: per-kind invariance (choices/order/skill/source) and per-field sensitivity cases (`test.ts:120-146`) fail if the prompt or answer were ignored. **N6**: the fingerprint-level "tells kinds apart" test (`:114-118`) would still pass if `kind` were dropped (the two pairs differ in other fields); only the signature `startsWith(kind|)` test (`:83`) guards the kind. Add a pair that is identical except for kind (e.g. listen-pick-picture `word:'cat'` vs listen-choose-sentence `sentence:'cat'`). N1 not covered (no picture-order case for true-false).
Simulator tests: determinism, rounds per run, scripted look-wb slot order, `seen` grows; U1 Câu hỏi in-run > 0 recorded for E2 to flip. Missing a review-round check (review unit used) — nit. The full-report determinism test runs in the default suite but takes <1 s, so OK.

## 5. Ownership / size / content
Only 7 added files (`git diff --name-status`), no edits to existing `tools/practice/*` or English run files. All new code files ≤147 lines. Committed report holds numbers, stage ids and stage titles from repo code; no item text, no pack content.

## Findings ranked
- Blocking: none.
- Should-fix before E2 relies on it: N1 (sort true-false pictures + test), N6 (kind-only test).
- Nits: N3 (stamp lastSeenSession), N2 (decide number-pictures key in E2), N4, N5, review-round test.
