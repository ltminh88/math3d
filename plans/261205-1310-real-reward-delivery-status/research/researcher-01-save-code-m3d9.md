# Researcher 01 — save-code M3D9 for reward log (saved by main session from agent hand-back)

## Codec today (src/store/save-code-codec.ts)
- `SAVE_CODE_VERSION = 8` :43; `frame(v, compact)` :106-109 -> `M3D<v>-<b64url>-<crc32>`.
- Only writer: ui/save-code-dialog.ts:117 `encodeSaveCodeV8(snapshot, {sound, music})`. Encoders V2..V8 :117-142.
- Decode :155-199; version gate regex `/^[1-8]$/` :163 -> else SaveCodeError('version'); V8 branch :171-175; V2-V7 importers :176-189; `DecodedSaveCode` union :69-77.
- Strict keys save-code-v2-payload.ts:217 (`compactFieldsToImport`); newer fields must be destructured first (v7 :60 `{k,t,d,ec,rw,...}`; v8 :54 strips `p`). ID_PATTERN :45, MAX_WALLET :60.
- Optional-field pattern v7 :35-36 (omit when empty) / :67-70 (absent = default).

## Decision: write M3D8 when log empty, M3D9 only when non-empty
- Pins: save-code-v8.test.ts:71-73 (version 8, /^M3D8-/), fixture save-code-pre-look-wb-slot-m3d7-m3d8-fixture.ts:18, save-code-v8.test.ts:123 (version 9 -> 'version'; move to 10).
- New `encodeSaveCodeCurrent(snapshot, audio)` picks 9 vs 8; dialog calls it. Don't make "V8" emit V9.

## Integration points
1. New src/store/save-code-v9-payload.ts: `snapshotToCompactV9 = {...snapshotToCompactV8, rl}`; `compactV9ToImport` destructures rl, runs compactV8ToImport(rest), validates rl.
2. codec: union +version 9 (:76-77), regex `/^[1-9]$/` (:163), branch (:171-175), encodeSaveCodeV9 + chooser after :142, header comment :16-18.
3. SaveCodeImport.records (+profile-replacement.ts ~:36-40): `rewardLog?`.
4. progress-repository.ts GameSnapshot :46, assembly :125.
5. profile-replacement.ts import makes new profile id; reward-week precedent :127-140 (activeId = slot?.previous?.id ?? active meta; merge; put under new id). Add `mergeRewardLogs(deviceLog, codeLog)`: dedupe entryId, higher status wins per entry (used>given>pending), cap 52 newest by `at`, write under new id. Meta key `reward-log:{id}` -> no IDB version bump.
6. ui/save-code-dialog.ts :65, :75 check `version === 8` -> include 9 (other-child owner dialog).

## Compact field `rl`
- Tuples `[entryId, rewardId, at, status(0|1|2), givenAt?, usedAt?]`, length 4–6.
- Reject whole code ('payload') if: not array / empty / >52; entryId or rewardId fails ID_PATTERN; duplicate entryId; times not ints in [0, 4102444800000]; status/time inconsistent (0: none; 1: givenAt only; 2: usedAt, givenAt optional; givenAt>=at, usedAt>=givenAt).
- rewardId lenient (no catalog check). ~2-3 KB max, under MAX_SAVE_CODE_CHARS 65536.

## Old app + M3D9
- Matches CODE_PATTERN :52, fails at version gate before touching data -> graceful 'version'. Check dialog has a "please update app" message for 'version'.

## Tests
- v8 test :123 -> 10. New save-code-v9.test.ts: round-trip, empty -> M3D8 byte-identical, bounds (53, dup id, bad status, givenAt<at, unknown key), M3D7/8 fixtures import, owner decodes, merge never downgrades, cap 52.
- profile-replacement merge tests. Safety-critical (serialization + data mutation): run whole save-code group.

## Open
- Times: epoch ms (purchase `at` is Date.now()).
- Same entryId different rewardId on merge -> device copy wins.
- Slot import: merge device log (match reward-week).
