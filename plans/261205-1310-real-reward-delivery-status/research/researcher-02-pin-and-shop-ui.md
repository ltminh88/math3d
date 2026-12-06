# Researcher 02 — PIN storage, shop UI, e2e (saved by main session from agent hand-back)

## PIN storage
- settings-store.ts: `Settings` :9-28, `DEFAULT_SETTINGS` :30-40, key `math3d.settings` :42.
- `sanitizeSettings` :60-84 drops unknown keys -> new field MUST be added there or it is erased on next update().
- Optional-field pattern (`quickCheckAt` :74-77) needs no migration.
- Proposal: `parentPin?: {hash, salt, failedTries, lockedUntil}`; sanitizer in new `src/store/parent-pin.ts` (precedent quick-check-per-profile.ts); one line in sanitizeSettings.
- No `storage` event listener in src; each tab memory-first -> last write wins. Re-read localStorage inside verify (3 lines) to make lockout robust across tabs.
- Hash: no crypto.subtle. Private FNV-1a copies exist (quiz/table-question-forms.ts:25-30, practice/item-fingerprint.ts:52-55; djb2 in learning/daily-planner.ts:36-37). Standalone iterated FNV-1a(salt+':'+pin) in parent-pin.ts (KISS). Salt from getRandomValues (new-id.ts style).

## Shop UI
- shop-panel.ts: module `view` :34, `render()` :38-47 (openDialog, onclick/onkeydown, announce, focus), `setView` :51, `run()` :111, `runReward` :68, `onClick` :148-171 requires data-action AND data-item (:161).
- ShopView type: shop-panel-markup.ts:20-28; parentCardHtml :92-106; shopPanelHtml :108-122.
- Add `mode?: 'shop'|'gifts'|'pin-entry'`, `pinBuffer`, `pinPurpose`; render inside panel (no nested dialog). New markup file `shop-gifts-markup.ts` (panel files near 200 lines).
- Keypad buttons: `data-action="digit" data-item="pin" data-digit="7"`; dots in aria-live; errors via view.message.
- Touch: `.shop-action` ~40px (<44) shop-panel.css:129-133; convention min-height 44px (styles/lesson-practice.css, styles/touch-hit-areas.css:4 coarse pointer). Keypad keys ≥56px in new `shop-pin-keypad.css`. Max-width 420px block :159.
- Strings: shop-strings.ts vi + en (~:137), `tshop()`.

## E2E
- Only shop spec: tests/e2e/shop-phase2.spec.ts (startWithCoins :34, seedProgress via window.__game :44, open #open-shop + waitDialogSettled :53-57, #shop-tab-rewards, cards `[data-card=id]`).
- Profile pinning helper: tests/e2e/pin-profile-uuid.ts (used by clock-kem-set.spec.ts, lesson-practice.spec.ts).
- Projects playwright.config.ts:46-66: desktop-chromium, mobile-pixel, tablet-portrait, tablet-landscape; VIEWPORT_INDEPENDENT list :15. Phone landscape checks live in phone-landscape-*.spec.ts / phone-touch-hit-areas.spec.ts -> add keypad hit-area check there.

## Open
- Lockout numbers: owner/brainstorm said 5 tries / 60s (use that, not 3).
- Forgot-PIN: owner chose in-app reset with history trace (Q21).
