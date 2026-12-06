# Review round 2: PR #184 (M2 word problems, money, data)

Verdict: **REQUEST_CHANGES (1 blocking, new and introduced by the B6 fix)**. All six round-1 blockers are fixed and their tests are real.

- Head: `27be5123`. Round-1 head: `1be95b3d`. The 7 new commits are `557058b3..27be5123` (R328).
- Read-only review. The throwaway worktree is removed, and the main checkout stayed on `main`.

## Gates (worktree at 27be5123, node_modules symlinked)

| Command | Exit | Result |
|---|---|---|
| `npx tsc --noEmit` | 0 | |
| `npx vitest run tools/practice src/practice` | 0 | 30 files, 389 passed, 4 skipped |
| `npx vitest run src/arithmetic src/money src/data src/reasoning src/ui/dialog-scenes` | 0 | 46 files, 402 passed |

## Round-1 blockers

| # | Status | Evidence (3000 seeds × 3 tiers, `mulberry32(seed·7919+13)`) |
|---|---|---|
| B1 div groups | **Fixed** | Now reads "Minh xếp vào các túi, mỗi túi đựng được 8 viên bi. Hỏi cần ít nhất bao nhiêu túi để đựng hết? => 5". T3 asks "Hỏi đựng đầy được bao nhiêu túi?" / "còn dư" / "cần ít nhất". "chia hết" appears 0 times in any prompt. Arithmetic is right in all 6000 T2/T3 items (my oracle: ceil, floor, mod). |
| B2 "xếp các" + no animals | **Fixed** | `wpMulRows` now says "xếp các {item}". `NO_ANIMAL_NOUNS` is used in mul rows/groups, div boxes/groups, unknown T3 bags/pack/teacher, unknown-mul-div T1/T2 boxes and expr-from-story bag/box. My scan of container stories found chicken/fish 0 times in all forms. |
| B3 price table | **Fixed** | `src/money/money-prices.ts` holds the per-item prices, all multiples of 1 000 đồng. It covers the old shop/buy/two/left forms too, and `CANTEEN_NOUNS` is now food only. Against my own lenient independent ranges, 0 prices fall out of range in every money item and tier. The new `money-price-range.test.ts` checks the table on 2000 seeds. |
| B4 class tables | **Fixed** | `tableStoryClasses` class cells: max 20 at T1 and 35 at T2/T3. Cells over 35: 0. The grade row is at most 70. |
| B5 pencil picture | **Fixed** | `bagScene(..., contents)`. The renderer draws pencil rects with tips, aria-label "Túi bút chì màu". Story/picture mismatch: 0 of 9000. There is a new scene test. |
| B6 mul range | **Fixed** | `pickMulPair(RANGE_99)` is restored. Distinct pairs: T1 40 (×2–×9), T2 36 (×2–×8), T3 22, which matches main. A named child owns more than 40 items 0 times, and the answer is wrong 0 times. |

Standing rules hold. Named child ≤ 40: 0 violations, by my scan plus the PR's realism test. No "còn lại 0". Giver ≠ receiver. Group counts stay constant.

## Mutation check (throwaway worktree, PR's realism, price and situation tests)

| Mutant | Result |
|---|---|
| `pickPrice` → old tier list `[1000,2000,5000,10000]` | red (6) |
| classes T3 `[20,35]` → `[20,60]` | red |
| mul item `NO_ANIMAL_NOUNS` → `pickNoun` | red (3) |
| bag contents always `'marble'` | red (3) |
| mul owner always `pickName` | red (3) |
| `CANTEEN_NOUNS` + `'i:book'` | red |
| mul pair range `RANGE_99` → 40 | red (B6 variety test) |
| unknown T3 `NO_ANIMAL_NOUNS` → `GENERIC_NOUNS` | red |
| askGroups back to "nhóm … chia hết" | red (2) |
| widen the table itself: `'i:candy': [1000, 2000, 10000]` | **survives** (N-b) |

## Blocking (new)

### NB1. mul-2d-1d-wp: a "Thư viện" owns fruit, sweets, marbles, balls and flowers
The B6 fix gives totals over 40 to `MUL_WP_COLLECTIVES = ['Lớp 3A','Lớp 3B','Lớp 3C','Cửa hàng','Thư viện']`. The item still comes from all of `NO_ANIMAL_NOUNS`, so any owner can get any item.

Collective owners now take 79% of T1 items, 86% of T2 and 100% of T3. The share of items where the library owns something other than a book or notebook:

| T1 | T2 | T3 |
|---|---|---|
| 13.4% | 13.7% | 16.8% |

