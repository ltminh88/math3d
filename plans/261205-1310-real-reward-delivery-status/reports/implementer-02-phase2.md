# Implementer 02 — Phase 2 (PR2): parent PIN + gift card/history

Branch `reviewer/parent-pin-gift-ui` (stacked on `origin/reviewer/reward-log-data`, PR1 #173), head `7fcd6491`.
Worktree: `/Users/minhlt/Downloads/Projects/private/learning_game/.claude/worktrees/agent-a90b03a2ed3d5d8b9`. Not pushed.

## Commits
- `316d6da4` feat(store): device parent PIN with salted hash, lockout and reset trace
- `3c1a3ca0` feat(shop): gift card, gift history and parent PIN keypad for real rewards
- `85f614b8` docs: parent PIN, gift card and forgotten-PIN recovery
- `7fcd6491` test(e2e): real-reward delivery behind the parent PIN on all four projects

## What changed
- `src/store/parent-pin.ts` (pure): 2000-round FNV-1a over `salt:pin` (8 hex), 16-byte salt from `getRandomValues` (Math.random fallback); `isTrivialPin` (all same, straight run up/down); `setPin`, `verifyPin` (5 wrong → lock 60 s; a clock turned back cannot stretch the lock past 60 s), `resetPin` (clears pin+lock, keeps newest 10 `resets`), `sanitizeParentPin`.
- `src/store/parent-pin-settings.ts`: re-reads `math3d.settings` before every call (lock holds across tabs/reloads; wrong tries in two tabs add up); writes via `appSettings.update`. `settings-store.ts`: `parentPin?` + one sanitize line.
- `src/store/game-store.ts`: `advanceRewardEntry` now refreshes the snapshot on a refused step too (stale shows the other tab's status). One-line change in PR1 code, new store test.
- Shop: `shop-pin-entry-flow.ts`, `shop-gift-actions.ts`, `shop-gifts-markup.ts`, `shop-pin-markup.ts`, `shop-pin-input-wiring.ts`, `shop-gift-strings.ts`, `shop-gifts-and-pin-keypad.css`, `shop-reward-buy-steps.ts` (real-reward buy moved out of `shop-panel.ts`, 184 → 173 lines, same behaviour). `.shop-action` min-height 44 px.
- Existing parent card kept unchanged; gift card added under it. No existing assertion changed.
- Docs: code-standards, recovery-notes (forgotten PIN), project-changelog.

## Design calls
- First "Đã trao" with no PIN: set PIN twice, then the step runs.
- "Quên mã PIN" on the PIN screen (verify/change-old) and in history; pointer holds 3 s, keyboard goes straight to confirm; "yes" continues to set a new PIN.
- E2E named `real-reward-delivery-pin.spec.ts` so `VIEWPORT_INDEPENDENT` (`shop-*`) does not skip it on mobile-pixel/tablet-landscape.
- `tests/e2e/pin-profile-uuid.ts` does not exist; used `two-profiles-stand-in.ts` helpers.

## Verification
- Unit RED on assertions before each implementation step; e2e written after the UI (no e2e RED).
- tsc 0 · biome 0 (10 pre-existing warnings in untouched files) · vitest 0 (411 files, 3223 passed, 2 skipped).
- Playwright 4 projects (new spec, shop-*, phone-touch-hit-areas, phone-landscape-no-scroll): 70 passed, 4 skipped, 2 failed (new keypad hit-area test, tablet timeouts) → fixed, rerun exit 0 (3 passed, 1 skipped desktop).
- Coverage not measured (no provider). No shop parity shots exist.

**Status:** DONE
