# Review 02: Phase 2 (parent PIN + gift UI), branch reviewer/parent-pin-gift-ui

Base: origin/reviewer/reward-log-data (PR1 #173). 4 commits, 28 files, +1962/-69.
Checks run: `npx vitest run src/store src/shop` = 47 files / 387 tests pass; `tsc --noEmit` clean.
E2E not run (read-only review).

## Verdict: NOT ready to merge (1 high, 1 medium). Everything else is minor.

## Findings

### H1. A stale tab wipes the PIN, the lock AND the reset trace on any settings write (CONFIRMED)
- `src/store/settings-store.ts:124-127` `update()` writes `{...current, ...patch}`, where `current`
  is the tab's in-memory copy loaded at boot. `parentPin` now lives in that same blob
  (`settings-store.ts:30`, `:86`), but only `parent-pin-settings.ts` re-reads storage.
- Scenario (reproduced with tsx against the real modules): tab A open; in tab B the parent sets the
  PIN, child then makes 5 wrong tries (locked). In tab A the child toggles sound (or the game itself
  writes `questCollapsed`, `playMode`, `lang`, quick-check state: `hud.ts:99`,
  `menu-language-start.ts:43`, `quick-check-run.ts:153/169`, `i18n.ts:91`...). Result:
  `hasPin false, locked 0, resets []`. The next gift step shows "Đặt mã PIN phụ huynh mới", the
  child sets one and advances the status, with no reset line in either child's history.
  Also happens innocently: parent sets the PIN in one tab, another tab is still open -> PIN gone.
- Violates owner decisions "other tab can't bypass" and "reset leaves a trace".
- Fix (simplest): store the PIN under its own key (e.g. `math3d.parentPin`) read/written only by
  `parent-pin-settings.ts`; drop it from `Settings`/`sanitizeSettings`. Alternative: in
  `update()`, when the patch has no `parentPin`, re-read the stored `parentPin` before writing.
  Add a unit test: two settings stores on one storage, PIN set via B, `A.update({sound:false})`,
  assert PIN/lock/resets survive.

### M1. `set()` overwrites an existing PIN without the old one (stale "set" screen) (CONFIRMED by code, needs 2 tabs)
- `src/store/parent-pin.ts:67-80` `setPin` and `parent-pin-settings.ts:64-67` never check that a
  hash already exists; `shop-pin-entry-flow.ts:62-66` calls `access.set` from a `set-confirm`
  screen decided when the keypad opened.
- Scenario: tab A opens the keypad while no PIN exists (purpose `set`). Parent sets a PIN in tab B.
  In tab A the child types any non-trivial PIN twice -> it replaces the parent's PIN (no old PIN,
  no trace) and the step runs.
- Fix: `access.set` refuses when `fresh()` has a hash unless called from a verified change / just
  after reset (e.g. `set(pin, {replace: true})` only from the `change-old` path), and the flow
  falls back to `verify` with a short notice. Test it in `parent-pin-settings.test.ts`.

### L1. Gift step button labels read as states, not actions (CONFIRMED)
- `shop-gifts-markup.ts:41` button text = next status label ("Đã trao", "Đã dùng xong"), next to the
  current chip "Chờ trao". A row reads "Chờ trao [Đã trao]" which looks like a contradiction to a
  parent. Suggest "Trao quà" / "Đánh dấu dùng xong" (keep the label in the PIN context line).
- `shop-gift-strings.ts:16` "Đổi ngày {date}" can read as "change the date"; prefer
  "Đổi quà ngày {date}".

### L2. Messages lost on edge paths (CONFIRMED, minor)
- `shop-gift-actions.ts:80` when the PIN was just set but the step is stale/not-found, the message is
  only `stale`; the parent is not told the new PIN was saved. Prefix `pinSaved` when `pinWasSet`.
- Lock notice is static ("Thử lại sau 60 giây" never counts down) and keys stay active while locked;
  acceptable, the store refuses, but a disabled OK or a refresh on tap would be clearer.

