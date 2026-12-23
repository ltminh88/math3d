# Coverage: LOOK 1 Workbook activity types → game kinds

Source of the counts: [reviewer-01 inventory](reviewer-01-workbook-activity-inventory.md) only.
It lists activity **types** and a lesson template that repeats in every unit; it gives no exact
per-unit numbers (R7: about 80/138 pages read). So each unit row below counts the template's
activities (an estimate, the same for every unit), never the book's own items. No book text is
quoted here; the book was not opened for this table.

Scripts: `src/english/content/look-wb/look-wb-stage-scripts.ts`. Stage map: 1 Starter · U1/U2
on 2/3 · Review 1 on 4 · … · U11/U12 on 17/18 · Review 6 on 19 · Starters 1/2 on 20/21.

## Conditional replacement (the new forms)

A new form only takes a round from an old form that appeared at least twice in that script, so
every old form keeps at least one round, the script length is unchanged (8 lesson rounds, 10
review rounds), and each new form appears at most once per script. Enforced by
`look-wb-new-form-allocation.test.ts` against the pre-new-form baselines.

| New form | Where it runs | Round it takes | Old form kept by |
|---|---|---|---|
| `place-sticker` | lessons U3, U4, U7–U12 | 3, one of the two `true-false` rounds (U1, U2, U5, U6 keep picture fill there) | `true-false` round 6 |
| `color-by-text` | lessons U1, U2, U5, U6, U8, U9, U10, U11 | 5, the sentence-match round | `match-pairs` round 1; sentence match still runs in reviews (round 5) |
| `case-pair` | Reviews 1–3 (stages 4, 7, 10) | 2, the first spelling round | spelling round 7 |

Round 5 is `color-by-text` in eight lessons; U3, U4, U7, U12 keep sentence match there, and
sentence match also remains a review round. No lesson hosts more than two of the new forms
(place-sticker plus color-by-text), and U1, U2, U5, U6 host only color-by-text.

## Per unit (lesson template, ≈ count per unit)

