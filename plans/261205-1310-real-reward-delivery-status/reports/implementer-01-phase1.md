# Implementer 01 — Phase 1 (PR1) reward log + M3D9

Branch `reviewer/reward-log-data` (worktree `.claude/worktrees/agent-a98ed5095feae2946`), commits
230b69d2 (pinned M3D8 fixture, generated from unchanged main) and e8e8f4e4 (feature). Not pushed.

## Done
- `src/store/reward-log.ts` (pure): types, `nextStatus`, `advancedEntry` (stamps clamped to >= previous
  stamp so a clock turned back never yields an undecodable code), `parseRewardLog`, `appendRewardEntry`
  (newest first, cap 52), `legacyEntryFromWeek`, `rewardLogView`, `mergeRewardLogs`, `metaRewardLogKey`.
- `reward-log-transaction.ts`: purchase append (copies an old-style week purchase first),
  `advanceRewardEntryInTransaction` (re-read in tx; `stale` / `not-found` / `final`),
  `carryRewardLogInTransaction` (import/reset merge).
- Purchase tx writes the pending entry with the debit; `GameStore.advanceRewardEntry(entryId, from)`.
- Snapshot: `rewardLog` (view incl. virtual legacy) + `storedRewardLog`; both omitted when empty
  (keeps existing snapshot `toEqual` tests intact; phase 2 treats absent as empty).
- M3D9 payload + codec (`encodeSaveCodeCurrent`), dialog uses it and accepts owner on 8|9,
  `errorVersion` text (vi/en) asks to reload.
- Owner decisions applied: legacy entry not carried until first advance; reset keeps the log.
- Extra: on import, if the code's newer week would hide a device legacy pending purchase, it is
  materialized into the log so the gift is not lost.
- Docs: code-standards, recovery-notes, system-architecture, changelog.

## Deviations
- `used` requires `givenAt` (tuple length = 4 + status); the plan allowed `givenAt` optional for
  status 2, but nothing can produce that and one strict shape keeps decoding simple.

## Blocker — 5 existing tests red (need owner OK)
These assert "version 9 is an unknown version" and cannot hold once M3D9 exists; moving them to
10 (same as the approved save-code-v8 change) was refused by the edit guard as outside the
allowed list:
- save-code-codec.test.ts:139 (`M3D1-`→`M3D9-`), save-code-v2.test.ts:167 (`M3D2-`→`M3D9-`),
  save-code-v4.test.ts:187-188, save-code-v5.test.ts:290-291, save-code-v7.test.ts:76-77.
Proposed fix: 9 → 10 in each (intent "future version rejected" unchanged).

## Verification
tsc 0 · lint 0 (10 old warnings) · store/shop/save-code group 309 pass / 5 fail (above) ·
full unit 3145 pass / 5 fail (same) · e2e save-code specs desktop-chromium 8/8 pass ·
coverage not measured (no coverage tool installed).