### L3. Trivial-PIN rule misses wrap-around runs (PLAUSIBLE, nit)
- `parent-pin.ts:57-61` catches 0000/1234/9876 but not 7890/8901/0987 or 1212/1122. Owner asked for
  "0000, 1234, sequences", so this meets the decision; mention only.

### L4. E2E plaintext check can flake (PLAUSIBLE, nit)
- `tests/e2e/real-reward-delivery-pin.spec.ts:93` `not.toContain('0582')` scans a random 32-hex salt +
  8-hex hash; ~0.06% chance the substring appears. Assert on the parsed object instead (no key holds
  the PIN; `hash` !== '0582').

## Checked and OK
- Hash/salt: salted, 2000-round FNV-1a, 16-byte `getRandomValues` salt, strict hex patterns in
  sanitize; no `crypto.subtle`. PIN digits never reach DOM attributes, aria labels (dots give a
  count only), status/announce text, console, or persisted view state (`openShop` drops `view.pin`).
- Lockout: 5 wrong -> 60 s, stored; re-read on every call, so reload and a second tab's PIN ops
  respect it (except H1). Counter resets on success and when the lock starts. Clock turned back is
  capped at 60 s (`parent-pin.ts:102`); clock forward ends the lock (inherent, acceptable).
- Double tap / keyboard: `busy` guard serialises dispatch; Enter on a focused button stays a click;
  Ctrl/Meta/Alt ignored. Keyboard Enter on "Quên mã PIN" skips the 3 s hold by design; it still asks
  for confirmation and leaves the trace, and every status step after a reset needs the new PIN.
- Reset: works while locked, appends a timestamp (max 10), shown in both children's history;
  the step runs only after a new PIN is set twice.
- Stale view / legacy entries: store re-checks `from` in-transaction; stale shown; legacy-{week}
  passes the `STATUSES` guard and advances (PR1 test).
- PR1 one-liner `game-store.ts:226` (refresh also on refusal): safe. Runs inside the serialized
  `write`, read-only reload, covered by the new test in `reward-log-transaction.test.ts:116`. Only
  side effect: a refresh failure on a refused step now surfaces as "failed" instead of "stale".
- Touch: keypad 56 px min (grid + `.pin-key`), other PIN/gift buttons 44 px, phone-landscape layout
  puts text beside the keypad; both e2e specs measure it.
- Tests assert behaviour (advance called/not called, stored state, messages, cross-tab lock);
  e2e covers wrong PIN, lock across reload, 3 s hold, reset trace in both profiles.
- File sizes: all source files <200 lines except `shop-gifts-and-pin-keypad.css` (210, CSS) and
  `game-store.ts` (321, pre-existing).

**Status:** DONE
**Summary:** Not ready to merge: H1 (stale tab settings write wipes PIN, lock and reset trace; reproduced) and M1 (stale set screen overwrites an existing PIN) break the owner's "other tab can't bypass" and "reset leaves a trace" rules. Rest is solid; minor string/edge-message nits.
**Report:** plans/261205-1310-real-reward-delivery-status/reports/review-02-phase2.md

---

## Re-review: fix commit 14cc4aad (diff 7fcd6491..14cc4aad, 19 files)

Checks: `npx vitest run src/store src/shop` = 47 files / 397 tests pass; `tsc --noEmit` clean.
H1 and the storage fallback were re-run with tsx against the new modules.

### Verdict: NOT ready to merge. H1, M1 and L1-L4 are fixed, but the fix adds R1 (small, ~5 lines).

### Original findings
- **H1 fixed (CONFIRMED by repro).** The PIN now lives in `math3d.parentPin`, read and written only
  by `parent-pin-settings.ts`, and is gone from `Settings`/`sanitizeSettings`. The old repro (stale tab
  calls `update({sound:false})` after a set, reset and lock) now gives `hasPin true, locked 60, resets 1`.
  No `parentPin` read is left in settings code (grep). There is a unit test for it, and the e2e asserts
  that settings has no `parentPin` property.