| Workbook activity type (lesson) | ≈ per unit | Game kind in the stage script | Round |
|---|---|---|---|
| Match word ↔ picture (L1) | 1 | `match-pairs` on `en-look-uN-words` | 1 |
| Listen and number / pick the picture (L1) | 1 | `listen-pick-picture` on `en-look-uN-words` | 2 |
| Read and draw (L1) | 1 | `place-sticker` in U3, U4, U7–U12; not hosted in U1, U2, U5, U6 (picture fill keeps round 3) | 3 |
| Listen, read and circle the right word (L2, 2-way) | 1 | picture fill on `en-look-uN-pattern` (U1, U2, U5, U6); no circle round in the other lessons (`place-sticker` took the duplicated `true-false` round; the remaining `true-false` is the L4 check) | 3 |
| Read and colour / read and draw (L2) | 1 | `color-by-text` in U1, U2, U5, U6, U8, U9, U10, U11; not hosted in U3, U4, U7, U12 (sentence match keeps round 5 there) | 5 |
| Number the picture / label a scene (L3) | 1 | `number-pictures` from stage 6; before it spelling (U1–U3) | 4 |
| Read and circle, read again and match (L3) | 2 | sentence match in U3, U4, U7, U12 lessons (round 5 went to `color-by-text` in the other eight) and in every review | 5, review 5 |
| Read and check yes/no about pictures (L4) | 1 | `true-false` | 6 |
| Listen and check; listen, number, then check (L4) | 2 | partly: `true-false` and `listen-pick-picture` (the game voice reads our own text, R6) | 2, 6 |
| Trace and write letters (L5, U1–U6) | 1 | not hosted: the workbook has no `trace-letter` round (D7); LOOK traces them | — |
| Write the letter / listen and circle the first letter (L5, U1–U6) | 2 | `letter-pick` on `en-look-phonics-initial` (the unit's own clearly pictured words, topped up to 4 from the latest earlier units when it has fewer: U3 has 2, U4 has 1; praise only for grade3) | 7 |
| Match upper ↔ lower case (L5) | 1 | `case-pair` in Reviews 1–3 only (stages 4, 7, 10, covering U1–U6); not in lessons or Reviews 4–6 | review 2 |
| CVC words, fill the middle vowel (L5, U7–U12) | 1–2 | spelling (`en-lwb-spell`, CVC words from stage 11) | 7 |
| Look and check who shows the value (L6) | 1 | `value-check` from the password pack in U1–U3, U5–U7, U9–U11 (#355); without the pack, and in U4, U8 and U12, the sentence builder keeps the round | 8 |
| Read and draw yourself / write about you (L6) | 1 | `sentence-builder` (card ordering, one per stage) | 8 |

Counts sum the "≈ per unit" column above; "listen and check" counts as hosted (partly). An
activity hosted only in the review after the unit (L3 sentence match, upper/lower case) counts
as not hosted in the lesson row and is named as review-hosted in the last column. The unit rows
were counted before the value check arrived (#355). In its nine units it takes the sentence
builder's round 8 once the pack is open, so the number of hosted activities stays the same.

| Unit | Stage | Template activities (≈) | Hosted in the lesson script | Not hosted in the lesson |
|---|---|---|---|---|
| U1 | 2 | 17 | 11 | 6: read & draw, L3 read-and-match ×2 (review), trace, upper/lower (Review 1), value check |
| U2 | 3 | 17 | 11 | 6: same (upper/lower in Review 1) |
| U3 | 5 | 17 | 11 | 6: L2 circle, read & colour, L3 read-and-match ×1 (review), trace, upper/lower (Review 2), value check |
| U4 | 6 | 17 | 11 | 6: same (upper/lower in Review 2) |
| U5 | 8 | 17 | 11 | 6: read & draw, L3 read-and-match ×2 (review), trace, upper/lower (Review 3), value check |
| U6 | 9 | 17 | 11 | 6: same (upper/lower in Review 3) |
| U7 | 11 | 15–16 | 10–11 | 5: L2 circle, read & colour, L3 read-and-match ×1 (review), upper/lower, value check |
| U8 | 12 | 15–16 | 10–11 | 5: L2 circle, L3 read-and-match ×2 (review), upper/lower, value check |
| U9 | 14 | 15–16 | 10–11 | 5: same as U8 |
| U10 | 15 | 15–16 | 10–11 | 5: same as U8 |
| U11 | 17 | 15–16 | 10–11 | 5: same as U8 |
| U12 | 18 | 15–16 | 10–11 | 5: L2 circle, read & colour, L3 read-and-match ×1 (review), upper/lower, value check |

## Reviews (≈ one each per review, Reviews 1–6 on stages 4, 7, 10, 13, 16, 19)

| Workbook activity type | ≈ per review | Game kind | Rounds |
|---|---|---|---|
| Find, circle and number words in a letter grid | 1 | `word-search` | 1, 6 |
| Match upper ↔ lower case | 1 | `case-pair` in Reviews 1–3; not hosted in Reviews 4–6 | 2 |
| Look and write (unscramble letters) | 1 | spelling | 7 in Reviews 1–3 (`case-pair` took round 2); 2, 7 in Reviews 4–6 |
| Write the first letter under a picture | 1 | `letter-pick` | 3 |
| Look and read, then check ✓/✗ | 1 | `true-false` | 4, 9 |
| Read and match a question to a picture | 1 | sentence match | 5 |
| Short text with questions (Reading Extra, Game pages) | 1 | `read-and-answer` (own LOOK texts, written-question form, 3 choices) | 8 |
| Circle the word (choice in a sentence) | 1 | picture fill (Reviews 1, 3); `number-pictures` on Reviews 2, 4, 6 and on Review 5 (U9/U10 make no picture fill) | 10 |
| "I can…" self-check | 1 | not hosted: a self-rating, not a question with an answer | — |

## Starter and Starters

| Stage | Workbook part | ≈ count | Game kind |
|---|---|---|---|
| 1 Starter | numbers, colours, greetings (incl. read and colour) | 4 | `listen-pick-picture` ×5, `match-pairs` ×3; colouring not hosted in the Starter script (`color-by-text` runs in lessons only) |
| 20 Starters 1 | R&W P1 picture + sentence ✓/✗; P2 scene + yes/no | 2 parts | `true-false` ×5 (three single pictures, two rows of pictures) |
| 20 Starters 1 | R&W P3 picture + scrambled letters | 1 part | spelling ×3 |
| 21 Starters 2 | R&W P4 gap text with a picture word box | 1 part | picture fill ×3 (U2, U5, U6 sentences) |
| 21 Starters 2 | R&W P5 scene + one-word answers | 1 part | `read-and-answer` ×3 |
| 21 Starters 2 | Listening (references only) | — | `listen-pick-picture` ×2 (U10, U11 words) |
| — | Speaking P1–P4 (point, place, answer) | 4 parts | not hosted: spoken answers (`place-sticker` covers placing objects in lessons, not the speaking test) |

## Still uncovered or only partly covered

- **Read and draw** (L1, Speaking P2): `place-sticker` hosts it in U3, U4, U7–U12 lessons; U1,
  U2, U5, U6 lessons and the speaking test have no placing round. "Draw yourself / about me"
  stays `sentence-builder`.
- **Read and colour / colour by text** (L2, L3, Starter, Game 1): `color-by-text` hosts it in
  eight lessons; U3, U4, U7, U12 lessons, the Starter and Game pages have no colouring round.
- **Look and check who shows the value** (L6): `value-check` hosts it in U1–U3, U5–U7 and U9–U11
  with the password pack open (#355); U4, U8 and U12 have no value round.
- **Match upper ↔ lower case**: `case-pair` hosts it in Reviews 1–3 (U1–U6 phonics); lessons
  and Reviews 4–6 have no case round. **Trace and write** remains unhosted in the workbook by
  decision (D7); the LOOK book already traces both cases.
- **L2 circle the right word**: picture fill hosts it in U1, U2, U5, U6; the other lessons
  spend round 3 on `place-sticker`, so their grammar pattern is practised through the sticker
  command and the L4 `true-false` check instead of a circle choice.
- **L3 read again and match**: sentence match keeps round 5 in U3, U4, U7, U12 lessons and
  runs once per review; in the other eight lessons round 5 went to `color-by-text`.
- **"I can…" self-check**, **Speaking**: no single right answer to check by tap.
- **Picture crossword** (Game 2): high cost, deferred in Phase 0b.
- **Picture-story ordering** (put the story pictures in order): deliberately not done; the
  closest hosted form is `number-pictures` (number a picture story / label a scene, L3 and
  review round 10).

## Gates in the tests

- `look-wb-new-form-allocation.test.ts`: every lesson and review keeps its baseline length,
  keeps every old kind at least once, hosts each new kind at most once, and a new kind only
  takes a round from an old kind that was duplicated; `case-pair` runs once in Reviews 1–3 and
  nowhere else.
- `look-wb-stage-scripts.test.ts`: script length = rounds for all 21 stages; every slot's kind is
  inside `look-wb-kind-support.ts` at its stage; every slot generates over 50 seeds × 3 tiers;
  no plain fill or word order; at most one sentence builder per stage; Starters 1 plays three
  single-picture and two row true/false rounds.
- `look-wb-look-alike-pictures.test.ts`: over 21 stages × 200 seeds, no board (match, listen,
  true-false, sentence match, picture fill, place-sticker, color-by-text) shows two
  equal or visually similar pictures, and no word board shows a word whose picture names
  something else.
- `look-wb-lesson-unit-focus.test.ts`: over 500 seeds, every lesson takes at least half its
  true/false, sentence-board, builder, place-sticker and color-by-text content from
  its own unit (with the documented floors for units that teach none of a kind), and earlier
  units fill the rest.
- `look-wb-generated-items.test.ts`: every LOOK word in every generated item is taught by its
  stage; every item has exactly one right answer (no look-alike or shared pictures, 3+ choices).
- `check-overlap --book look-wb`: the tool supports the book, but no local `look-wb` pack exists
  yet (Phase 5 builds it), so it skipped with exit 0. Rerun it once the pack is built.
