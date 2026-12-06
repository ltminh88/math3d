# Implementer — E2 English anti-repeat draw

Branch `reviewer/e2-english-anti-repeat` (from `origin/reviewer/e1-english-repeat-meter`, PR #178). Local only, not pushed.

## What changed
- `src/learning/fresh-draw.ts` (new): generic `drawFresh<T>(draw, fingerprint, seen, maxTries = 8)`, the same loop `drawFreshItem` had (bounded tries, least-recently-seen fallback, dedupe keeping the newest).
- `src/practice/fresh-item-draw.ts`: now a single `drawFresh(...)` call. `fresh-item-draw.test.ts`, `catalog-seed-equal`, `arithmetic-seed-equal`, `fill-pattern-golden` green and not edited.
- `src/english/engine/fresh-english-item.ts` (new): `freshEnglishItem(skillId, kind, tier, unit, rng, variant, seen)` → `{ item, fingerprint }`, plus `freshPlannedItem(planned, ...)`. It uses **32 tries** (`ENGLISH_FRESH_TRIES`), not 8: many English slots hold 4–6 questions, and with 8 tries 22 of the 62 new unit cases still repeat (measured: 1 try → 60 red, 8 → 22 red, 32 → green).
- Round wiring: `english-run-round-types.ts` gets `shown: number[]`; `english-run.ts` +2 lines (create it, pass it); `english-run-round.ts` draws with `seen = [...stat.seen, ...ctx.shown]`, pushes each item's fingerprint (pack items too), puts `seenFingerprint` on the outcome. The recorder, `FactStat` and save codes are unchanged.
- N2 decided: number-pictures is keyed **by story**. The fingerprint maps the "First …, then …" form back to the story's clauses, so both forms of one story share a fingerprint, and different stories stay different (new test over every `PICTURE_STORIES` entry). The existing fingerprint tests are unchanged.
- N3 done: the simulator stamps `lastSeenSession` on the skills it played.
- Meter: `freshDraw` in the simulator; new `tools/practice/english-repeat-slot-pool.ts` counts **forced** in-run repeats, meaning the ones no draw can avoid. It uses a matching of a run's rounds to the questions each slot can make. Slots can share questions: letters and sounds of A–D both ask "dog → d". The report gets `forced` and `stages with avoidable` columns and a label (before/after).

## Before → after (10 runs per stage, no pack)
`english-repeat-before.*` was regenerated with N2 and N3, so before and after use the same fingerprint and the same simulator.

| group | in-run before | in-run after | forced (unavoidable) | stages with avoidable after | seen prev 5, before → after |
|---|---|---|---|---|---|
| cec (all) | 356 | 119 | 119 | 0 | 43.9% → 43.4% |
| cec review | 55 | 0 | 0 | 0 | 37.3% → 34.7% |
| look (all) | 254 | 20 | 20 | 0 | 29.7% → 26.2% |
| look review | 3 | 0 | 0 | 0 | 18.7% → 0.0% |
| look reading | 53 | 0 | 0 | 0 | 30.3% → 30.7% |
| look-wb (all) | 3 | 0 | 0 | 0 | 22.9% → 6.3% |

- The goal "0 in-run except exempt" is met under the slot-level exemption: every remaining in-run repeat is forced. Those are CEC "nhận biết" stages with 4-question letter/sound/word slots drawn 10 times, the single-letter stages (1 each), and LOOK 49. The E1 stage-level marker (`pool < rounds`) flags no stage, so it cannot explain these. That is why `forced` was added.
- Seen ≤10% is met where pools are big: CEC 1–5 and 8, LOOK 1–9, every LOOK review, look-wb 2–3. It is not met on small-pool stages. Example: LOOK "Câu hỏi" stages have 37 distinct items for 80, so 5 previous runs × 8 rounds is more than the pool. That needs content (E4–E7) and will be measured in E8.

## Tests
- Every new test was seen red on an assertion first: fresh-english-item red at 1 try; english-run-seen red before wiring (`seenFingerprint` undefined); N2 red before `storyKey`. Exception: `fresh-draw.test.ts` covers a move-only extraction, so its only red was the missing import. Its behaviour is pinned by the unchanged `fresh-item-draw.test.ts`.
- `src/ui/english/english-run-seen.test.ts` (new) drives real runs through the real recorder. It checks: one fingerprint recorded per round and none twice (LOOK 12, 5 seeds); `seen` holds them newest last; the next run avoids the last run's items; a math skill's `seen` is untouched; an old English stat without `seen` reads as empty; capped at 24; English `seen` never changes `encodeSaveCodeCurrent`.
- The E1 test "LOOK stage 12 repeats a question inside a run today" was **not flipped**: it is not in `tests-to-edit.md`. It still passes, because it measures `generateDraw`, the draw before E2. A new test next to it asserts `freshDraw` gives 0 for LOOK 12. Another asserts every stage's in-run repeats are all forced.

## Commands (exit codes)
- `npx tsc --noEmit` → 0
- `npm run lint` → 0 (only warnings that were already there)
- `npx vitest run` (full) → 0: 418 files, 3389 passed, 4 skipped
- Safety-critical groups `session-recorder`, `recent-items`, `fresh-item-draw`, `save-code-*` + seed pins + fill golden → 0 (19 files, 279 tests)
- `REPEAT_REPORT=1 npx vitest run tools/practice/english-repeat-report.test.ts` → 0 (writes before + after)
- Coverage: not measured (`@vitest/coverage-v8` not installed)
- `E2E_PORT=4391 npx playwright test tests/e2e/english-*.spec.ts tests/e2e/daily-practice-english.spec.ts tests/e2e/phone-landscape-english-tappable.spec.ts --project=desktop-chromium` → 0: 96 passed (12.6 min). No seeded spec turned red, so T10/T11 were not needed and no e2e was edited. Built before the last move-only refactor (`freshPlannedItem`); unit tests and the reports were rerun after it.

## Deviations
- 32 tries for English instead of 8 (reason above). Math keeps 8.
- The run-level tests are in a new `english-run-seen.test.ts`, not in `english-run.test.ts` (that file is already 306 lines). No existing case was edited.
- `english-repeat-before.*` was regenerated (N2/N3). Old numbers are in git history (`18b5244f`).
- Added `freshPlannedItem` so `english-run-round.ts` stays at 193 lines.
- The pack choice is still in index order. The rotation is E3; only the fingerprint is recorded here.
