# Development roadmap

Status snapshot 2026-12-05. The math batches are tracked in
`docs/project-changelog.md`; this file tracks the English work (island + two modes),
which is the open tail of the repo, plus the math follow-ups the last re-audit left. Nothing here starts without a reviewer TASK or a
direct order from the author.

## English Island (parent plan)

Plan: `plans/261126-0700-english-island/`.

| Phase | What | Status |
|---|---|---|
| 0 | Shared contracts (pack contract, skill entries) | done (#80) |
| 1A | Island region, level shell, gate, map | done (#82) |
| 1B | Exercise engine + tap-only UI | done (#81) |
| 2A | Own CEC content, stages 1–8 | done (#85) |
| 2C | Audio clips (Kokoro `af_heart`, 232 clips) | done (#90 seed, #91 all) |
| 3B | Speech + pack client | done (#84) |
| 6 | English in daily practice (max 2 items/run) | done (#94) |
| 4 | Book pack function + deploy | pending — reviewer |
| 5 | Parity + docs | docs done (this PR); parity pending — reviewer |

## Two English modes + Look island

Plan: `plans/261126-2130-english-two-modes-look-island/`.

| Phase | What | Status |
|---|---|---|
| 1 | Engine per-book split (`EnglishBook` descriptor) | done (#97) |
| 2 | Mode select + English home | done (#105) |
| 3 | Look island region + level shell; "Sắp ra mắt" gate | done (#110, #111) |
| 4 | Look's own content, skills, stickers | done (#114) |
| 5 | Look audio clips (`--book look`) | done (#120) |
| R180 | Daily speaker looks in both audio maps | done (#121) |
| 6 | Per-book pack function | pending — reviewer |
| 7 | Parity + docs | docs done (this PR); parity pending — reviewer |

## Toán 3 KNTT: đủ dạng bài (math)

Plan: `plans/261130-1530-math3-full-exercise-types/`. Phases 1–11 merged (#127, #135,
#137, #138, #140, #148, #149, #150, #161, #162, #163, #165); Phase 12 re-audit + docs done.
Coverage: 98,2 % of machine-doable exercise-type uses (75 / 81 lessons fully covered, 5
partial, 1 drawing-only). Parity recapture after the UI merges stays with the reviewer.

Proposed follow-ups (not planned; from `reports/audit-math-sgk-coverage-after.md`):

| Lesson | Gap | Proposal |
|---|---|---|
| B7 | grade-2 clock, calendar, kg reading | link the existing clock/calendar skills to B7; a kg reading form (author decision, M4) |
| B34 | combine jugs to reach a volume | `pick-jugs` form in `meas-ml-calc` (T3) |
| B42 | filter ×/: and bracket expressions by a threshold | filter form for `expr-order` / `expr-brackets` (T3) |
| B46 | digit cards | link `num-place-value-10000` to B46 (author decision) |
| B80 | data table with money | money context for `table-read` / `table-sums` |

## What "pending — reviewer" means

- **Pack function (parent Phase 4)**: the server function `api/english-pack.mjs`
  does not exist in the repo yet. The client and the contract are shipped; the
  function, the pack build tooling (`build-pack.mjs`, `check-overlap.mjs`,
  `emit-pack-function.mjs`) and the deploy step are the reviewer's work. No deploy
  today ships a pack and no deploy step is needed for one.
- **Per-book pack (two-modes Phase 6)**: the same function serving both books
  (`book` whitelist, per-book pack build and overlap check). Also the reviewer's.
- **Parity**: baselines are re-shot by the reviewer after the `parity-change` PRs
  (#105, #110, #111); Muses never touch baselines.

## Possible follow-ups (not planned)

From the two-modes Phase 7 spec: a Look card in the mode-1 English home; per-child
profiles. Both are out of scope for the current plans — they need an author decision
first.
