# Review: PR #184 (M2: word problems ×/÷, money, data; 11 forms)

Verdict: **REQUEST_CHANGES (5 blocking under the owner rule, 1 blocking under the spec)**.

Head reviewed: `1be95b3d` (`muse-min/m2-word-problems-money-data`), which is already on main `1720bfd9`. Read-only. The throwaway worktree is removed and the main checkout's branch was not touched.

What is sound:
- Arithmetic: 0 wrong answers in 3000 seeds × 3 tiers × 18 story keys (my own oracle, independent of the PR's).
- Named child > 40: 0 cases.
- No story ends in "còn lại 0".
- Giver ≠ receiver holds.
- The realism test is real: it kills 6 of 6 mutants.
- Variety bookkeeping, digests and gates are all correct.

What blocks is the content of the new frames. Four of the new situations (div groups, rows, canteen/gift/class prices, the classes table) are unrealistic or incoherent. The pencil story shows a picture of marbles.

## Gates (worktree at 1be95b3d, node_modules symlinked)

| Command | Exit | Result |
|---|---|---|
| `npx tsc --noEmit` | 0 | |
| `npx vitest run tools/practice src/practice` | 0 | 30 files, 388 passed, 4 skipped (incl. variety-floor, catalog seed pins, m2-story-realism, m2-second-situations) |
| `npx vitest run src/arithmetic src/money src/data src/reasoning` | 0 | 38 files, 359 passed |

## Checklist

| Item | Result |
|---|---|
| `VARIETY_TODO.M2` emptied, `TODO_CEILING` lowered | Done. `M2: []`, 62 → 51 (11 forms). Variety floor green. |
| Digests change only for the 11 forms | Yes. T25: 2 pins (mul/div wp). T24: 9 pins. The seed-pin tests pass, so no other skill moved. |
| `GENERIC_NOUNS` / `NAMES` | Unchanged. `FOOD_NOUNS` and `CANTEEN_NOUNS` are added as new exports in `reasoning-distractors.ts` (allowed). |
| vi + en | Every new key exists in both. EN nits are in N5. |
| Files < 200 lines | **`src/arithmetic/mul-div-word-problems.ts` went 176 → 237** (N1). The three planned splits are done and keep digests. |
| Math-stream files only | Also edits `src/practice/wrong-answer-{data,money,strings,unknown-form}.ts` + tests. Disclosed, and needed for the new explainers. Acceptable. |
| Test edits vs `tests-to-edit.md` | T24/T25 OK. Most T28 edits are "one of [old, new]" widenings (chance, money, unknown, div tier keys). Outside the table: (a) `table-generators.test.ts` T3 `toBe(5)` → `[3, 5]` is a structural widening, not a prompt key (N4). (b) Existing assertions in `wrong-answer-data.test.ts` were rewritten. That is justified by a real `renderRef` bug (raw `i:swim` used as a string key) but needs the owner's Q35 OK. |
| Realism test does what it claims | Yes, for its narrow claims. Mutants all go red. See the mutation table below. It does not cover prices, table cell sizes, noun fit or the scene picture. |

### Mutation check on `m2-story-realism.test.ts` (throwaway worktree)

| Mutant | Result |
|---|---|
| mul cap `tier===3 ? 99 : 40` → `99` | red (T1, T2) |
| div share `40/b` → `99/b` | red (T1) |
| unknown-add-sub T2 `min(cap,40)` → `cap` | red (T2) |
| unknown-mul-div `40/n` → `100/n` | red (T2, T3) |
| mul T3 owner class → `pickName` | red (T3) |
| unknown T3 bags `40 − b·c` → `99 − b·c` | red (T3) |

## Blocking findings

### B1. div-2d-1d-wp `wpDivGroups` (T2/T3, 50% of those items): the round-up question contradicts the story
"Minh có 38 cái kẹo. Minh chia thành các nhóm, mỗi nhóm có 8 cái kẹo. Hỏi cần ít nhất bao nhiêu nhóm để chia hết? => 5".

- The story says every group has 8, yet the 5th group has 6.
- "để chia hết" reads as "divisible" in Vietnamese math.
- At T3, "Hỏi xếp được đầy bao nhiêu nhóm?" is unnatural.
- The box form works because "Mỗi hộp đựng được 8" is a capacity.

Fix: use a capacity container ("xếp vào các túi/khay, mỗi túi đựng được {b} {item}" → "cần ít nhất bao nhiêu túi để đựng hết?", "xếp được đầy bao nhiêu túi?").

### B2. mul-2d-1d-wp `wpMulRows`: unnatural Vietnamese in every item, plus live animals in rows
- "Mai xếp cái kẹo thành 2 hàng, mỗi hàng có 12 cái kẹo." (100% of rows items use "xếp {classifier + noun}" with no quantifier, which reads like one candy).
- "Hùng xếp con gà thành 2 hàng, mỗi hàng có 19 con gà." and "Lớp 3C xếp con cá thành 4 hàng…": chicken 6.1% + fish 6.6% of 4479 rows items.

Fix: "{name} xếp các {item} thành {n} hàng…" (or "một số {item}"), and draw from a row-safe noun list without chicken/fish.

Related, same class of problem in the other new frames:
- `unknownWpSubBags` puts chickens in bags 6.2% of the time: "Hà có một số con gà. Hà cho Long 7 con gà. Bây giờ Hà còn 2 túi, mỗi túi có 2 con gà."
- `unknownWpMulTeacher` has the teacher boxing chickens 6.2% of the time: "Cô giáo gom 1 con gà của Hà và 3 con gà của Long, rồi xếp đều vào các hộp, mỗi hộp 2 con gà."

Exclude chicken/fish there too.

### B3. Money: the new stories reuse prices that are not real Vietnamese prices (the phase's price table was deferred)
The phase requires real prices, a price table and a range test (phase-m2 Key Insights, Architecture, step 2). The PR says "Bảng giá theo món TẠM HOÃN".

I used lenient per-item ranges: candy 1–2k; book 10k; notebook 5–10k; pencil/eraser/pen 2–10k; apple 5–10k; orange 2–10k; banana 1–5k; mango 5–10k; cake 1–10k; crayon 1–5k. Share of new-form items with at least one implausible price:

| Form | T1 | T2 | T3 |
|---|---|---|---|
| `changeStoryCanteen` | 39% | 41% | 29% |
| `wpGiftStory` | – | 81% | – |
| `wpClassStory` | – | – | 25% |

Verbatim:
- "Đức mua 1 cái kẹo ở căng-tin. Mỗi cái kẹo giá 10 000 đồng."
- "Mai mua 1 quả xoài ở căng-tin. Mỗi quả xoài giá 1 000 đồng."
- "Nam mua 3 quyển sách giá 1 000 đồng và 2 cái bánh giá 1 000 đồng để tặng bạn."
- "Đức mua 4 quyển sách tặng các bạn trong tổ. Mỗi quyển sách giá 2 000 đồng."

The canteen also sells "quyển sách", which a school canteen does not.

Fix: build the per-item price table and draw the price from the tier's set ∩ the item's range, with a 500-draw range test. Apply it to the old shop/buy/two/left forms as well: they run at 48–79% implausible, and these digests are re-pinned in this PR anyway. Drop `book` from `CANTEEN_NOUNS`.

### B4. table-fill-missing `tableStoryClasses`: classes bigger than a class can be
The cells reuse the Nam/Nữ ranges (T2 10–40, T3 20–60) for "Lớp 3A / Lớp 3B" in one activity. Vietnamese primary classes have at most 35 pupils.

| Tier | Items with a class cell > 35 | Max |
|---|---|---|
| T2 | 63% (938/1493) | 40 |
| T3 | 99.8% (1490/1493) | 60 |

Example T3 seed 0: rows 3A `[21, 21, 20]`, 3B `[23, ?, 42]`, Cả khối `[44, 55, 62]` (3B has 42 in chess and 34 in swimming).

Fix: cap class cells at 35, or use grade rows ("Khối 3 / Khối 4 / Cả trường"), where 60 fits.

### B5. chance-bag `pencilStory` (50% of items): the text says coloured pencils, the picture shows marbles
`renderBag` in `src/ui/dialog-scenes/scenes/tally-bag-dice-scene-svg.ts:73-95` draws round `ds-marble` circles with aria-label "Túi bi". It has no story-dependent variant. A child reads "Trong túi có các cây bút màu… Lấy ra 1 cây bút màu vàng" over a picture of marbles.

Fix: either give the bag scene a pencil glyph and label, or pick a second situation that matches round tokens (the phase's own "rổ bóng / lọ kẹo") and make the aria-label follow the story.

### B6 (spec Req. 2, not the owner rule). mul-2d-1d-wp T1/T2: the arithmetic collapsed
The R325 cap of 40 shrank the operand pool:

| Tier | main (pairs, multipliers) | PR (pairs, multipliers) |
|---|---|---|
| T1 | 40 pairs, ×2…×9 | 8 pairs, ×2/×3 only |
| T2 | 36 pairs, ×2…×8 | 5 pairs, **always ×2** (15–19 × 2) |

The one-carry tier now drills only doubling. The phase says the number range does not change. The variety floor still passes only because names and nouns inflate the distinct count.

Fix: keep `pickMulPair(RANGE_99)` and use a collective owner (class, shop, library) whenever per × n > 40 at T1/T2, as T3 already does.

This follows from a reviewer decision (R325), so the lead may downgrade it. I recommend fixing it in this PR.

## Nits

- N1. `mul-div-word-problems.ts` is 237 lines (rule < 200; the recipe says split first).
- N2. Orphaned or stale doc comments where a `*_FORMS` const was inserted between a comment and its function:
  - "One step: n boxes…" above `MUL_WP_FORMS`, and "the loop above" refers to a loop below it.
  - "Tally: a strip…" in `table-generators.ts`.
  - "Which category…" and "Fill the empty cell…" in `table-fill-max-generators.ts`.
  - "One colour, drawn once (T1)" in `chance-bag-generators.ts`.
- N3. table-max-min T1 can still draw the books group and ask "Loại nào nhiều nhất? => Tổ 3" (576/3000 T1 items; T1 seed 0). The B4 fix keys on `form === 'books'`; key it on `group === 'books'`. This is pre-existing, but it is the same bug the PR fixed.
- N4. `table-generators.test.ts` T3 `toBe(5)` → `[3, 5]` is outside T28 and lets a 3-column farm table pass. Tie it to the story: books → 3, else 5.
- N5. EN:
  - "Lớp 3C lines up fish…": `MUL_WP_CLASSES` is hardcoded Vietnamese in the en output.
  - "Minh buys 1 books… Each books costs": a plural noun after "Each". The same pattern already exists in `changeStory`/`wpBuyStory` on main.
- N6. Pre-existing, follow-up (not introduced here):
  - Old `changeStory` and `wpTwoStory` prices (see B3).
  - Nam/Nữ cells up to 60 in a class.
  - Chickens in boxes in `wpMulGroups` / `unknownWpSubPack`.
- N7. Wording:
  - `wpSaveStory`: "Đức bỏ ống mỗi ngày 1 000 đồng, trong 4 ngày." reads more naturally as "Mỗi ngày Đức bỏ ống 1 000 đồng. Hỏi sau 4 ngày…".
  - `wpGiftStory`: "giá 2 000 đồng" is ambiguous; use "mỗi cái giá".
- N8. `FOOD_NOUNS` includes fish: "Đức có 36 con cá. Đức chia đều vào 3 đĩa." (13.5% of plates items). Drop it.

## Sample table (vi, verbatim; seeds = `mulberry32(seed·7919+13)`; 3000 per skill × tier, 15 per cell read)

| Skill | T | Story key | Sample | Verdict |
|---|---|---|---|---|
| mul-2d-1d-wp | 1 | wpMulGroups | Hùng có 3 hộp, mỗi hộp có 12 quyển sách. Hỏi Hùng có tất cả bao nhiêu quyển sách? => 36 | OK |
| mul-2d-1d-wp | 1 | wpMulRows | Mai xếp cái kẹo thành 2 hàng, mỗi hàng có 12 cái kẹo. Hỏi Mai có tất cả bao nhiêu cái kẹo? => 24 | B2 |
| mul-2d-1d-wp | 2 | wpMulRows | Hùng xếp con gà thành 2 hàng, mỗi hàng có 19 con gà. … => 38 | B2, B6 (×2 only) |
| mul-2d-1d-wp | 3 | wpMulGroups | Lớp 3C có 5 hộp, mỗi hộp có 19 quả xoài. Hỏi Lớp 3C có tất cả bao nhiêu quả xoài? => 95 | OK |
| mul-2d-1d-wp | 3 | wpMulRows | Lớp 3C xếp con cá thành 4 hàng, mỗi hàng có 16 con cá. … => 64 | B2 |
| div-2d-1d-wp | 1 | wpDivPlates | Minh có 28 quả táo. Minh chia đều vào 4 đĩa. Hỏi mỗi đĩa có bao nhiêu quả táo? => 7 | OK |
| div-2d-1d-wp | 2 | wpDivGroups | Minh có 38 cái kẹo. Minh chia thành các nhóm, mỗi nhóm có 8 cái kẹo. Hỏi cần ít nhất bao nhiêu nhóm để chia hết? => 5 | B1 |
| div-2d-1d-wp | 3 | wpDivGroups | Hoa có 23 cái bánh. … mỗi nhóm có 3 cái bánh. Hỏi xếp được đầy bao nhiêu nhóm? => 7 / còn dư => 2 / cần ít nhất bao nhiêu nhóm để chia hết? => 8 | B1 |
| div-2d-1d-wp | 3 | wpDivBoxes | Trang có 39 quả táo. Mỗi hộp đựng được 8 quả táo. … => 4 / 7 / 5 | OK |
| money-change-back | 1 | changeStoryCanteen | Đức mua 1 cái kẹo ở căng-tin. Mỗi cái kẹo giá 10 000 đồng. Đức trả 1 tờ 20 000 đồng. Được trả lại bao nhiêu đồng? => 10000 | B3 |
| money-change-back | 2 | changeStoryCanteen | Hoa mua 2 quả cam ở căng-tin. Mỗi quả cam giá 2 000 đồng. Hoa trả 1 tờ 5 000 đồng. … => 4000 / 1000 | OK |
| money-change-back | 3 | changeStoryCanteen | Minh mua 2 quyển sách ở căng-tin. Mỗi quyển sách giá 2 000 đồng. … | B3 |
| money-pick-notes | 1–3 | pickStoryBuy | Hùng mua một món đồ giá 35 000 đồng. Chọn các tờ tiền để đủ 35 000 đồng. => A, C, D | OK |
| money-wp | 1 | wpSaveStory | Đức bỏ ống mỗi ngày 1 000 đồng, trong 4 ngày. Hỏi Đức tiết kiệm được bao nhiêu đồng? => 4 000 đồng | OK (N7) |
| money-wp | 2 | wpGiftStory | Nam mua 3 quyển sách giá 1 000 đồng và 2 cái bánh giá 1 000 đồng để tặng bạn. … => 5 000 đồng | B3 |
| money-wp | 3 | wpClassStory | Minh có 20 000 đồng. Minh mua 2 cái bút tặng các bạn trong tổ. Mỗi cái bút giá 5 000 đồng. … => 10000 / 10000 | OK |
| tally-count | 1–3 | tallyStoryVehicles | Ghi lại mỗi xe qua cổng trường: O là xe đạp, X là xe máy. Có bao nhiêu dấu O? | OK |
| table-fill-missing | 3 | tableStoryClasses | Bảng ghi số bạn mỗi lớp tham gia mỗi môn. (3B: 42 in one activity; Cả khối 62) | B4 |
| table-fill-missing | 1 | tableStoryClasses | same story, cells 5–20 | OK |
| chance-bag | 1–3 | pencilStory | Trong túi có các cây bút màu. … Lấy ra 1 cây bút màu vàng. (picture: marbles) | B5 |
| unknown-add-sub-wp | 3 | unknownWpSubBags | Mai có một số quả cam. Mai cho Nam 2 quả cam. Bây giờ Mai còn 5 túi, mỗi túi có 7 quả cam. … => 35 / 37 | OK (chicken variant: B2) |
| unknown-mul-div-wp | 3 | unknownWpMulTeacher | Cô giáo gom 11 quả cam của Mai và 24 quả cam của Nam, rồi xếp đều vào các hộp, mỗi hộp 5 quả cam. … => 35 / 7 | OK (chicken variant: B2) |
| table-max-min | 3 | tableStoryBooks | Bảng ghi số sách mỗi tổ đã đọc. Tổ nào đọc nhiều sách nhất? => Tổ 1 / Tổ nào đọc ít sách nhất? => Tổ 3 | OK |
| table-max-min | 1 | tableStoryBooks | Bảng ghi số sách mỗi tổ đã đọc. Loại nào nhiều nhất? => Tổ 3 | N3 |

## Unresolved questions
- B6: should the lead keep the R325 cap at T1/T2 (and accept ×2-only at T2), or restore the range with collective owners?
- B3: does the owner want the price table in this PR (my recommendation) or in a follow-up that also fixes the old forms?
- Q35: does the owner OK the rewritten `wrong-answer-data.test.ts` assertions (renderRef bug fix)?
