# Replay half pay (owner rule Q27)

Rule: within one local day the first play of a stage / lesson / daily set pays in full; every
later run of the same key that day pays half its coins.

## Design

- `src/learning/replay-pay.ts` (pure): play keys `level:<levelId>:<stage>` (math levels and the
  English books `island` = CEC, `look`, `look-wb`), `lesson:<n>`, `daily`; the `PlayedToday`
  record `{ day, keys }`; `withPlayed` (a record from another day is dropped first, so a new day
  resets); `sanitizePlayedToday`; `replayCoins`; and the one-run pay flag
  (`setRunReplayHalf` / `runReplayHalf`).
- Day key: `dayNumber(Date.now())` from `learning/daily-intervals.ts` — the same local-calendar
  day number the daily bonus/streak (`commitDailyRun`) uses.
- Played set storage: meta row `played-today:<profileId>` (`metaPlayedTodayKey`, save-schema),
  written by `GameStore.markPlayedToday(key, day)` through `store/played-today-transaction.ts`
  (read fresh inside the write). Loaded into `GameSnapshot.playedToday` only when the row is
  present and well formed — missing or malformed = nothing played; no migration. Not in the
  delta/outbox and not read by any save-code payload (payloads pick fields explicitly).
- `src/ui/replay-pay-gate.ts`: at run start decides `half` from the snapshot and sets the run's
  pay flag; the run's first recorded answer marks the key (a run left before any answer is not a
  play); `end()` clears the flag. Wired in `levels/shared/level-host-ports.ts` (every level and
  English stage run), `ui/practice-run.ts` (lesson + daily via a new `playKey` option).
- `questionReward` (scoring.ts) applies the flag after the reward policy. Every reward a run shows
  or stores goes through it (recorder, level celebration tallies and pops, practice-run wallet,
  daily pops), so the card, the pop, the HUD and the wallet agree.

## Rounding

`replayCoins(c) = c > 0 ? max(1, floor(c / 2)) : 0`, applied after the existing policy:
first-try 5 → 2, second try 2 → 1, CEC grade-3 'half' first-try 2 → 1, praise-only / 0 stays 0.
A paying answer never drops to 0 (no zero tier).

## XP

Unchanged. XP feeds only the player level (`levelForXp`: HUD, level-up toast, webmcp); nothing
buys or unlocks a reward with XP.

## Not changed (judgement calls)

- First-clear level bonus: once per level ever, can't be farmed — left full.
- Daily +10 finish bonus: already once per day — unchanged; a second daily set pays half per answer.
- Bridge quiz (frozen rewards) and quick-check are not part of the rule.
- Shop prices, quitting mid-run (answered rounds keep their coins).

## UI note

`ui/replay-pay-strings.ts`: vi "Chơi lại hôm nay: nhận 1/2 xu", en "Played again today: half coins".
Shown on the level-done toast, the lesson finish screen and the daily finish screen, under the
coin line, only on a half-pay run.

## Tests (red on assertions first, then green)

- `src/learning/replay-pay.test.ts`: per-key/same-day, different stage/book, lesson + daily keys,
  new day resets, sanitize (old/malformed), rounding, questionReward under replay (XP unchanged),
  recorder stores halved T/E coins.
- `src/store/played-today-store.test.ts` (indexeddb + memory): no field on a fresh profile, marks
  + day reset, persists across reopen, malformed old row loads as nothing, per child, save code
  byte-identical with and without played state.
- `src/ui/replay-pay-gate.test.ts`: first run full / second same-day half, other stage full, next
  day full, quit before answer is not a play, lesson per lesson, second daily set half, flag reset
  on end, per child.
- No existing test edited.

## Commands

- `npx tsc --noEmit` → 0
- `npm run lint` → 0 (10 pre-existing warnings in tests/e2e)
- `npx vitest run` → 0 (427 files, 3480 passed, 4 skipped)
- e2e desktop-chromium, 20 specs (daily, daily-english, lesson, all level specs, shop-purchase,
  two-profiles-reward-rule, two-child-profiles, look-wb true-false, quick-check, quest-chain,
  save-code-full-progress) → exit 1: 65 passed, 19 failed, 41 min on a loaded machine.
  - 3 failures PIN THE OLD PAY FOR A SAME-DAY REPLAY (rule conflict, needs owner/reviewer call):
    - `tests/e2e/daily-practice.spec.ts:404` "day 1 → replay → day 2 …": line 442 expects `#coins`
      110 after a same-day second daily set; got 80 (second set paid half).
    - `tests/e2e/lesson-practice.spec.ts:370` (run B2) and `:442` (run B7): line 417/470 expect
      "+30 xu" on a same-day lesson replay; got "+12 xu" + the half-pay note.
  - 16 failures are renderer/timeouts, not pay: `.level-layer` never got `data-draw-calls`
    (forest, garden, tower, workshop, field), geometry-leak polls timing out, trace-letter
    `mouse.move` 240 s timeouts (two-child-profiles), save-code-full-progress and shop-purchase
    timeouts. Not rerun on origin/main to confirm (another ~40 min).
  Existing e2e tests were NOT edited (brief: stop and report).

## Concerns

- Importing a save code creates a new profile id, so that day's played set starts empty again
  (parent action only).
- Two open tabs: the decision reads the tab's snapshot at run start; the mark itself merges in the
  store.

## Review follow-up (APPROVE_WITH_NITS)

- N1: `level-host-ports.ts` close calls `replay.end()` before `ui.unmount()`; test
  `level-host-ports-replay-pay.test.ts` "ends the gate even when unmounting the overlay throws"
  (red on the old order: end called 0 times).
- N2: `withPlayed` keeps a stored record from a later day (a mark for an older day never
  overwrites it); test in `replay-pay.test.ts` (red on the old code).
- N4: origin reference removed from the `replay-pay.ts` header.
- N5: wiring tests `src/levels/shared/level-host-ports-replay-pay.test.ts` (gate key = own level +
  stage, played on record, end on close) and `src/ui/practice-run-replay-pay.test.ts` (play key,
  played on answer, end + `replayHalf: true` on finish, leave before an answer ends without a mark);
  the recorder test now asserts both T (`coins` 2) and E (`eCoins` 4).

## e2e values for the new rule (NOT applied; waiting on owner Q28)

- `tests/e2e/daily-practice.spec.ts`: :442 `'110'` → `'80'`; :451 `'170'` → `'140'`;
  :464 `'230'` → `'200'` (the same-day second set pays 10 × 2 = 20 instead of 50).
- `tests/e2e/lesson-practice.spec.ts`: :417 `'+30 xu'` → `'+12 xu'`; :425
  `String(runs * 30)` → `String(30 + (runs - 1) * 12)` and update the comment at :418-424 (first
  run of the day 6 × 5 = 30, every same-day replay 6 × 2 = 12); :470 `'+30 xu'` → `'+12 xu'`;
  :471 `'60'` → `'42'`.

## Owner approved (Q28): e2e specs updated

- Merged origin/main (conflicts were import lines only in `level-host-ports.ts` and
  `lesson-practice.ts`: kept both `replay-pay` and `run-start-seed`).
- Applied the values above. In lesson B2, the final screen is always a replay (13 skills never fit
  one 6-item run), so `'+12 xu'` holds there.
- `npx tsc --noEmit` 0, `npm run lint` 0, `npx vitest run src/learning src/store src/ui
  src/levels/shared` 0 (162 files, 1198 tests), e2e desktop-chromium (daily-practice,
  lesson-practice, daily-practice-english, shop-purchase, two-profiles-reward-rule,
  english-stage-map) exit 0, 48 passed.
