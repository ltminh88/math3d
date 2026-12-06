# Review round 2 - PR #182 E4 PR a (LOOK pattern banks 6 -> 9)

Verdict: APPROVE_WITH_NITS. Head 680f2ea0 (main merged). Read-only, throwaway worktree removed.

## Gates (at head, main merged)
- `npx tsc --noEmit`: exit 0
- `npx vitest run src/english src/ui/english tools/english-audio tools/practice/english-repeat-report.test.ts`: exit 0, 78 files, 717 passed, 2 skipped. Includes `fresh-english-item.test.ts` (62 passed; it now reads pool size from data, `>= 6` / `size`), `speakable-texts-coverage`, `audio-coverage`, `collect-items`, `fill-pattern-golden`.

## 1. Fixes
- Gender swap done: she pilot, he nurse, she artist (bank 1); bank 2 unchanged (he worker, she firefighter/classmate). Header map updated for pilot/nurse. Nit N1: "artist" (she, bank 1) is not in the map line.
- Starter has 9: six "How are you?" + "How old are you?" -> I am seven/eight/nine. Correct, natural; seven/eight/nine are in the Starter word bank. Test requires Starter >= 9.
- U5 plural "These are my arms" added (N2 from round 1).
- Process comments NOT fully removed (N2): `look-patterns-questions-u1-u6.ts:1` and `-u7-u12.ts:1` "(split from look-patterns-questions.ts)"; `u1-u6.ts:18` "(the 13th bank; the spec counts 72)"; `look-content-schema.test.ts:208` "units 7-12 reach 9 in PR b"; `fill-pattern-golden.test.ts:37` trailing "// E4 PR a (R318+R320): ..." (new, added with the digest change). QUESTION M285 / "PR a (E4)" references from round 1 are gone.

## 2. Audio
- 78 new mp3, 0 deletions vs main; `clips-look.json` voice af_heart, speed 0.9 unchanged. All new/changed spoken texts (incl. the 3 age Q+A, nurse/pilot/artist) have clips. speakable-texts-coverage and audio tests green.

## 3. Existing-test edits (all allowed)
- look-content-schema: T1/T2 (>= 9 units 1-6 and Starter, >= 6 units 7-12). fill-pattern-golden digest -> 8bc29f7e (T5). collect-items count formula now 90 + 99 + ... (790, +3 = Starter age sentences) (Q39). No other existing test edited in this PR.

## Concerns
- N1 add "artist" to the U3 he/she map comment. N2 drop the remaining process comments listed above (trailing comment on the golden digest line is the most visible). Neither blocks merge.
