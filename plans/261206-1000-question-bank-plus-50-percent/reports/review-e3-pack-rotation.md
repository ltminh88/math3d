# Review E3 pack rotation (452377bc)

Verdict: APPROVE_WITH_NITS

Checks (worktree agent-aac054915cea72db6):
- `npx tsc --noEmit`: exit 0
- `npx vitest run src/english src/ui/english`: 73 files, 653 tests passed (no failures)

## Findings
Blocking: none.

Verified
- pack-item-pick.ts:15-18 matchesSlot is identical in logic to the old findIndex predicate (skill, kind, picture-fill via `=== true`). Mismatched picture-fill is rejected both ways (test lines 83-91).
- pack-item-pick.ts:30-41: skips used indexes; first unseen returns at once; else min lastIndexOf (least recent); none matching gives -1. Single seen item still taken. Empty pack gives -1.
- Duplicate fingerprints in `seen` use the last position (same as drawFresh); tested. Two pack items with equal fingerprint: after one is used, its twin counts as seen (shown) so it is only taken when no unseen item exists; acceptable.
- english-run-round.ts:39-41: `seen` was moved above the pick, same expression `[...(stat?.seen ?? []), ...ctx.shown]`, computed before any push to `ctx.shown`, so the generator receives the same array content as in E2. pickPackItem does no rng calls; with no pack (empty `packItems`) it returns -1 immediately, so rng consumption and output are byte-identical to E2. With a pack but no matching item, same.
- No storage or pack-format change. Tests use made-up words (zib/wug/tib/qux); no book or pack text. Files: pick 43 lines, run-round 188, test 93, all under 200.

## Nits
1. `seen` is capped to RECENT_ITEMS_KEPT (src/learning/recent-items.ts:10), so with more matching pack items than the cap, rotation will cycle after the cap; fine, just note it for the pack-size expectation.
2. Behaviour change by design: when all matching pack items were seen, a pack item (least recent) is still used rather than falling to the generator (old code did the same: first match). Matches spec requirement 1; no test asserts that a generated item is never preferred here, fine.
3. `pictureFill?: true` in PackSlot vs `boolean` in the planner type works only because tsc narrows; harmless since matchesSlot uses `=== true`.
4. Test "a single matching item is taken even when already seen" passes the fingerprint in `seen` arg-4; good, but no test covers a pack item present in `usedPack` AND a duplicate-fingerprint twin; optional.

Status: DONE
