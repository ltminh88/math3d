# Implementer report — E8 English remeasure + docs

Branch `reviewer/e8-english-remeasure-docs` from `origin/main` `1dcdca5a`. Local commit only, not pushed.

## Change
- `reports/english-repeat-after.md|.json` regenerated on current main (`REPEAT_REPORT=1`). The same run
  also rewrites `english-repeat-before.*` with today's content and the pre-E2 draw; those two files
  were restored from git so the E2 "before" stays as committed.
- `reports/english-repeat-final.md` (new): E1 baseline (`18b5244f`) → E2-after (`8129d93d`) → final,
  per book and group, targets, and every stage still above 10% with the slot that holds it.
  The slot floor column came from a throwaway vitest file (slot pools via `slotPool`, drawn in
  `simulateEnglishStageRuns`), deleted before commit.
- `docs/code-standards.md` English section: three books, real stage/skill/round/clip counts,
  gates (`LOOK_WB_READY_STAGES`, `LOOK_WB_PREREQ`), planner + run-start seed, anti-repeat draw,
  pack rotation, replay half pay, the "add a sentence" steps (vocabulary rule, collect-items,
  `/tmp/kk-venv`, generate-clips, manual orphan cleanup, golden re-pin), and the pack tools that
  now exist (`pack:build`, `pack:check-overlap`, `pack:emit`). Every number checked against code.
- `docs/project-changelog.md`: one 2026-12-07 entry for E1–E7, workbook opening, #189/#192.
- `plan.md`: E1–E8 → completed; M rows unchanged.
- No test or game code edited.

## Final numbers (10 runs per stage)
| book | stages | in-run E1 → E2 → final (forced) | avoidable stages | seen % E1 → E2 → final | ≤ 10% stages |
|---|---|---|---|---|---|
| CEC | 49 | 366 → 119 → 119 (119) | 0 | 43.8 → 43.4 → 42.5 | 7 |
| LOOK | 52 | 252 → 20 → 0 (0) | 0 | 29.5 → 26.2 → 19.1 | 16 |
| look-wb | 21 (3 before) | 3 → 0 → 0 | 0 | 22.9 → 6.3 → 7.1 (stages 1–3: 4.2) | 15 |

Target 1 (0 avoidable in-run repeats): met in all 122 stages. Target 2 (≤ 10% seen in 5 replays):
met in 38 / 122; misses are small slot pools (CEC letter/trace slots of 1–4 questions, LOOK
listen-choose-sentence 8–9 per unit drawn 2.7×/run, LOOK Starter pattern, LOOK reading, a few
workbook phonics/spell slots).

## Commands
| Command | Exit |
|---|---|
| `REPEAT_REPORT=1 npx vitest run tools/practice/english-repeat-report.test.ts` | 0 (14 passed) |
| `npx tsc --noEmit` | 0 |
| `npx vitest run tools/practice/english-repeat-report.test.ts` | 0 (12 passed, 2 skipped) |

## Found, not fixed (outside E8)
- `tools/english-audio/clips-look.json` holds 4 stale entries (`ice`, the old chicken-can't-swim
  line, the two "Yes, …" cinema/skirts answers from E4 PR b), and two orphan mp3s remain in
  `public/english-audio/look/` (`yes-there-is-is-there-a-cinema-c86220e6.mp3`,
  `yes-they-are-are-these-your-skirts-0da6a4c4.mp3`). No test catches it; harmless at run time.
- `pack:check-overlap` runs for `cec` and `look` only, not `look-wb`.
- Daily planner: `en-lwb-*` keys are not in `LOOK_SKILL_IDS`, so they pass the CEC (island) gate,
  not the LOOK gate. Probably unreachable in practice; worth a look.
