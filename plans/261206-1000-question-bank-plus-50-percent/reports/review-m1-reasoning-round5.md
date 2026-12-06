# Review round 5 - PR #183 (muse-min/m1-reasoning @ d6fb9e4b)

Verdict: APPROVE_WITH_NITS. Read-only; the throwaway worktree is removed.

## 1. R4-B1 (choose-sign T3 DivMul) - fixed
New VI template: "Chia đều {x} {item} vào {y} hộp, mỗi hộp {r} {item}. Bạn {who} mua {z} hộp giống như thế. Bạn {who} có {target} {item}."
175 DivMul stories from 6000 T3 seeds: x/y = r and r*z = target held in all 175 (0 bad). No friends, no boxes from nowhere.
Samples:
- Chia đều 4 cái bánh vào 2 hộp, mỗi hộp 2 cái bánh. Bạn Long mua 3 hộp giống như thế. Bạn Long có 6 cái bánh.
- Chia đều 16 cây bút chì vào 2 hộp, mỗi hộp 8 cây bút chì. Bạn Long mua 5 hộp giống như thế. Bạn Long có 40 cây bút chì.
- Chia đều 20 quả chuối vào 5 hộp, mỗi hộp 4 quả chuối. Bạn An mua 4 hộp giống như thế. Bạn An có 16 quả chuối.
- Chia đều 14 viên bi vào 7 hộp, mỗi hộp 2 viên bi. Bạn Thu mua 6 hộp giống như thế. Bạn Thu có 12 viên bi.
- Chia đều 15 quả cam vào 5 hộp, mỗi hộp 3 quả cam. Bạn Hà mua 8 hộp giống như thế. Bạn Hà có 24 quả cam.
Max owner total 40. Vietnamese is natural.

## 2. R4-B2 (brackets MulSub) - fixed
12000 draws (4000 seeds x 3 tiers): 1326 MulSub items, max c*(a+b) = 40, max gift d = 39, left-over >= 1 and <= 40. Shapes stay even (Mul 1042 / Sub 1063 / Div 1223 / MulSub 1326).
Mutation check: removing `c * (a + b) <= 40 &&` in the throwaway worktree makes m1-story-realism.test.ts fail ("expr-brackets exprBracketsStoryMulSub: expected 48 to be less than or equal to 40"). Reverted.

## 3. Rebase checks
- repeat-report.test.ts T20: B4 <= 37/60, B5 <= 25/60 - confirmed.
- VARIETY_TODO.M1 = [], TODO_CEILING 62 - confirmed.
- expr-compare-convenient-generators.test.ts threshold still 50 - confirmed.
- Other existing-test edits vs origin/main (all small, none weaken an assertion; same as round 4, not new): wrong-answer-times-signs (loop widened to story forms), expr-choose-sign-generators.test (story key check removed for tier 3 where the key is now story-dependent), expr-compare-convenient-generators.test (two skip-continue lines widened for the new forms), plus additive-only edits in wrong-answer-remainder, reasoning-generators, reasoning-strings tests. catalog-seed-pins re-pinned for 6 skills. Owner/author should confirm these were approved.

## 4. Realism scan of last commit
- T1/T2 two-blank Mul stories now open with <= 10 boxes (cap in generator, asserted by test).
- No new unrealistic number or unnatural Vietnamese seen.

## 5. Gates
- npx tsc --noEmit: exit 0.
- npx vitest run tools/practice src/reasoning src/practice: exit 0, 39 files, 450 passed, 4 skipped.

## Nits (non-blocking)
- DivMul: "Bạn X có {target}" could be read as the child also keeping the first boxes; the intended answer is still the only natural one. Optional rewording: "Bây giờ bạn X có tất cả ...".
- DivMul owner buys boxes while the first sentence is impersonal; acceptable.
