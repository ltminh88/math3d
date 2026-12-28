# Thirty days of practice (fake child)

One daily run and one stage a day for 30 days. The daily set is the game planner
with both English gates open; the stage rotates through the twelve gates in map
order (field, garden, forest, city, tower, valley, workshop, cave, market,
numberfort, island, look), rounds and skill pool from each gate stage plan,
least-attempted first. A miss is one wrong pick then the right answer, no hints,
fast enough to move the Leitner box: clean pays 5 coins and steps the box up,
second-try pays 2 and steps it down. Daily finish +10 T, a gate first clear +10
(E for the English gates). The starting child has attempted every catalog skill
once (270 skills), boxes spread 1-5, all due on day 0; table
facts are not in the pool, and old gates ask only their reasoning skills, so
stage exposure of table facts is not measured here.

Rerun: `THIRTY_DAYS=1 npx vitest run tools/practice/thirty-days-of-practice.test.ts`

## Per child

| child | daily items | new / seen again per daily run | stage items | new / seen again per stage | coins/day T (avg, min-max) | coins/day E (avg, min-max) |
|---|---|---|---|---|---|---|
| 90% | 450 | 15.00 / 0.00 | 184 | 6.13 / 0.00 | 96.6 (64-115) | 17.9 (5-62) |
| 70% | 450 | 14.97 / 0.03 | 184 | 6.13 / 0.00 | 86.5 (58-109) | 15.5 (5-56) |
| weak add-4digit | 450 | 15.00 / 0.00 | 184 | 6.13 / 0.00 | 94.0 (64-114) | 17.5 (5-62) |

## Does the weak skill come back tomorrow?

- `add-4digit`: asked 30 times (30 in daily), on days 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30; it came back the next day 29 of 29 times.
- weak meas-perimeter-rect: `meas-perimeter-rect`: asked 2 times (0 in daily), on days 7, 19; it came back the next day 0 of 1 times.
- weak en-topic-animals: `en-topic-animals`: asked 1 times (0 in daily), on days 23; it came back the next day 0 of 0 times.

## Skills never asked, and the most-asked

| child | never asked | of which English | most-asked skills |
|---|---|---|---|
| 90% | 72 of 270 | 40 | meas-len-convert-far x30, add-sub-100000-wp x29, meas-ruler-read x28, add-sub-10000-wp x24, add-5digit x21, meas-len-add-sub x21, add-sub-1000 x14, add-sub-column x12 |
| 70% | 81 of 270 | 40 | add-4digit x30, meas-len-add-sub x30, meas-len-compare x30, meas-len-convert-far x30, add-sub-100000-bug-choice x29, add-sub-find-error x29, meas-len-order x29, add-sub-10000-bug-choice x24 |
| weak add-4digit | 72 of 270 | 40 | add-4digit x30, meas-len-convert-far x30, meas-len-choose-unit x28, meas-len-ladder x26, meas-len-add-sub x24, add-sub-column x16, add-sub-mental-round x16, sub-4digit x15 |

Never asked for 90%, by family: arithmetic 12, data 3, english 40, fraction 2, geometry 1, measurement 4, money 3, number 3, word-problem 4.

<details><summary>The list (72)</summary>

