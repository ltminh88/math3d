# Development roadmap

Status snapshot 2026-12-24 (main at #430). What changed for the child is listed in
`docs/project-changelog.md`; this file tracks the English work (islands, two modes, workbook,
book packs), the maths plan and the open tail across all plans. Nothing here starts without a
reviewer TASK or a direct order from the author.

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
- LOOK workbook (`plans/261203-2100-look-workbook-practice/`, completed): 21 stages (#158, #171,
  #190), item kinds #159, #160, #164, #167, content #168, #191, pack #206. The kinds deferred at
  first came later: stickers to place (#258), colour by text (#281, #290, #312), capital and small
  letter (#296), "who shows the value" (#355, #357, #363). A picture crossword stays deferred,
  picture-order stories are dropped (Q33).
- LOOK extra exercises (`plans/261217-1610-look1-extra-exercises-book-plus-30-percent/`, done):
  57 stages, live since 2026-12-19.
- Book packs (`plans/261207-2100-english-book-pack-build/`, completed): code #206, #195, #209,
  #213; the packs `cec`, `look`, `look-wb` and `look-ex` are built locally, reviewed and live.
  Open: a backup of `.english-pack/` off this machine (the author decides where), one letter image
  with thin strokes to recut, the children's play-test feedback.

## Toán 3 KNTT: đủ dạng bài (math)

Plan: `plans/261130-1530-math3-full-exercise-types/`. Phases 1–11 merged (#127, #135,
#137, #138, #140, #148, #149, #150, #161, #162, #163, #165); Phase 12 re-audit + docs done (#170).
Coverage after #430: 488 of 490 machine-doable exercise-type uses.

Follow-ups from `reports/audit-math-sgk-coverage-after.md`:

| Lesson | Gap | State |
|---|---|---|
| B7 | kilograms read off a scale | done (#430): `meas-kg-read`, asked in the lesson, not counted for its stars |
| B34 | combine jugs to reach a volume | done (#337): `pick-jugs` form in `meas-ml-calc` (T3) |
| B42 | filter ×/: and bracket expressions by a threshold | done (#340): filter form for `expr-order` / `expr-brackets` (T3) |
| B46 | digit cards | not chosen by the author (2026-12-23) |
| B80 | data table with money | done (#338): savings money context (thousands of đồng) for `table-read` / `table-sums` |

## Every screen fits (phones, iPads, laptops)

No plan of its own; measured question by question in both languages.

| Part | State |
|---|---|
| Practice dialog on phones and iPads | done (#422, #423, #425, #427) |
| Ten maths levels on phones, sideways and upright, with Safari's bars and beside a notch | done (#430) |
| Walking world and big map on phones held sideways | done (#430) |
| Six step-card levels on iPads, with Safari's bars | in work (muse-min) |
| Shop, sticker book, settings and profile picker on phones; the practice dialog on phones over 900 px high | in work (muse-88) |
| Small letters inside pictures on phones | next (muse-88) |
| Sums and unit names in one piece in every remark, hint and story | in work (reviewer) |
| The other screens on iPads with Safari's bars | next (muse-min) |
| A round on the children's own iPad and phone | author |

## Open tail (all plans)

| Plan | Item | Waits for |
|---|---|---|
| 261018-1917 phase 18 | real-device perf (iPad 9th gen, Windows i5); kid playtest + Lighthouse PWA check; old domain Q1 (CSP/security headers done, in `public/vercel.json`) | author |
| 261018-1917 phases 16–17 | Supabase backend, parent accounts, sync | deferred by the author 2026-11-24 |
| 261024-1515 phase 04 | QA p-9 (stars feel strict) and the author look/difficulty sign-off; m-6, m-7 and p-1 to p-4 are fixed, m-8 stays as it is (2026-12-09) | author |
| 261031-1933 phase 09 | Author review of chapter 2 | author |
| 261113-1951 phase 14 | Timed playthrough and author review (templates blank) | author |
| 261130-1615 S8 | Price review of rewards and shop: the extra book adds 57 stages that pay coins, so a child earns more than when the prices were set | play data, then author |

The reviews, the sign-off and the device check fit in one sitting with the children on the real
iPad.

## Not chosen

A Look card in the mode-1 English home and more books for the grade-1 child: asked on 2026-12-23,
the author chose the kilogram question instead.
