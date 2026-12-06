# Review 01 — Phase 1 (reward log data + M3D9), branch `reviewer/reward-log-data`

Scope: `git diff origin/main...HEAD` (commits 230b69d2, e8e8f4e4). Read-only review.
Tests: `npx vitest run src/store src/shop` → 39 files / 314 tests passed (exit 0).

## Findings (by severity)

### 1. MEDIUM — Legacy pending gift is lost when the child moves to another device (CONFIRMED, traced)
- `save-code-codec.ts:510-513` writes M3D8 when the *stored* log is empty, so a child whose only gift is the
  virtual `legacy-{week}` entry exports M3D8. `rw` carries only the week number (`save-code-v7-payload.ts:36`),
  and import rebuilds the week as `{ week }` with no `rewardId`/`at` (`profile-replacement.ts:142`).
- Scenario: old-style purchase (pending, never tapped) → export → import on a new phone / new browser →
  `legacyEntryFromWeek` sees no detail → gift gone. Same-device import is fine (old week record wins by reference).
- Conflicts with owner rule "legacy pre-log purchase must never be lost"; this is the spec's open question 1.
- Fix: include the virtual legacy entry in `rl` (encode from `rewardLog` view when it holds a `legacy-*`
  entry), accepting M3D9 for those children; or materialize it into the stored log on first load. Owner call.

### 2. MEDIUM — 52-entry cap can drop a pending gift (CONFIRMED, traced)
- `reward-log.ts:353-354` `newestRewardEntries` cuts purely by `at`, used by append, merge (`:422`) and advance
  (`reward-log-transaction.ts:79`). Status is ignored.
- Scenario: device log (A) merged with a code log (B, other device or other child) with >52 distinct ids →
  the oldest entries drop even if `pending`/`given`. Also after 52 newer purchases an undelivered gift vanishes.
- Fix: trim `used` first, then `given`, never `pending` (allow log to exceed 52 only with undelivered entries,
  and let the decoder bound stay e.g. 52 + pending or drop `used` before encoding).

### 3. LOW-MEDIUM — Advancing a virtual legacy entry can be a silent no-op loop (CONFIRMED, traced)
- `reward-log-transaction.ts:276-280`: if the stored log already has 52 entries newer than the legacy `at`,
  `newestRewardEntries([next, ...others])` cuts the just-advanced legacy entry, returns `{ ok: true }`;
  next `rewardLogView` re-creates `legacy-{week}` as `pending`. Parent taps "given" forever.
- Reachable when an M3D9 import fills the log while `carryRewardLogInTransaction` keeps the legacy virtual
  (`weeks.newWeek === weeks.oldWeek`, `:250-251`). Fixed by the status-aware cap in #2.

### 4. MEDIUM — Other child's code into a slot mixes / duplicates gifts (PLAUSIBLE, design)
- `profile-replacement.ts:135-149`: `activeId` = the slot's previous child (A); device log of A is merged with
  the code's log (child B). Slot A now lists B's gifts too, while B's slot still holds the same entries with
  independent status → a pending gift can be delivered twice; A's old gifts now appear under B's progress.
- Week record already behaves this way (R221.1), so it is consistent, but the log makes it visible to parents.
- Fix (owner decision): when `decoded.owner.learner` differs from the slot learner, keep only the device log
  (or only the code log); add a test for both children either way.

### 5. LOW — Entries that fail validation are written, then silently dropped (CONFIRMED, traced)
- Purchase writes the entry unvalidated (`reward-purchase-transaction.ts:59-64`), but every read goes through
  `parseRewardLog` → `isValidRewardLogEntry`. A device clock past 2100-01-01 (`MAX_REWARD_TIME`) or a future
  catalog id outside `/^[a-z0-9-]{1,40}$/` → E debited, entry vanishes on reload and on the next log rewrite.
- Fix: clamp `at` / assert the id in `appendPurchaseToRewardLog`, plus a test that all `REAL_REWARDS` ids
  match `REWARD_LOG_ID_PATTERN`.

## Checked and OK
- Atomicity: log append is in the same tx as debit + outbox + week record; refusals write nothing.
- Advance: own tx via `write()`, re-reads log + week in tx, `assertActiveProfile`, `stale`/`final`/`not-found`.
- Clock-back: `advancedEntry` clamps `givenAt >= at`, `usedAt >= givenAt`, so encoded logs always decode.
- Legacy dedupe: purchase writes week `{rewardId, at}` and entry with the same `at` → no virtual duplicate;
  materialized id `legacy-{week}` is deterministic, so two devices dedupe on merge.
- Merge never downgrades; same id + different `rewardId` keeps device copy.
- Strict M3D9 decode: tuple length tied to status, integer status, ids/times/order checked, duplicates,
  0 or >52 rows, unknown keys (via strict V8 importer) rejected; encoder output always passes.