- **M1 fixed.** `setPin` returns `exists` when a hash is stored, unless `replace`. `replace: true` is set
  only after `change-old` verifies (`shop-pin-entry-flow.ts:82`). It stays through mismatch/trivial retries
  (`again` keeps it) and is cleared on the `exists` fallback. A stale set screen falls back to
  verify/change-old with the notice "Mã PIN vừa được đặt ở chỗ khác...". Forgot-PIN reset: the stored
  state has no hash after reset, so the next set succeeds without `replace`, and `resets` is copied
  across. Correct.
- **L1 fixed.** The buttons now say "Trao quà" / "Đánh dấu dùng xong", and "Đổi quà ngày {date}" is used.
- **L2 fixed.** `pinSaved` is now added in front of the stale message, and there is a test for it.
  The lock countdown is still static (accepted).
- **L3 fixed.** Steps are taken mod 10, so 7890/8901/9012/0987 are rejected and 0582/2580/1357 still
  pass. Note: 9012 used to be in the accept list and is now rejected, which is consistent.
- **L4 fixed.** The e2e now parses the stored PIN state and checks its fields, so it no longer
  string-searches the salt.
- **CSS split OK.** `shop-pin-keypad.css` is 115 lines and `shop-gifts-card-and-history.css` is 98.
  The 56 px / 44 px minimums are kept. Every touched file is under 200 lines.

### New finding
**R1 (medium, CONFIRMED in code; when it can happen is PLAUSIBLE): the memory fallback is lost
between calls, so without working storage there is no PIN and no lock.**
- `parent-pin-settings.ts:38` keeps `let memory` inside each `createParentPinAccess` instance. But
  `appParentPin()` (`:83`) builds a new instance every time, and `shop-panel.ts:45` and `:142` call it
  on every render and every dispatch. Before this fix the fallback lived in the `appSettings`
  singleton, so it lasted for the whole tab.
- Second gap: when `getItem` works but `setItem` throws (quota full), `fresh()` returns the stored copy
  (null) and never looks at `memory`. Even the same instance then reports `hasPin false` right after a
  set.
- Repro (tsx):
  - storage `null`: one instance runs `set('0582')`, a new one reports `hasPin false`. After 5 wrong
    tries on new instances, a new instance reports `lockedForSec 0`.
  - `setItem` throws: `set`, then `hasPin` on the same instance gives `false`.
- Effect: every gift step shows "Đặt mã PIN phụ huynh mới". The child sets any PIN and the status moves
  on, with no lock and no trace.
- When it can happen: localStorage blocked or full while IndexedDB still works. If IndexedDB is also
  blocked, the shop is unavailable and this cannot happen.
- Fix:
  1. Make the app instance a module singleton:
     `const app = createParentPinAccess(); export const appParentPin = () => app;`
  2. Record that a write failed (`persistent = false`). From then on, have `fresh()` return `memory`
     before reading storage.
  3. Add tests:
     - null storage: set, then verify and lock across calls on the same access.
     - `setItem` throws: `hasPin` is true after `set`.

### Other things checked, all OK
- **Change-PIN flow:** old PIN, then the new one twice, replaces correctly. A wrong old PIN counts
  toward the lock.
- **Reset with replace:** it stays traced.
- **Cross-tab lock:** wrong tries are still counted across tabs.
- **Old data:** a `parentPin` left inside `math3d.settings` by earlier builds is dropped by sanitize.
  It was never shipped, so nothing needs migrating.

**Status:** DONE
**Summary:** H1, M1 and L1-L4 are verified fixed (H1 re-run: a stale-tab settings write no longer
touches the PIN). Not ready: R1, a regression where the memory fallback is rebuilt on every
`appParentPin()` call, means blocked or full localStorage gives no PIN and no lock. The fix is about
5 lines plus 2 tests.
