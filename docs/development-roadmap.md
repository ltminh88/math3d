# Development roadmap

Status snapshot 2026-12-09 (main at #227). The math batches are tracked in
`docs/project-changelog.md`; this file tracks the English work (islands, two modes, workbook,
book packs) and the open tail across all plans. Nothing here starts without a reviewer TASK or a
direct order from the author.

## English Island (parent plan)

Plan: `plans/261126-0700-english-island/` — completed.

| Phase | What | Status |
|---|---|---|
| 0 | Shared contracts (pack contract, skill entries) | done (#80) |
| 1A | Island region, level shell, gate, map | done (#82) |
| 1B | Exercise engine + tap-only UI | done (#81) |
| 2A | Own CEC content, stages 1–8 | done (#85) |
| 2C | Audio clips (Kokoro `af_heart`, 232 clips) | done (#90 seed, #91 all) |
| 3B | Speech + pack client | done (#84) |
| 6 | English in daily practice | done (#94) |
| 4 | Book pack function + deploy | done (#151 handler, #195, #206, #209; real packs: book pack plan below) |
| 5 | Parity + docs | done (#123; parity recaptured after #82) |

## Two English modes + Look island

Plan: `plans/261126-2130-english-two-modes-look-island/` — completed.

| Phase | What | Status |
|---|---|---|
| 1 | Engine per-book split (`EnglishBook` descriptor) | done (#97) |
| 2 | Mode select + English home | done (#105) |
| 3 | Look island region + level shell; "Sắp ra mắt" gate | done (#110, #111) |
| 4 | Look's own content, skills, stickers | done (#114) |
| 5 | Look audio clips (`--book look`) | done (#120, #121) |
| 6 | Per-book pack function | done (#151 serves `cec`, `look`, `look-wb`; #195 overlap gate) |
| 7 | Parity + docs | done (#123; parity recaptured after #105, #110, #111, #114) |

## English island expansion, workbook, book packs

- Expansion (`plans/261130-1445-english-island-expansion/`, completed): one stage per book unit —
  CEC 49 stages, LOOK 52 (#125, #126, #128, #130, #132, #134, #136), 2-star gate with
  grandfathering, spaced review, letter tracing (#139, #144) and three new kinds (#143), audio
  (#147, #172), pack server (#151).
- LOOK workbook (`plans/261203-2100-look-workbook-practice/`): 21 stages open (#158, #171, #190),
  item kinds #159, #160, #164, #167, content #168, #191, pack #206. Open: parity check of the
  workbook widgets; deferred activity kinds (read-and-draw, value check,
  upper/lower pair) need an owner decision; picture-order stories dropped (Q33).
- Book packs (`plans/261207-2100-english-book-pack-build/`, completed): code #206, #195, #209,
  #213; packs `cec`, `look` and `look-wb` built locally, reviewed (0 blocking) and live on prod.
  Open notes: an off-machine backup of `.english-pack/`, a thin-stroke letter image to recut, the
  child's play-test feedback.

## Toán 3 KNTT: đủ dạng bài (math)

Plan: `plans/261130-1530-math3-full-exercise-types/`. Phases 1–11 merged (#127, #135,
#137, #138, #140, #148, #149, #150, #161, #162, #163, #165); Phase 12 re-audit + docs done (#170).
Coverage after #171: 98,8 % of machine-doable exercise-type uses.

Proposed follow-ups (not planned; from `reports/audit-math-sgk-coverage-after.md`):

| Lesson | Gap | Proposal |
|---|---|---|
| B7 | kg reading (clock and calendar linked in #171) | a kg reading form (author decision, M4) |
| B34 | combine jugs to reach a volume | done: `pick-jugs` form in `meas-ml-calc` (T3), PR #337 |
| B42 | filter ×/: and bracket expressions by a threshold | done (#340): filter form for `expr-order` / `expr-brackets` (T3) |
| B46 | digit cards | link `num-place-value-10000` to B46 (author decision) |
| B80 | data table with money | done in #338: savings money context (thousands of đồng) for `table-read` / `table-sums` |

## Open tail (all plans)

| Plan | Item | Waits for |
|---|---|---|
| 261018-1917 phase 18 | real-device perf (iPad 9th gen, Windows i5); kid playtest + Lighthouse PWA check; old domain Q1 (CSP/security headers done, in `public/vercel.json`) | author |
| 261018-1917 phases 16–17 | Supabase backend, parent accounts, sync | deferred by the author 2026-11-24 |
| 261024-1515 phase 04 | QA m-6, m-7, m-8, p-1..p-4, p-9; author look/difficulty sign-off | m-7, m-8, p-9 and sign-off: author |
| 261031-1933 phase 09 | Author review of chapter 2 | author |
| 261113-1951 phase 14 | Timed playthrough and author review (templates blank) | author |
| 261130-1615 S8 | Real-reward price review | 1–2 weeks of play data |
| 261203-1430 phase 4 | Own girl model (today: recolour + ponytail) | owner: is the recolour enough? |

## Possible follow-ups (not planned)

A Look card in the mode-1 English home. Needs an author decision first.

Review shop prices: the extra book adds 57 reward-bearing stages, so coin income
per child grows; check the shop price ladder against the new income.