Verbatim:
- "Thư viện có 5 hộp, mỗi hộp có 19 quả xoài. Hỏi Thư viện có tất cả bao nhiêu quả xoài?" (T3)
- "Thư viện xếp các quả cam thành 4 hàng, mỗi hàng có 16 quả cam." (T3)
- "Thư viện có 3 hộp, mỗi hộp có 20 quả chuối." (T1)
- "Thư viện có 2 hộp, mỗi hộp có 26 viên bi." (T2)

Under the owner rule this is an unrealistic situation, so it blocks.

Fix: pick the item by owner. Library → `i:book` / `i:notebook`. Shop → anything sold. Class → stationery, books, flowers, fruit. Or drop "Thư viện" from the 2-digit form. Add a realism assertion (owner "Thư viện" ⇒ book/notebook) so the test catches it.

In the same strings, mid-sentence "Hỏi Cửa hàng có…" / "Hỏi Thư viện có…" capitalises a common noun as if it were a name. The natural form is "Một cửa hàng có… Hỏi cửa hàng có…". This is cheap to fix together with NB1.

## Nits

- N-a. EN: `MUL_WP_COLLECTIVES` is Vietnamese in the en output ("Thư viện lines up oranges…", "How many cakes does Cửa hàng have"). Round-1 N5 covered only "Lớp 3C"; it now hits 79–100% of en items. The "lines up fish" and "Each books costs" problems are fixed ("Each one costs").
- N-b. `money-price-range.test.ts` checks only that the generator draws from `PRICE_BY_ITEM`. Widening the table itself passes, as the mutant shows. Add an absolute ceiling per item (e.g. candy ≤ 3 000, eraser ≤ 5 000) or a frozen snapshot of the table.
- N-c. Big per-box counts now that the old range is back:
  - "Lớp 3A có 2 hộp, mỗi hộp có 48 quả chuối"
  - "Thư viện có 2 hộp, mỗi hộp có 49 quyển vở"

  These are acceptable for a collective but heavy. Optional: prefer rows/"thùng" when per > 30.
- N-d. Scope: `expr-from-story` (an M1-area skill) is re-pinned (`2481ed2c → c020c8a4`) because B2 swapped its noun pool. The change is justified, and the M1 realism test gained a check. It does have a pre-existing oddity that is not in this PR's scope: "Mẹ mua 6 túi, mỗi túi có 4 viên bi. Cả nhà đã dùng 2 viên bi." Follow-up.
- N-e. Still open from round 1:
  - N2 orphan doc comments in `chance-bag-generators.ts:41` ("One colour, drawn once") and `table-generators.ts:16` ("Tally: a strip…"). The mul-div one is fixed.
  - N3 table-max-min T1 books "Loại nào nhiều nhất? => Tổ 3": 576 of 3000 T1 items, still keyed on `form`.
  - N7 wording: "bỏ ống mỗi ngày … trong 4 ngày", and in `wpTwoStory`/`wpGiftStory` "giá 2 000 đồng" without "mỗi".
- N-f. Pre-existing and not changed here:
  - unknown-add-sub-wp T2 "Ngọc cho Khang 15 con gà" (no container, so not B2).
  - Crayon has no classifier ("Linh mua 1 bút sáp. Mỗi bút sáp giá…").
  - `wpSaveStory` draws its daily amount through `pickPrice(item)` even though the story has no item (values 1 000–10 000, which is fine).
- N1 (file > 200 lines) is fixed: the 3-digit forms moved to `mul-3d-word-problems.ts`, and its pin `763bc317` is unchanged.

## Bookkeeping

- `tools/practice/variety-floor-lists.ts`, `variety-floor.test.ts` (VARIETY_TODO/TODO_CEILING): unchanged since round 1 (`M2: []`, 51).
- Seed pins changed in R328:
  - Catalog: `expr-from-story`, `unknown-add-sub-wp`, `unknown-mul-div-wp`, `money-change-back`, `money-wp`, `table-fill-missing`, `chance-bag`.
  - Arithmetic: `mul-2d-1d-wp`, `div-2d-1d-wp`.

  All are M2 skills except `expr-from-story` (N-d). No other pins moved, so the seed-pin tests pass.
- Q42 edits are still present and unchanged since round 1: the `wrong-answer-data.test.ts` rewrite and `table-generators.test.ts:77` `expect([3, 5]).toContain(...)`. Not blocking; they wait for the owner.

## Sample table (vi, verbatim)

