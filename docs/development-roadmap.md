# Development roadmap

Status snapshot 2026-12-30 (main at #490). What changed for the child is listed in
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

## Twice as many different English questions

Plan: `plans/261224-1440-english-twice-as-many-questions/`, approved on 2026-12-24.

| Phase | What | Status |
|---|---|---|
| 1 | Something new before anything repeats; the game remembers 72 questions per skill | done (#436) |
| 2–5 | Existing kinds for CEC and LOOK; more words, sentences and texts in all four books | done (#449) |
| 6 | Measured again and documented | done; closes with the release |

Over 20 runs of each of the 179 stages a child meets 20 057 different questions instead of
10 455, and meets one again within five runs 4 times in 100 instead of 36. The 1 347 recordings
made for them were checked by machine; nobody has listened to them yet.

## Maths for the grade-1 child

Plan: `plans/261227-1200-grade1-maths/` (#455): six blocks, 29 stages, things to count by touch,
questions read aloud. Approved by the author on 2026-12-27.

| Phase | What | Status |
|---|---|---|
| 1 | The level, the second tab, the loudspeaker, daily practice, save code; one sample stage | done |
| 2–4 | Things to count by touch; stages 1–6, numbers to 10; stages 7–12, adding and taking away within 10 | done |
| 5 | Every question read through and measured; all six blocks released on 2026-12-29 | done; the author still watches one sitting on the real iPad |
| 6 | Stages 13–17, numbers to 100; stages 18–21, adding and taking away to 100 | done |
| 7 | Stages 22–25, shapes and places; 26–29, lengths, full hours, days of the week | done |

A block opens whole or not at all: its stages are listed in `GRADE1_READY_STAGES`.

## Practice test for the end of term 1

Plan: `plans/261229-0200-practice-test-end-of-term-1/` (#487): ten questions and a mark out of ten
for each child, no hints, no coins. On main since 2026-12-29.

## Vietnamese for the grade-1 child

Plan: `plans/261229-1400-vietnamese-grade1/`, approved by the author on 2026-12-29: 24 stages behind
a third tab, opened block by block. All of them are open on main: stages 1–12 since 2026-12-30
(#490, #492–#495, #497, #499), stages 13–24 since 2026-12-31 (#502). The daily practice deals at most
seven maths and five Vietnamese questions out of fifteen, the rest English. Open: a look on the real
iPad (does a Vietnamese voice speak in the installed app?). Its practice test for the end of term 1
(`plans/261230-2230-vietnamese-practice-test-term-1/`) is on main since 2026-12-31 (#507).

## Vietnamese for the grade-3 child

Plan: `plans/261231-0825-vietnamese-grade3/`, approved by the author on 2027-01-01: 18 stages in five
blocks, opened block by block. On main since 2027-01-02, still closed: the page, the door, the save
slot and the four stages of block 1 (#518), the daily practice and the parents' progress (#521).
Next: two more ways to answer in stage 2 (tap a word in its sentence, sort words into groups), then
block 1 opens. By the plan, block 2 is written once the child has played block 1.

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
| Practice dialog on phones and iPads | done (#422, #423, #425, #427, #444, #447) |
| Ten maths levels on phones, sideways and upright, with Safari's bars and beside a notch | done (#430, #434, #442) |
| Ten maths levels on iPads, with Safari's bars | done (#433, #442, #444) |
| English questions on phones and iPads | done (#440) |
| Walking world and big map on phones | done (#430, #453); on phones under 720 px wide held sideways and on upright iPads the map's stage list still scrolls (muse-88) |
| Shop, sticker book, settings and child picker on phones and iPads | done (#433, #434) |
| Small letters inside pictures | done (#442) |
| Laptops and Android tablets | done (#447, #453) |
| A window shared with another app | done (#453, #454) |
| Taps: twice, slipped, beside a resting finger; pinches | done (#442, #443, #448) |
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
the author chose the kilogram question instead. On 2026-12-27 the author chose maths for the
grade-1 child as the next large piece of work, on 2026-12-29 Vietnamese for the same child.
