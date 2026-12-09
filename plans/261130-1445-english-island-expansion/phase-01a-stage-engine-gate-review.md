# Phase 1A: stage engine — per-unit stages, gate, rounds, spaced review

## Context links
- Parent: [plan.md](plan.md) (D1–D3, D5) · Depends on: [Phase 0](phase-00-shared-contracts-save-caps.md)
- Research: [researcher-01](research/researcher-01-engine-scaling-report.md) §1, §2 (spaced review)
- Docs: `docs/code-standards.md` (stage model, main chunk)

## Overview
- Date: 2026-11-30
- Description: the run, scene and level definitions play any number of stages: rounds per stage
  from the book, completion against those rounds, CEC/Look levels use the 2-star gate past stage
  8, the planner injects spaced review, and every "/8" literal is gone.
- Priority: P1
- Implementation status: done (#126)
- Review status: pending
- Owner: lane A muse-88 · Effort: 1.5d

## Key Insights
- `english-run.ts:54` `ENGLISH_ROUNDS = 8` ignores `book.rounds` (used at :81,:166,:171,:202,
  :214,:228); `completed` needs `roundsPlayed === ENGLISH_ROUNDS`.
- `island-stage-plan.ts` duplicates the stage names of `english-books.ts` (DRY): names come from
  the book only; the stage plan keeps just what the main chunk needs (count + block starts).
- `levels/*/index.ts` is in the main chunk; it may import the tiny stage plan, never content.
- Leitner stats `sk:{skillId}` already exist; `unitForSkill` gives a skill's home stage — no new
  storage for review.

## Requirements
- **Validation 2026-11-30:** stages 9+ play **10 rounds, 2 of them review** (stages 1–8 stay 8 rounds); book descriptor exposes rounds per stage.
- Functional
  - `island-stage-plan.ts` / `look-stage-plan.ts`: `STAGES` (count), `BLOCK_STARTS` (first stage
    of each block), `LEGACY_STAGES = 8`, `UNLOCK_STARS = 2`; test asserts they equal the content
    tables (`ENGLISH_BOOKS.*.stages`, unit `block` changes). Handed to 1B/2B for the append.
  - `levels/island/index.ts`, `levels/look/index.ts`: `stages`, `legacyStages`, `unlockStars` from
    the stage plan; `rounds` = default (8) for the definition, per-stage value from the book in the run.
  - `english-run.ts`: drop `ENGLISH_ROUNDS`; `rounds = book.roundsFor(stage)` for loop, progress
    bar, completion and test hook total; `english-level-scene.ts:127` uses the same.
  - Planner (`item-planner.ts`): in a stage with `kind !== 'review'`, `REVIEW_ROUNDS = 2` rounds
    (scaled: `round(rounds / 4)`) draw from the weakest skills of stages < current with ≥ 1
    attempt; skip when none. Review stage: pool = all skills of its block, weakest first.
  - Strings: `'Chặng {n}/{total} · {block}'` (vi source) + en; scene passes `total`.
    Comments citing "/8" in panels/celebrations updated.
  - Result: unchanged star thresholds; `completed` on all of the stage's rounds.
- Non-functional: files < 200 lines; main chunk growth ≤ 0.5 kB; stages 1–8 play exactly as today
  (same rounds, same skills — review injection applies only to stages ≥ 9).

## Architecture
```
levels/<id>/index.ts ← <id>-stage-plan.ts (count, block starts, gate)  [main chunk]
shared/english-level-scene.ts → english-run.ts (rounds = book.roundsFor(stage))
  → item-planner.ts: plan(unit, rounds, stats) = own skills + review slots (weakest earlier)
```

## Related code files
- Modify: `src/ui/english/english-run.ts` (+ test), `src/levels/shared/english-level-scene.ts`,
  `src/english/engine/item-planner.ts` (+ test), `src/levels/island/index.ts`,
  `island-stage-plan.ts` (+ test), `island-strings.ts`, `island-panel.ts`,
  `island-celebration.ts`, `src/levels/look/index.ts`, `look-stage-plan.ts` (+ test),
  `look-strings.ts`, `look-panel.ts`, `tests/e2e/island-level.spec.ts`, `look-level.spec.ts`
- Create: none · Delete: `ISLAND_STAGE_NAMES` / `islandStageName` duplicates
- Do not touch: content tables (1B/2B), home cards / map overlay (2A), item modules (3A/3B)

## Implementation Steps
1. Branch `muse-88/english-stage-engine` after Phase 0 merges.
2. Stage plans: count + block starts + gate constants; consistency test vs book.
3. Level definitions read the stage plan; check main-chunk size in the build output.
4. Run/scene: per-stage rounds end to end; unit test a 10-round review stage completes.
5. Planner review slots; tests: stage 9+ with earlier stats → 2 review rounds from the weakest;
   no stats → 0; stages 1–8 → identical plan to today (seeded snapshot).
6. Strings "n/N"; grep `/8` in `src/levels` and `src/ui/english` returns nothing.
7. E2E: seed stage 9 with 1 star → run replays 9; seed 2 stars → run plays 10; old 8-stage
   seeds still pass.
8. Gates; PR (`parity-change` only if the stage line text moves a parity shot).

## Todo list
- [ ] Stage plans + consistency tests
- [ ] Level definitions: legacy/unlock fields
- [ ] Per-stage rounds in run + scene + hook
- [ ] Spaced review slots in planner + tests
- [ ] "Chặng n/N" strings, no "/8" left
- [ ] E2E gate cases; gates green; PR

## Success Criteria
- With only stages 1–8 in content (before 1B/2B append), behaviour and parity are unchanged.
- After a content append, `STAGES` mismatch fails the consistency test (not the child's run).
- A stage-9 run with prior stats shows 2 review items from earlier skills (test hook).

## Risk Assessment
- Review rounds feel off-topic to a 7-year-old. Mitigation: review only from skills with attempts,
  shown with the normal prompt; count scales with rounds; tuning is one constant.
- Main chunk creep. Mitigation: stage plan holds numbers only; size check in step 3.

## Security Considerations
- None beyond Phase 0 (progress writes go through the same validated path).

## Next steps
- 2A builds the grouped UI on `BLOCK_STARTS`; 1B/2B append units and update the stage plans.
