# Review — M0 math variety floor (`reviewer/m0-math-variety-floor` @ 9d285284)

Verdict: **APPROVE_WITH_NITS** — no blocking findings.

Diff `aca28b02..9d285284`: 4 files, all under `tools/practice/` (+262/-11). No `src/` change, so generators and seed pins are untouched. No English-stream file touched.

## Commands (run in the worktree)
- `npx tsc --noEmit` → exit 0
- `npx vitest run tools/practice/` → exit 0 (4 files, 45 passed, 2 skipped; the skips are the env-gated report tests)
- `npx vitest run tools/practice/variety-floor.test.ts` → 9/9 passed, about 6 s

## 1. Does the floor test measure what it claims?
- Situations = `countShapes(id, tier, 1000, REPEAT_SEED)` (variety-floor.test.ts:26). It counts distinct `story.key|step kinds+prompt keys` (repeat-metrics.ts:29-31,34-44), so it measures frames, not values. Correct.
- Distinct = `countSkill(..., {draws 2000, trials 0, stopAt 60, seed REPEAT_SEED}).distinct` (:27-32). The signature includes params and answers (pool-counting.ts:2-5). Correct.
- All tiers: `TIERS = [1,2,3]` (:12), applied to every non-`english` catalog entry (:60-61). `SkillFamily` has only `english` as non-math (src/learning/skill-entry.ts:11-26). 161 skills × 3 tiers, as in math-variety-before.md.
- Deterministic: fixed seeds in both counters, with no wall clock or Math.random.
- Vacuity:
  - `stopAt` cannot fake a pass. It only breaks once `seen.size >= 60` (pool-counting.ts:50), so a smaller pool reports its real size. The test at :50-54 pins money-recognize = 4.
  - An empty catalog would empty `cells`, but the "every listed id is a real math skill" test (:93-96) would then fail, so the suite cannot go green on an empty set. An explicit cell-count guard would still be clearer (nit N3).
- The three tightening rules are correct:
  - (a) outside both lists, the cell must pass (:65-68).
  - (b) a TODO skill whose non-exempt cells all pass fails the suite (:70-75). `every([])` is true, so a bogus id there fails too, which is the right outcome.
  - (c) an allow-listed tier that passes fails the suite, checked per tier (:77-79). Partial entries are therefore checked exactly. For example, geo-radius-diameter t2 (3 / 62) correctly sits outside the allow-list.

## 2. T20–T22 ceilings vs the old pins
- T20: `toBeCloseTo(0.583,3)` / `(0.417,3)` becomes `≤ 35/60` / `≤ 25/60` (repeat-report.test.ts:466-467).
- T22: 0.117 / 0.033 / 0.05 becomes `≤ 7/60, 2/60, 3/60` (:488-490).
- `pct = seen/items` with 10 runs × 6 items = 60 (:456-461). The ceiling therefore equals the measured fraction exactly in floating point. It is as strict as the old pin against any increase and gives way only downward. That is what T20/T22 approve.
- T21: `toHaveLength(16)` / `(3)` becomes `.length ≤ 16` / `≤ 3` (:478, :480). Same reasoning.
- T23: `REPEAT_REPORT_DIR ?? old path` (:745-748). The default is unchanged.
- No other existing test was edited. The diff in repeat-report.test.ts is 19 changed lines, all inside these four spots. pool-counter.test.ts is untouched.

## 3. `stopAt` and the `null` median: do existing callers behave the same?
- No caller outside variety-floor.test.ts passes `stopAt` or `trials: 0`. Every other call passes trials 2–20 or the default 20 (repeat-report.test.ts:53, pool-counter.test.ts:16-120, pool-counter.ts:23,29). For them `before.length > 0`, so `median(before)` runs exactly as before.
- The `before.length === 0` branch only changes the old `median([])`. That returned NaN, which then passed through `NaN >= cap` being false and leaked out as NaN. It now returns `null`, which is a strict improvement.
- The `stopAt` break does truncate `firstRepeatAt` early. That only matters for callers that opt in, and the floor test does not read it.

## 4. Allow-list sanity
Most entries are genuinely bound by the curriculum or by a bounded pool, judging by math-variety-before.md:
- money: 3–7 distinct at tier 1
- Roman numerals: 10–20 distinct
- fraction-read / fraction-shaded: 3–56
- o'clock / half past: 24
- months-days-count: about 45
- geo-midpoint: 9–66
- tier-1/2 mental arithmetic: 5–42
- time-unit-convert t1: 14 (Q34)

`roman-sequence` and `meas-ml-calc` are listed in the phase table but correctly left out, because they already pass. Rule (c) would have forced that anyway.

The four entries widened to all tiers are all single-situation skills at every tier. The phase says the 29 single-situation skills are exempt from both rules, so the widening matches the approved spec. On the numbers, though, these four (plus `money-total-notes`) are exempt only because of the situation rule. Their pools are not small:

| skill | distinct t1 / t2 / t3 |
|---|---|
| num-neighbors-1000 | 591 / 27 / 1171 |
| div-reduce-times | 48 / 1336 / 801 |
| fraction-of-set-circle | 27 / 180 / 579 |
| meas-area-rect | 36 / 36 / 117 |
| money-total-notes | 9 / 125 / 238 |

Their stated reasons ("one-frame skill", "few note values", "accepted thin cell") explain the thin *distinct* cell at a single tier. They do not show that a second situation is impossible. A second story frame for "neighbours of a number" or "area of a rectangular room" is cheap. **Owner call, not blocking:** keep them exempt as the phase says, or move them to `VARIETY_TODO`/`unassigned` so that a second situation becomes tracked work. I would move num-neighbors-1000, div-reduce-times and meas-area-rect at least.

## 5. Structure
- New files: variety-floor-lists.ts 142 lines, variety-floor.test.ts 105 lines; pool-counting.ts is 106 lines. All under 200.
- repeat-report.test.ts was already 754 lines before M0 and is not made worse in any meaningful way.
- File ownership is clean, with no generator change. Seed pins are untouched because there is no `src/` diff.

## Findings
Blocking: none.

Nits:
- **N1 (should fix soon):** `ALLOW_CEILING` counts keys, not tiers (variety-floor.test.ts:83). Widening an existing entry from `[1]` to `all` on a cell that *fails* passes every check, which is the "list can only shrink" escape. Fix: count `Σ entry.tiers.length` (currently 79 cells) as the ceiling.
- **N2:** `VARIETY_TODO` works per skill (`todo.has(c.id)`, :66). The tiers of a pending skill that already pass are therefore not guarded against regression, for example table-max-min t1 at 10 situations, mul-3d-1d t2/t3, num-order-100000 t1/t2. Fix: apply rule (a) to the passing tiers of TODO skills too, or record pending tiers.
- **N3:** add `expect(cells.length).toBe(161 * 3)` (or `> 0`) so the floor cannot go vacuous if the catalog filter changes.
- **N4:** the reasons for the widened entries do not match why they are exempt (see section 4). Reword or move them to pending.
- **N5:** the spec says 70 pending; the code has 67 (+33 allowed +61 passing = 161). This is explained by the before-report totals, but the PR description should say so explicitly, as phase step 2 requires.