- M3D8 byte-identical when stored log empty (fixture test); M3D2–M3D8 decode paths unchanged.
- Dialog: `'owner' in decoded` covers 8 and 9; export uses `encodeSaveCodeCurrent`.

## Open questions
1. Finding 1 vs open question 1 — owner must choose: lose legacy gift on device move, or emit M3D9 for it.
2. Finding 4 — what should a slot's log be after importing the other child's code?

**Status:** DONE_WITH_CONCERNS
**Summary:** No atomicity/decoder bugs; legacy gift loss on device move, status-blind 52 cap, and cross-child merge need owner decisions/fixes.
**Report:** plans/261205-1310-real-reward-delivery-status/reports/review-01-phase1.md

---

## Re-review — fix commits 75d2041a + 50b92bef (`git diff b0d57b15..HEAD`)

Runs in worktree: `npx vitest run src/store src/shop src/ui` → 91 files / 609 tests passed (exit 0);
`npx tsc --noEmit` → exit 0.

### Original findings
| # | Status | Evidence |
|---|--------|----------|
| 1 legacy gift lost on device move | FIXED (CONFIRMED) | `exportableRewardLog` (`save-code-v9-payload.ts:31-35`) rebuilds `legacy-{week}` from `rewardWeekStart` + `lastRewardPurchase`; export goes M3D9 only then. |
| 2 status-blind cap | FIXED (CONFIRMED) | `trimRewardLog` (`reward-log.ts:75-89`) drops `used` oldest first, then `given`, `pending` last; used by append, parse, merge, advance. |
| 3 legacy advance no-op loop | FIXED for any realistic log (CONFIRMED) | advance now uses `trimRewardLog`; the advanced legacy (now `given`) is dropped only if the log has no `used` entry and 52+ undelivered gifts. |
| 4 other child's code mixes logs | FIXED per Q25 (CONFIRMED) | `profile-replacement.ts:151-163`: other child → only code's log, week kept as `{ week }` (detail stripped, so the slot's old legacy gift cannot reappear); same child / ownerless / reset still merge. |
| 5 invalid entries dropped later | FIXED (CONFIRMED) | `rewardPurchaseInTransaction` clamps `at` and throws before any write on an invalid entry; week record uses the same clamped `at`. |

### Round-trip checks (traced)
- Legacy W, export M3D9 (`rl=[legacy-W]`), re-import on same device: tie on week keeps device record by reference →
  no materialize; merge gives stored `legacy-W`; view dedupes by id → one entry. OK.
- Fresh device import of that code: week `{W}` (no detail) + stored `legacy-W` → one entry; next purchase does not copy a
  legacy (no detail). OK.
- Advance legacy, then buy next week: `legacyEntryFromWeek` sees `legacy-W` in the log → no duplicate. OK.
- Q25 import: slot's previous legacy cannot come back (week detail stripped, device log not read); weekly limit keeps the
  later week number. OK.
- M3D8 byte identity: no purchase → `rewardWeekStart` undefined, stored log empty → `exportableRewardLog` = [] → M3D8
  (fixture test green). Old code with `rw` but no detail → no legacy → M3D8. OK.
- Dialog: `'owner' in decoded` → `codeOwner` for both 8 and 9; M3D2–M3D7 pass `{}`; settings reset calls
  `replaceAllProgress(records)` without options → merge. `ReplaceOptions` threaded through `progress-sync.ts:206-212`. OK.

### New findings
1. **LOW (PLAUSIBLE)** — exported legacy entry is not validated. `exportableRewardLog` builds it from the week record,
   whose parser (`save-schema.ts:136-146`) accepts any non-empty `rewardId` and any integer `at ≥ 0`. A week record with an
   id outside `REWARD_LOG_ID_PATTERN` or `at > MAX_REWARD_TIME` (pre-fix purchase with a clock past 2100, or corrupt data)
   would make the exported M3D9 code fail its own decoder (`payload`), even on the same device. All historic catalog ids
   match the pattern, so not reachable in practice. Fix: `.filter(isValidRewardLogEntry)` in `exportableRewardLog`
   (or clamp the legacy `at`).
2. **INFO (by owner decision Q25)** — after the other child's code goes into a slot, that slot's previous gifts (incl.
   pending) are no longer shown anywhere (old profile orphaned), and the code owner's gifts now exist in both slots with
   separate statuses. This is the chosen behavior; worth one line in the parent-facing copy/docs.
3. **INFO** — the purchase guard now throws (tx aborted, nothing written) instead of returning a refusal; only reachable
   with a non-conforming catalog id. Acceptable; a catalog-id-vs-pattern test would catch it at build time.

### Verdict
**Ready to merge.** All five original findings are fixed and tested; no new correctness bug on realistic data.
New finding 1 is a cheap optional hardening (one filter line) that can ride along or follow up.

**Status:** DONE
**Summary:** Fixes verified; 609/609 tests and typecheck green; one low, practically unreachable hardening nit.
**Report:** plans/261205-1310-real-reward-delivery-status/reports/review-01-phase1.md
