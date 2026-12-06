# Review — M1 reasoning second situations (PR #183, `muse-min/m1-reasoning` @ cd73a041)

Verdict: **REQUEST_CHANGES** — 7 blocking findings (content realism / correctness, plus one answer-bias defect).

Diff `origin/main...origin/muse-min/m1-reasoning`: 26 files, +1226/-267, 4 commits (pure split, red tests, content, T20 ceiling). All under `src/reasoning/`, `src/practice/` (seed pins + 2 wrong-answer explainers + strings), `tools/practice/repeat-report.test.ts`. No English-stream file touched.

## Commands (throwaway worktree, removed afterwards)
- `npx tsc --noEmit` → exit 0
- `npx vitest run tools/practice src/reasoning src/practice` → exit 0 (34 files, 390 passed, 2 skipped)
- Samples: a temp vitest probe calling `reasoningItemForSkill` for the 8 skills × 3 tiers, 15 new-situation items each (seeds 1000+), rendered in vi; stats over 3000 seeds per skill × tier. Probe deleted.
- M0 merge check: `git merge reviewer/m0-math-variety-floor` (4a6ebfbd) → **conflict in `tools/practice/repeat-report.test.ts`** (T20 lines, both sides edit them; easy to resolve: keep `≤ 37/60` for B4, `≤ 25/60` for B5). With the conflict resolved, `variety-floor.test.ts` fails only on "pending skill already meets the floor must leave VARIETY_TODO" listing exactly the 8 M1 skills; after emptying `VARIETY_TODO.M1` and `TODO_CEILING 70 → 62` it passes 10/10. So all 8 skills do reach ≥2 situations and ≥60 distinct items at every tier. No conflict with `variety-floor-*` files themselves (M1 doesn't touch them).

## Blocking findings

### B1. expr-choose-sign story: the `a ? b = c` expression is never shown (all tiers)
The story strings (`chooseSignStory*`, `chooseSignTwoStory*` in `reasoning-strings-extra.ts`) don't include `{text}`. `step-card.ts:88` renders only `renderPrompt(item.story)`, so `text` travels only for the explainer. The child sees a story and "Dấu cần điền là dấu nào?" / "Dấu ở chỗ ? thứ nhất là dấu nào?" with no `?` anywhere on screen.
At T3 it is worse: the story is told in evaluation order, but the blanks keep expression order. In 319/1497 T3 story items (21%) the story order is different from the blank order, so a child who answers in story order is marked wrong:
> `Mỗi hộp có 9 quả xoài. Bạn Vy có 8 hộp, được 72 quả xoài. Bạn Vy mua thêm 14 quả xoài. Tất cả có 86 quả xoài.` → expected answers: first ? = **+**, second ? = **×** (hidden expression `14 ? 9 ? 8 = 86`).

Fix: append the expression to every story string (e.g. "… Điền dấu: {text}"), and add a test that a story-form prompt renders the `?` expression.

### B2. expr-choose-sign T3 Div-group stories are nonsense, and some do the wrong arithmetic
- Wrong arithmetic: 66/1497 T3 story items (4.4%) state a sum that is not true (`chooseSignTwoStoryDivSub` 40, `MulSub` 26). When `×`/`:` sits in the second slot (`rightFirst`), the rest op is `n0 − r`, but the story tells it as `r − z`:
  > `Bạn Khang có 4 cục tẩy. Chia đều cho 4 bạn, mỗi bạn được 1 cục tẩy. Bạn Khang cho đi 20 cục tẩy. Còn lại 19 cục tẩy.`
- Even when the arithmetic holds, the Div* frames make no sense: after sharing everything the child has 0 left, then "cho đi" / "mua thêm … Tất cả có" works on one friend's share:
  > `Bạn Hoa có 6 quả chuối. Chia đều cho 2 bạn, mỗi bạn được 3 quả chuối. Bạn Hoa cho đi 2 quả chuối. Còn lại 1 quả chuối.`
  > `Bạn Trang có 5 quả xoài. Chia đều cho 5 bạn, mỗi bạn được 1 quả xoài. Bạn Trang mua thêm 7 quả xoài. Tất cả có 8 quả xoài.`
- `chooseSignTwoStoryMulMul`/`DivMul`: "Bạn {who} gấp lên {z} lần số {item} đó" — not a real action for a child.

Fix: for `rightFirst` with − or :, tell the story so that `z` is the starting amount (e.g. "Có {z} … cho đi {r}" / "Có {z} … chia đều …"), or don't use the story form for those orders. Rewrite Div* so the one who receives the share keeps acting ("Mỗi bạn được {r} quả, mỗi bạn ăn {z} quả…"). Drop Mul/Div as the second operation in the story unless a real situation fits it. Add a test: for every T3 story item, the story numbers satisfy `r op z = target` and `x op y = r`.

### B3. pattern-add story: chair rows of 50–99 chairs set out by a child
`patternAddStory` keeps the full bare range (start up to `MAX_NUMBER − 4d`, terms up to 99, steps up to 11):
> `Bạn An xếp ghế thành các hàng. Mỗi hàng sau nhiều hơn hàng trước 2 chiếc ghế. Số ghế mỗi hàng là: 90, 92, 94, 96, ?` (5 rows = 470 chairs)
> `… nhiều hơn hàng trước 10 chiếc ghế … 56, 66, 76, 86, ?`
Fix: pick a frame that scales to 0–100 (cumulative pages read, stamps collected, money saved), or cap the story range (e.g. terms ≤ 30, d ≤ 5) and show that the pool still reaches 60 per tier.

### B4. pattern-sub story: a child eats up to 10 sweets a day from a box of ~100
> `Hộp có 96 viên kẹo. Mỗi ngày bạn An ăn 10 viên.` / `Hộp có 80 viên kẹo. Mỗi ngày bạn An ăn 9 viên.`
The first term is also the starting count, not "sau mỗi ngày". Same fix direction as B3 (a frame that fits 100 and steps up to 10, e.g. pages left to read in a book, or "Cửa hàng có … mỗi ngày bán …"), and word the list as "Số kẹo lúc đầu và sau mỗi ngày".

### B5. expr-order `exprCheck` is "Đúng" about 90% of the time
The PR says the claim is right 50% of the time. Measured over 3000 seeds: Đúng rate **0.899 (T1), 0.905 (T2), 0.831 (T3)**. The `b × c − a` and `a − b × c` traps are usually negative or above 100 (`trapOk` false), and for `b × c − a` left-to-right gives the same value as the correct order, so the code falls back to the correct value. A child learns to always tap "Đúng". 13 of my 15 T1 samples were Đúng, e.g.
> `Bạn Hoa tính 8 × 6 − 1 được 47. Đúng hay sai?` → Đúng
Fix: when the order trap isn't usable, use another plausible slip (off by one step, `a + b` then `× c` for the `+` forms only, or draw the expression again until there is a valid trap) so Sai is about 50%. Add a test on the verdict balance (e.g. 35–65% over 300 draws per tier).

### B6. Live animals in baskets / boxes in the new strings (`pickNoun` → `GENERIC_NOUNS`)
The new `stmtRemWords`, `stmtTimesWords`, `stmtMoreWords` (choose-all-correct) and `chooseSignStoryDiv/Mul`, `chooseSignTwoStoryMul*` (choose-sign) use `pickNoun`, which includes animals:
> `Rổ to có 24 con gà, rổ nhỏ có 6 con gà. Rổ to gấp 4 lần rổ nhỏ.`
> `Có 59 con gà, xếp mỗi hộp 2 con gà thì được 28 hộp, còn thừa 3 con gà.`
> `Có 88 con gà. Xếp mỗi hộp 4 con gà thì được 22 hộp.`
> `Mỗi hộp có 5 con cá. Bạn Ngọc có 13 hộp, được 65 con cá.`
The PR itself built a no-animal `GROUP_NOUNS` for div-rem-floor groups; the same list (or a container-safe noun list) should be used for every new box/basket string. (The old `divRemFloor` box string has the same issue, but that's not new in this PR.)

### B7. expr-brackets story: no question in the story, and unnatural wording
The stories state facts but never ask anything, then "Bài này giải bằng phép tính nào?" — for `exprBracketsStorySub` the total given away `(63 + 1)` is as valid an answer as what is left:
> `Bạn có 72 cái kẹo. Bạn cho em 63 cái, cho bạn 1 cái.` → expected `72 − (63 + 1)`
> `Mỗi hộp có 8 viên bi đỏ và 1 viên bi xanh. Có 8 hộp, đã dùng 2 viên.` → expected `(8 + 1) × 8 − 2`
"Bạn có … cho bạn 1 cái" mixes up "bạn" (you) and "bạn" (friend); "đã dùng 2 viên" bi is unnatural; "81 cái kẹo, cho em 80 cái" is unrealistic.
Fix: end each story with its question ("Bạn còn lại bao nhiêu cái kẹo?", "Có tất cả bao nhiêu viên bi?", "Mỗi bạn được mấy cái?", "Còn lại bao nhiêu viên bi?"); use a name instead of "Bạn có"; "đã cho đi / bị mất {d} viên".

## Nits
- N1. `chooseAllWords` "Hai bạn đang kể. Đọc kĩ bốn câu dưới đây." — the statements are not in two children's voices (only `stmtEqWords` names An). Either put the claims in names ("Mai nói: …") or drop "Hai bạn đang kể".
- N2. `patternSkipStoryUp` "Mỗi túi có {d} quả cam. Số cam đếm được là: 70, 77, …" — clearer as "Bạn An đếm cam theo từng túi: …".
- N3. Rope `Có một sợi dây dài 7 cm` (T1) — a 7 cm "rope" is very short; maybe a minimum of ~20 cm, or use "dải ruy băng".
- N4. Out-of-table existing-test edit: `expr-compare-convenient-generators.test.ts` legacy share `toBeGreaterThan(50)` → `40`. The statistics are sound (3 forms now, mean ~67), but `tests-to-edit.md` only covers T20/T24/T28 for M1, so per Q35 this needs the owner's OK (or say it in the PR as a T28-adjacent edit).
- N5. T20 B5 `toBeCloseTo(0.417)` → `≤ 25/60`: same as M0's T20 rule, fine. After M0 lands, only B4 needs `37/60` (Q40).
- N6. `evalExpr` moved into production (`expression-eval.ts`) and the test oracle now re-exports the same function, so the oracle is no longer independent of the generator's trap filter. Low risk; a short comment or keeping a separate copy in the oracle would keep the independence.
- N7. `src/practice/wrong-answer-*` edits are outside the plan's math-stream list (`src/practice/catalog-seed-pins.ts` only). They are needed for the new keys and don't touch E2's files; just mention them in the PR.
- N8. `m1-second-situations.test.ts` is 346 lines (test file; code files all < 200 except the pre-existing `wrong-answer-strings.ts` 649).

## Checklist
| Item | Result |
|---|---|
| vi + en for every new key | Yes (`REASONING_EXTRA_EN: Record<keyof …VI>`; `remFloorFallbackOther` both langs). EN reads fine. |
| `GENERIC_NOUNS` / `NAMES` unchanged | Yes (only imported) |
| Files < 200 lines (code) | Yes; new test file 346 (N8) |
| Only math-stream files | Yes, plus `src/practice/wrong-answer-*` (N7) |
| Seed pins changed only for in-scope skills | Yes: 7 pins (div-rem-floor, pattern-add/sub/skip-count, expr-order, expr-brackets, choose-all-correct); expr-choose-sign has no pin; tf-explain unchanged |
| VARIETY_TODO / TODO_CEILING | Not in this PR (M0 not on main). Checked by merging M0: all 8 pass; needs `M1: []`, `TODO_CEILING 62` on rebase |
| Red-first plausible | Yes: commit 8ee2c9b5 adds the test before the content commit |
| Existing-test edits | T20 (allowed, Q40), T28-style key widenings (allowed), legacy 50→40 (N4, outside table) |
| Answers correct | Yes for div-rem-floor, patterns, expr-brackets, choose-all, exprCheck verdicts; **no** for 4.4% of choose-sign T3 stories (B2) |

## Sample table (vi, new situations only, from my probe)
| Skill | T | Sample | Verdict |
|---|---|---|---|
| div-rem-floor | 1 | Có 16 quả chuối. Chia thành các nhóm, mỗi nhóm 3 quả chuối. Chia được mấy nhóm? → 5; Còn thừa mấy quả chuối? → 1 | OK |
| div-rem-floor | 2 | Có một sợi dây dài 72 cm. Cắt thành các đoạn, mỗi đoạn dài 5 cm. [*14 đoạn, còn thừa 2 cm / 15 đoạn, còn thừa 2 cm / 14 đoạn, còn thừa 3 cm / 13 đoạn, còn thừa 7 cm] | OK |
| div-rem-floor | 3 | Có 71 quyển sách. Chia thành các nhóm, mỗi nhóm 9 quyển sách. → 7; dư (bé hơn 9) → 8 | OK |
| div-rem-floor | 1 | Có một sợi dây dài 7 cm. Cắt … mỗi đoạn dài 4 cm. → 1, 3 | nit N3 |
| pattern-add | 1 | Bạn An xếp ghế … nhiều hơn hàng trước 2 chiếc ghế … 90, 92, 94, 96, ? → 98 | **B3** |
| pattern-add | 3 | … nhiều hơn hàng trước 9 chiếc ghế … 60, 69, ?, 87, ? → 78, 96 | **B3** |
| pattern-sub | 1 | Hộp có 96 viên kẹo. Mỗi ngày bạn An ăn 10 viên … 96, 86, 76, 66, ? → 56 | **B4** |
| pattern-sub | 2 | Hộp có 20 viên kẹo. Mỗi ngày bạn An ăn 3 viên … 20, 17, 14, ?, ? → 11, 8 | OK |
| pattern-skip-count | 1 | Rổ có 45 quả cam. Mỗi ngày bạn An lấy ra 5 quả … 45, 40, 35, 30, ? → 25 | OK |
| pattern-skip-count | 2 | Mỗi túi có 7 quả cam. Số cam đếm được là: 70, 77, 84, ?, ? → 91, 98 | nit N2 |
| expr-order | 1 | Bạn Hoa tính 8 × 6 − 1 được 47. Đúng hay sai? → Đúng | **B5** (90% Đúng) |
| expr-order | 3 | Bạn Quân tính 20 + 9 × 3 − 14 được 73. → Sai; sửa → 33 | OK |
| expr-brackets | 1 | Bạn có 72 cái kẹo. Bạn cho em 63 cái, cho bạn 1 cái. → 72 − (63 + 1) = 8 | **B7** |
| expr-brackets | 1 | Bạn An có 67 cái kẹo, bạn Bình có 24 cái kẹo. Chia đều cho 7 bạn. → (67 + 24) : 7 = 13 | OK-ish (add question) |
| expr-brackets | 3 | Mỗi hộp có 8 viên bi đỏ và 1 viên bi xanh. Có 8 hộp, đã dùng 2 viên. → 70 | **B7** |
| choose-all-correct | 1 | Rổ to có 24 con gà, rổ nhỏ có 6 con gà. Rổ to gấp 4 lần rổ nhỏ. | **B6** |
| choose-all-correct | 2 | Có 79 quả chuối, xếp mỗi hộp 4 quả chuối thì được 19 hộp, còn thừa 3 quả chuối. | OK |
| choose-all-correct | 3 | Bạn An tính (5 + 6) × 6 được 66. | OK |
| expr-choose-sign | 1 | Mai có 9 bông hoa. Nam cho thêm 2 bông hoa. Bây giờ Mai có 11 bông hoa. Dấu cần điền là dấu nào? (no `?` shown) | **B1** |
| expr-choose-sign | 2 | Có 88 con gà. Xếp mỗi hộp 4 con gà thì được 22 hộp. | **B1, B6** |
| expr-choose-sign | 3 | Mỗi hộp có 9 quả xoài. Bạn Vy có 8 hộp … mua thêm 14 … 86. → first ? = +, second ? = × | **B1** |
| expr-choose-sign | 3 | Bạn Khang có 4 cục tẩy. Chia đều cho 4 bạn … cho đi 20 cục tẩy. Còn lại 19 cục tẩy. | **B2** |
| expr-choose-sign | 3 | Bạn Hoa có 6 quả chuối. Chia đều cho 2 bạn … cho đi 2 quả chuối. Còn lại 1 quả chuối. | **B2** |
| expr-choose-sign | 3 | Bạn An có 15 cục tẩy rồi cho đi 5 cục tẩy, còn 10 cục tẩy. Bạn An cho đi 9 cục tẩy. Còn lại 1 cục tẩy. | OK (if B1 fixed) |

Situation counts (3000 seeds): div-rem-floor 3 contexts ~1/3 each; patterns story ~50%; skip-count Up/Down 716/781; expr-order check ~1/2 (T1), ~1/3 (T2/T3); expr-brackets story ~1/2 (T1), ~1/3 (T2/T3), T3 only MulSub; choose-all worded ~50%; choose-sign story ~50%, T3 12 keys (DivDiv only 7/3000).

**Status:** DONE
**Summary:** REQUEST_CHANGES — tsc 0, vitest 0 (390 pass); all 8 skills meet the M0 floor, but choose-sign stories hide the expression and some state wrong or nonsensical arithmetic, chair/sweet pattern stories use unrealistic numbers, exprCheck is ~90% "Đúng", and the new box/basket strings put live animals in containers.
**Report:** plans/261206-1000-question-bank-plus-50-percent/reports/review-m1-reasoning.md
**Concerns:** Merge conflict with M0 #179 in repeat-report.test.ts (trivial); on rebase VARIETY_TODO.M1 → [] and TODO_CEILING → 62. Legacy-share threshold 50→40 is an existing-test edit outside tests-to-edit.md (needs owner OK).