| Skill | T | Key | Sample | Verdict |
|---|---|---|---|---|
| mul-2d-1d-wp | 1 | wpMulRows | Lớp 3A xếp các viên bi thành 2 hàng, mỗi hàng có 43 viên bi. => 86 | OK |
| mul-2d-1d-wp | 1 | wpMulGroups | Long có 2 hộp, mỗi hộp có 14 quả chuối. => 28 | OK |
| mul-2d-1d-wp | 1 | wpMulGroups | Thư viện có 3 hộp, mỗi hộp có 20 quả chuối. => 60 | NB1 |
| mul-2d-1d-wp | 2 | wpMulRows | Mai xếp các cái kẹo thành 2 hàng, mỗi hàng có 15 cái kẹo. => 30 | OK |
| mul-2d-1d-wp | 2 | wpMulGroups | Lớp 3A có 8 hộp, mỗi hộp có 12 cục tẩy. => 96 | OK |
| mul-2d-1d-wp | 2 | wpMulGroups | Thư viện có 2 hộp, mỗi hộp có 26 viên bi. => 52 | NB1 |
| mul-2d-1d-wp | 3 | wpMulGroups | Lớp 3A có 7 hộp, mỗi hộp có 14 quyển vở. => 98 | OK |
| mul-2d-1d-wp | 3 | wpMulRows | Thư viện xếp các quả cam thành 4 hàng, mỗi hàng có 16 quả cam. => 64 | NB1 |
| div-2d-1d-wp | 1 | wpDivPlates | Đức có 32 cái bánh. Đức chia đều vào 8 đĩa. => 4 | OK |
| div-2d-1d-wp | 2 | wpDivGroups | Đức có 22 quả xoài. Đức xếp vào các túi, mỗi túi đựng được 8 quả xoài. Hỏi cần ít nhất bao nhiêu túi để đựng hết? => 3 | OK |
| div-2d-1d-wp | 3 | wpDivGroups | Hoa có 23 cây bút chì. … mỗi túi đựng được 3 cây bút chì. Đựng đầy được bao nhiêu túi? => 7 / còn dư => 2 / cần ít nhất => 8 | OK |
| money-change-back | 1 | changeStoryCanteen | Minh mua 1 quả táo ở căng-tin. Mỗi quả táo giá 5 000 đồng. Minh trả 1 tờ 10 000 đồng. => 5000 | OK |
| money-change-back | 2 | changeStory | Hà mua 3 quyển sách. Mỗi quyển sách giá 10 000 đồng. Hà trả 1 tờ 50 000 đồng. => 30000 / 20000 | OK |
| money-change-back | 3 | changeStoryCanteen | Đức mua 5 cái bánh ở căng-tin. Mỗi cái bánh giá 5 000 đồng. Đức trả 1 tờ 50 000 đồng. => 25000 / 25000 | OK |
| money-wp | 1 | wpSaveStory | Đức bỏ ống mỗi ngày 10 000 đồng, trong 4 ngày. | OK (N7) |
| money-wp | 2 | wpGiftStory | Đức mua 3 cái bút giá 5 000 đồng và 3 quyển vở giá 10 000 đồng để tặng bạn. | OK (N7) |
| money-wp | 3 | wpClassStory | Đức có 50 000 đồng. Đức mua 4 quyển sách tặng các bạn trong tổ. Mỗi quyển sách giá 10 000 đồng. => 40000 / 10000 | OK |
| table-fill-missing | 3 | tableStoryClasses | class cells 20–35, Cả khối ≤ 70 | OK |
| chance-bag | 1–3 | pencilStory | Trong túi có các cây bút màu. … Lấy ra 1 cây bút màu vàng. (picture: pencils, "Túi bút chì màu") | OK |
| unknown-add-sub-wp | 3 | unknownWpSubBags | An có một số quả bóng. An cho Bình 11 quả bóng. Bây giờ An còn 8 túi, mỗi túi có 3 quả bóng. => 24 / 35 | OK |
| unknown-mul-div-wp | 3 | unknownWpMulTeacher | Cô giáo gom 15 quả bóng của An và 9 quả bóng của Bình, rồi xếp đều vào các hộp, mỗi hộp 8 quả bóng. => 24 / 3 | OK |
| expr-from-story | 1 | exprStoryEat | Mẹ mua 6 túi, mỗi túi có 4 viên bi. Cả nhà đã dùng 2 viên bi. | N-d (pre-existing) |

Reading volume:
- 15 consecutive seeds each for mul-2d-1d-wp and money-change-back × T1–T3.
- 8–16 per cell for the other changed skills × tiers.
- Aggregate statistics over 3000 seeds per skill × tier for all 12 skills.

## Unresolved questions

- NB1: the lead's call is between owner-specific items and dropping "Thư viện" from the 2-digit form.
- Q42: the owner still has to answer it for the two out-of-table test edits.
