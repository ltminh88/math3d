# Review — PR #182 E4 PR a: LOOK pattern banks 6 → 9 (U1–U6)

Branch `muse/e4-look-pattern-banks-a` (7 commits on top of main). Read-only review: tested in a throwaway worktree, which has since been removed.

## Verdict: APPROVE_WITH_NITS for the PR on its own. It must not merge after E2 (#180) until the cross-PR conflict below (C1) is settled.

## Gates (run in the worktree at the PR head)
- `npx tsc --noEmit`: exit 0
- `npx vitest run src/english tools/english-audio`: exit 0, 52 files, 422 tests. This includes `speakable-texts-coverage.test.ts`, `audio-coverage.test.ts`, `look-content-schema.test.ts`, `fill-pattern-golden.test.ts`, `collect-items.test.ts` and the look-wb tests (T11 did not go red).
- Trial merge of PR + #180 + #181 (no textual conflicts), then `npx tsc --noEmit` exit 0 and `npx vitest run src/english src/ui/english src/learning src/practice tools/english-audio tools/practice`: **exit 1, 21 failed**, all in `src/english/engine/fresh-english-item.test.ts` (see C1).

## Cross-PR conflict (blocks merge order, not a defect in this PR)
**C1.** E2 (#180) adds `src/english/engine/fresh-english-item.test.ts`. That test hard-codes the LOOK `en-look-u1-pattern-questions` slot as a 6-question pool:
- `expect(poolOf(sixPool).size).toBe(6);` (line 67) gets 9 once this PR lands
- `'seed %i: questions remembered from earlier runs come last'` (20 cases) assumes 6 − 4 remembered = the 2 left over, so it fails for every seed
- `drawRun(sixPool, seed, 6)` still passes, but it no longer checks a full pool

The PR body says #182 waits for E1 → E2 and then rebases. After that rebase, this E2 test goes red, and editing it is not in a tests-to-edit row. PR b raises U7–U12 to 9 as well, so moving the slot to U7 only pushes the problem down the road. Recommendation: fix it in #180 before #180 merges, so the test reads its pool size from the data (`const n = poolOf(sixPool).size; remembered = pool.slice(0, n - 2)`). The other way is for the owner to approve the edit in the E4 rebase. No overlap with #181 (pack-item-pick tests pass after the merge). No file overlap with #178/#180/#181.

## Content (36 sentences)
Vocabulary: every new fill word is in that unit's own word list (U1 crayon/notebook/lunchbox/desk/board/poster; U2 balloon/puzzle/drum/guitar/yo-yo/plane; U3 pilot/nurse/artist/firefighter/classmate/worker; U4 cousin/aunt/uncle/mom; U5 eye/head/hair/finger(s)/thumb(s); U6 garden/house/bed/TV/mirror). "living room" (answer line "It's in the living room.") is a U6 word. Nothing comes from a later unit. Grammar is correct throughout, articles included ("She's an artist.", "I have an aunt."), and uncountable "This is my hair." is fine. Every new fill word is new to its bank (3/3 in all 12 unit-banks). Nothing reads like a verbatim textbook exercise: these are single-frame template sentences that match the frames already in the repo. The "friend" → "mom" fix was correct.

Nits:
- **N1 (gender stereotyping).** The new jobs map "He's a pilot." / "Is he a firefighter?" / "Is he a worker?" to he and "She's a nurse." to she. Swap one or two (e.g. "She's a pilot.", "He's a nurse.") so a children's app doesn't reinforce the stereotype. The bank-2 he/she alternation still holds after a swap.
- **N2 (phase R2, "change the situation, not only a noun").** In bank 1, U1 ("It's a ___"), U2 ("This is my ___"), U5 ("This is my ___", all singular even though the old six mix in "These are my ___s") and U6 (in/on only) are pure noun swaps. Bank 1's frame is fixed per unit, so a new object is about all that can change, and the spec's own parenthetical counts that. Optional for U5: one plural, e.g. `['These','are','my','fingers']`.
- **N3 (low-content questions).** "Does she have thumbs?" / "Does he have hair?" answered "Yes, ___ does." add little meaning, but they match the existing "Does he have hands?" frame. Acceptable.
- **N4 (comments).** The header of `look-patterns-questions-u1-u6.ts` says "(split from look-patterns-questions.ts in E4 PR a)". The T2 test comment mentions "PR a (E4)" and "QUESTION M285". Both are process references the repo's comment rule asks to keep out of code. The header's U3 he/she map line ("he → teacher/farmer/driver, she → doctor/cook/singer") now leaves out the new jobs.

## Starter deviation (needs an owner decision, non-blocking)
Row T1/T2 in tests-to-edit says that in PR a, Starter–U6 must be ≥ 9. The PR keeps Starter at 6 and asserts `['starter', ..., 6]`, waiting on QUESTION M285 (only 6 natural "I am ___." answers). That is weaker than the row says. The deviation is disclosed and reasoned (the phase's Risk section allows stopping short and reporting), but the owner has to answer M285 before the phase counts as done.

## Audio
- 75 new mp3 files in `public/english-audio/look/`, 4.8–13.1 KB each, 611,880 bytes total (matches "+0.58 MB"). No deletions vs main.
- `clips-look.json` header unchanged: `"voice": "af_heart"`, `"speed": 0.9`. 75 new entries, and `audio-map-look-sentences.ts` / `items-look.json` were regenerated.
- Both coverage tests are green.

## Tests edited (vs tests-to-edit.md)
- `look-content-schema.test.ts` patterns + question-bank tests: T1/T2 (allowed; Starter value differs, see above).
- `fill-pattern-golden.test.ts:37` digest `50119b9b` → `3ad3d0a1`: T5 (allowed).
- `collect-items.test.ts:49-57` count 712 → 787 plus its title/comment: Q39 (allowed). I checked the formula: bank 1 = 6×9 + 6×6 = 90; bank 2 + Starter = 6 + 54 + 36 = 96.
- No other existing test was edited.

## Scope / files
- Touched: 10 non-mp3 files, all in the LOOK English stream. None of `src/ui/english/english-run*.ts`, `src/learning/fresh-draw.ts`, `src/practice/fresh-item-draw.ts` or `tools/practice/english-repeat-*` is touched.
- Line counts: `look-patterns.ts` 153, `look-patterns-questions-u1-u6.ts` 102, `-u7-u12.ts` 77, `look-patterns-questions.ts` 25. `audio-map-look-sentences.ts` (936, machine-generated, was 837) and `look-content-schema.test.ts` (450) were already over 200 on main, so this PR does not regress them.
- Not verified by me: e2e specs, full `npm test`, lint, build, and the E1 meter (pending E1 per the PR body).