`wp-unit-then-times`, `meas-perimeter-polygon`, `meas-area-square`, `wp-times-then-sub`, `wp-divide-then-sub`, `meas-area-equal`, `meas-kg-read`, `num-order-1000`, `num-order-10000`, `num-order-100000`, `mul-2d-1d`, `div-2d-1d-remainder`, `div-tens-mental`, `mul-3d-1d-wp`, `div-3d-1d`, `mul-div-find-error`, `mul-4d-1d`, `div-thousands-mental`, `mul-5d-1d`, `mul-chain-operators`, `mul-div-zero-one`, `table-facts-compare`, `fraction-of-set-circle`, `fraction-of-set-number`, `money-recognize`, `money-total-notes`, `money-wp`, `tally-count`, `table-fill-missing`, `chance-bag`, `en-letters-i-l`, `en-letters-m-p`, `en-sounds-u-x`, `en-sounds-y-z`, `en-words-m-p`, `en-words-q-t`, `en-topic-colors`, `en-topic-school`, `en-topic-toys`, `en-topic-actions`, `en-topic-transport`, `en-topic-nature`, `en-topic-shapes`, `en-pattern-my-favourite`, `en-trace-lower`, `en-look-u3-words`, `en-look-u4-words`, `en-look-u8-words`, `en-look-u9-words`, `en-look-u6-pattern`, `en-look-u7-pattern`, `en-look-u11-pattern`, `en-look-u12-pattern`, `en-look-initial-sound-match`, `en-look-listen-sentence`, `en-look-u2-pattern-questions`, `en-look-u3-pattern-questions`, `en-look-u7-pattern-questions`, `en-look-u8-pattern-questions`, `en-look-u12-pattern-questions`, `en-lwb-true-false`, `en-lwb-picture-order`, `en-lwb-spell`, `en-lwb-sentence-match`, `en-lwb-word-search`, `en-lwb-sentence-builder`, `en-lwb-place-sticker`, `en-lwb-color-by-text`, `en-lwb-case-pair`, `en-lwb-value-check`, `geo-collinear`, `times-more-vs-times`

</details>

Never asked for 70%, by family: arithmetic 20, data 3, english 40, fraction 2, geometry 1, measurement 5, money 3, number 3, word-problem 4.

<details><summary>The list (81)</summary>

`wp-unit-then-times`, `meas-perimeter-polygon`, `meas-area-square`, `meas-wp-fence`, `wp-times-then-sub`, `wp-divide-then-sub`, `meas-area-equal`, `meas-kg-read`, `num-order-1000`, `num-order-10000`, `num-order-100000`, `add-sub-1000`, `add-sub-1000-wp`, `add-sub-10000-wp`, `add-5digit`, `add-missing-digit`, `mul-2d-1d`, `div-2d-1d-remainder`, `div-tens-mental`, `mul-3d-1d-wp`, `div-3d-1d`, `mul-div-find-error`, `mul-4d-1d`, `div-thousands-mental`, `mul-5d-1d`, `mul-chain-operators`, `add-sub-bug-choice`, `add-sub-bar-model-wp`, `add-sub-column`, `mul-div-zero-one`, `table-facts-compare`, `fraction-of-set-circle`, `fraction-of-set-number`, `money-recognize`, `money-total-notes`, `money-wp`, `tally-count`, `table-fill-missing`, `chance-bag`, `en-letters-i-l`, `en-letters-m-p`, `en-sounds-u-x`, `en-sounds-y-z`, `en-words-m-p`, `en-words-q-t`, `en-topic-colors`, `en-topic-school`, `en-topic-toys`, `en-topic-actions`, `en-topic-transport`, `en-topic-nature`, `en-topic-shapes`, `en-pattern-my-favourite`, `en-trace-lower`, `en-look-u3-words`, `en-look-u4-words`, `en-look-u8-words`, `en-look-u9-words`, `en-look-u6-pattern`, `en-look-u7-pattern`, `en-look-u11-pattern`, `en-look-u12-pattern`, `en-look-initial-sound-match`, `en-look-listen-sentence`, `en-look-u2-pattern-questions`, `en-look-u3-pattern-questions`, `en-look-u7-pattern-questions`, `en-look-u8-pattern-questions`, `en-look-u12-pattern-questions`, `en-lwb-true-false`, `en-lwb-picture-order`, `en-lwb-spell`, `en-lwb-sentence-match`, `en-lwb-word-search`, `en-lwb-sentence-builder`, `en-lwb-place-sticker`, `en-lwb-color-by-text`, `en-lwb-case-pair`, `en-lwb-value-check`, `geo-collinear`, `times-more-vs-times`

</details>

