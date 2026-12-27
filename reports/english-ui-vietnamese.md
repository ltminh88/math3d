# Vietnamese left on the English screen (report only)

Measured on main `a16fb395` (27/12/2026): code reading plus one English
walk of profile / menu / world HUD / sticker book at 1180×820, plus the
item-c sweep findings. Nothing was changed. Each place: where it is, the
English I propose, and the old test line that pins today's text verbatim
("none" = no test line contains the string).

## 1. English stage names (CEC / LOOK / workbook / extra)

Stage titles are one Vietnamese string per unit, shown as-is on the
English home cards and the map replay list in both languages.

| Place | Today | Proposed English |
|---|---|---|
| `src/english/content/cec-units-block-1.ts:12` (and block-2:48, block-3:44, block-4:42, block-5:43, block-6:51) | `A–D nhận biết`, `E–H nhận biết`, `I–L…`, `M–P…`, `Q–T…`, `U–X…`, `W–Z nhận biết` | `Letters A–D`, `Letters E–H`, … |
| `src/english/content/cec-units-block-1.ts:60` (block-2:55 … block-6:79) | `Ôn tập 1` … `Ôn tập 6` | `Review 1` … `Review 6` |
| `src/english/content/cec-units-block-7.ts:67,78` | `A–Z · Xếp chữ 1/2` | `A–Z · Letter order 1/2` |
| `src/english/content/look/look-units-block-0.ts:12,17` | `Starter Từ mới`, `Starter Câu hỏi` | `Starter words`, `Starter questions` |
| `src/english/content/look/look-units-block-1.ts:11,12,13` (same pattern blocks 2–6, U1–U12) | `U1 Từ mới`, `U1 Câu hỏi`, `U1 Luyện từ` | `U1 words`, `U1 questions`, `U1 reading` |
| `src/english/content/look/look-units-block-1.ts:36` (blocks 2–6 likewise) | `Ôn tập 1` … `Ôn tập 6` | `Review 1` … `Review 6` |
| `src/english/content/look-wb/look-wb-stage-table.ts:33` | `` `Ôn tập ${block}` `` | `` `Review ${block}` `` |
| `src/english/content/look-ex/look-ex-stage-table.ts:56,62` | `U1 · 7 & ôn`, `Ôn U1&2` | `U1 · 7 & review`, `Review U1&2` |

Old test lines pinning these verbatim:
`src/english/english-books.test.ts:30` `'A–D nhận biết',`, `:36` and
`:138` `'Ôn tập 1',`, `:69` `'A–Z · Xếp chữ 1',`, `:130`
`'Starter Từ mới',`, `:132` `'U1 Từ mới',`;
`src/ui/english/english-home-stage-cards.test.ts:20` `'A–D nhận biết',`,
`:26` `'Ôn tập 1',`, `:59` `'A–Z · Xếp chữ 1',` (the whole expected
title lists in both files).

Note: these titles may be wanted in Vietnamese in vi mode; the fix is
probably a second English title per unit, like the lesson index already
has (`titleVi`/`titleEn`), not replacing the Vietnamese.

## 2. "XP · Cấp cao nhất"

`src/ui/hud.ts:34` builds `` `${xp} XP · Cấp cao nhất` `` and passes it
through `translateLongText`; the legacy dictionary has no entry, so
English keeps it. Proposed: `XP · Highest level` (or add the pair to
the dictionary). Old test line: none (only parity golden snapshots
contain it).

## 3. Lesson names in the practice box — already English

Checked, nothing left: the picker (`src/ui/lesson-picker.ts:28,46`) and
the run title (`src/ui/lesson-practice.ts:93`) already pick
`lesson.titleEn` in English, and topic names pick `topic.nameEn`
(`lesson-picker.ts:57`). If the reviewer saw Vietnamese here it may
have been before that wiring, or in a place I did not open (daily box
title is `td('title')`, already bilingual).

## 4. Weekday (and Sáng/Tối) inside the thermometer picture

The answer options are translated (`src/measurement/measurement-render.ts:20-22`
maps Thứ hai/ba/tư → Monday/Tuesday/Wednesday), but the labels drawn
inside the scene are not:
`src/measurement/m3-temperature-forms.ts:27`
`const DAY_LABELS = ['Thứ hai', 'Thứ ba', 'Thứ tư']` feeds the scene
readings at `:76`, and `:42-43` draws `Sáng` / `Tối`. Proposed scene
labels in English: `Monday/Tuesday/Wednesday`, `Morning/Evening`
(translate at scene draw, like the options). Old test lines:
`src/measurement/m3-measurement-forms.test.ts:285`
`expect(bigger?.params?.l, ...).toBe(dx > dy ? 'Thứ hai' : 'Thứ ba');`
and `src/measurement/measurement-generators.test.ts:228`
`const want = dx > dy ? 'Thứ hai' : 'Thứ ba';` — both pin the option
data, which need not change if only the scene label is translated.

## 5. From the item-c sweep (English maths stages)

- **Number reading stays Vietnamese** (Numberfort stages 4–6, both
  directions): story `The number reads “bảy mươi hai nghìn…”` and word
  options `tám mươi bảy nghìn…`. Sources:
  `src/numbers/place-value-read-generators.ts:21` (story words) and
  `src/numbers/numbers-distractors.ts:122` (option words), both calling
  `numberToVietnameseWords`. English helper exists but only 0–99
  (`src/numbers/number-words-en.ts:28`); it would need extending to
  100 000. Proposed: `The number reads “seventy-two thousand …”.`
  Old test line pinning the Vietnamese words: none found by string;
  seed/golden tests over these generators would move.
- **Money picture label `đồng`** (Market stage 3):
  `src/ui/dialog-scenes/scenes/money-notes-scene-svg.ts:57` draws
  `'đồng'` on every note. Proposed: keep `đồng` (it is the currency
  name, like "euro") or `dong` without the mark — owner's call.
  Old test line: `src/arithmetic/mul-div-large-generators.test.ts:377`
  `expect(story, ...).toContain('đồng');` (story text, not the picture).
- **Children's names with diacritics** in English stories (Ngọc, Hà,
  Đức…): `src/reasoning/reasoning-distractors.ts:134-145` name pairs.
  Proposed: keep — they are proper names; listed only so the owner
  decides once. Old test lines:
  `src/practice/question-wording.test.ts:18-20` `'Đức', 'Ngọc', 'Hà',`.

## 6. Found on the English walk

- **Quest card reward `+10 XP / câu`** on the bridge quest, English
  HUD: the template hard-codes it (`src/ui/dom-template.ts:40`) and the
  bridge branch never rewrites it (`src/ui/quest-chain.ts:183-195`
  sets reward to `undefined`); later quests use
  `tq('rewardPractice')` which already has English
  `+10 XP / answer` (`src/ui/quest-chain-strings.ts:150`). Proposed:
  use that same string on the bridge quest. Old test line: none.
- Profile name `Anh Thử` is the child's own name — not a fault.

## Not checked

Hint/feedback states of every maths screen in English; shop, settings,
progress and lesson-picker dialogs opened in English (code-read only);
English question types inside the four books (that is item i).
