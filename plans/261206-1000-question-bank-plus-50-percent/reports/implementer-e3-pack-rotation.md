# Implementer report — E3 pack rotation

Branch `reviewer/e3-pack-rotation`, stacked on `origin/reviewer/e2-english-anti-repeat` (PR #180, on E1 #178). Local commit only, not pushed.

## Change
- New `src/english/engine/pack-item-pick.ts` — pure `pickPackItem(packItems, usedPack, slot, seen): number`. Among items not used this run that match skill + kind + picture-fill: first whose fingerprint is not in `seen`; else the least recently seen (last occurrence of a repeated fingerprint, same rule as `drawFresh`); -1 when none match → generator as before.
- `src/ui/english/english-run-round.ts` (188 lines): `findIndex` replaced by `pickPackItem`; `seen` (`FactStat.seen` + run `shown`) is now computed once before the pack pick and reused for the generator.
- Unchanged: pack format, pack scripts, storage shape, save codes, "each pack item once per run" (`usedPack`).

## Tests (test-first)
`src/english/engine/pack-item-pick.test.ts`, 8 cases, made-up words only (zib/wug/tib). With the old `findIndex` logic moved into the new module, 3 failed on assertions (skip seen item — review-E2 N1; 3 runs show 3 items + run 4 = least recent; repeated fingerprint counts at last position). Others pin old behaviour: empty pack → -1; nothing seen → first match; single match taken even if seen; two same slots in one run → two items then -1; skill/kind/picture-fill mismatch never picked.

## Commands
| Command | Exit |
|---|---|
| `npx vitest run src/english/engine/pack-item-pick.test.ts` (before impl) | 1 (3 assertion failures) |
| same, after impl | 0 (8/8) |
| `npx tsc --noEmit` | 0 |
| `npx vitest run src/english/english-pack-contract src/english/pack tools/english-pack src/ui/english/english-run` | 0 (20 files, 137 tests) |
| `npm run lint` | 0 (10 pre-existing warnings, none in changed files) |
| `npx vitest run` | 0 (419 files, 3397 passed, 4 skipped) |
| `npx playwright test tests/e2e/english-pack-unlock.spec.ts --project=desktop-chromium` | 0 (8 passed, 54.5s) |

## Deviations
- None from the phase spec. No T10 test edits needed (no English seeded test went red). Parity and real-pack measurement skipped per Scope Contract (no `.english-pack/` here).