Never asked for weak add-4digit, by family: arithmetic 12, data 3, english 40, fraction 2, geometry 1, measurement 4, money 3, number 3, word-problem 4.

<details><summary>The list (72)</summary>

`wp-unit-then-times`, `meas-perimeter-polygon`, `meas-area-square`, `wp-times-then-sub`, `wp-divide-then-sub`, `meas-area-equal`, `meas-kg-read`, `num-order-1000`, `num-order-10000`, `num-order-100000`, `mul-2d-1d`, `div-2d-1d-remainder`, `div-tens-mental`, `mul-3d-1d-wp`, `div-3d-1d`, `mul-div-find-error`, `mul-4d-1d`, `div-thousands-mental`, `mul-5d-1d`, `mul-chain-operators`, `mul-div-zero-one`, `table-facts-compare`, `fraction-of-set-circle`, `fraction-of-set-number`, `money-recognize`, `money-total-notes`, `money-wp`, `tally-count`, `table-fill-missing`, `chance-bag`, `en-letters-i-l`, `en-letters-m-p`, `en-sounds-u-x`, `en-sounds-y-z`, `en-words-m-p`, `en-words-q-t`, `en-topic-colors`, `en-topic-school`, `en-topic-toys`, `en-topic-actions`, `en-topic-transport`, `en-topic-nature`, `en-topic-shapes`, `en-pattern-my-favourite`, `en-trace-lower`, `en-look-u3-words`, `en-look-u4-words`, `en-look-u8-words`, `en-look-u9-words`, `en-look-u6-pattern`, `en-look-u7-pattern`, `en-look-u11-pattern`, `en-look-u12-pattern`, `en-look-initial-sound-match`, `en-look-listen-sentence`, `en-look-u2-pattern-questions`, `en-look-u3-pattern-questions`, `en-look-u7-pattern-questions`, `en-look-u8-pattern-questions`, `en-look-u12-pattern-questions`, `en-lwb-true-false`, `en-lwb-picture-order`, `en-lwb-spell`, `en-lwb-sentence-match`, `en-lwb-word-search`, `en-lwb-sentence-builder`, `en-lwb-place-sticker`, `en-lwb-color-by-text`, `en-lwb-case-pair`, `en-lwb-value-check`, `geo-collinear`, `times-more-vs-times`

</details>

## Oddities

- 90%: 72 of 270 skills (26.7%) were never asked in 30 days, while the most-asked skill came up 30 times. Rerun: `THIRTY_DAYS=1 npx vitest run tools/practice/thirty-days-of-practice.test.ts`.
- 70%: 81 of 270 skills (30.0%) were never asked in 30 days, while the most-asked skill came up 30 times. Rerun: `THIRTY_DAYS=1 npx vitest run tools/practice/thirty-days-of-practice.test.ts`.
- weak add-4digit: 72 of 270 skills (26.7%) were never asked in 30 days, while the most-asked skill came up 30 times. Rerun: `THIRTY_DAYS=1 npx vitest run tools/practice/thirty-days-of-practice.test.ts`.
- Whether a weak skill returns tomorrow depends on the focus set: weak add-4digit (a focus skill) returned 29 of 29 times, while weak meas-perimeter-rect and weak en-topic-animals were never picked by the daily planner at all in 30 days. Rerun: `THIRTY_DAYS=1 npx vitest run tools/practice/thirty-days-of-practice.test.ts`.
- 40 English skills were never asked for every child: the workbook (en-lwb-*) skills stay out of daily practice and this rotation has no workbook gate, and several Look pattern skills belong to stages the rotation never reached. Rerun: `THIRTY_DAYS=1 npx vitest run tools/practice/thirty-days-of-practice.test.ts`.
- Daily runs are 450 items over 30 days (15.0 a day): the planner fills its 15 slots from the attempted pool, so a child who has touched everything gets a full set every day. Rerun: `THIRTY_DAYS=1 npx vitest run tools/practice/thirty-days-of-practice.test.ts`.
