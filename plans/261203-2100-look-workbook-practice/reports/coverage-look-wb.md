# Coverage: LOOK 1 Workbook activity types → game kinds (Phase 3)

Source of the counts: [reviewer-01 inventory](reviewer-01-workbook-activity-inventory.md) only.
It lists activity **types** and a lesson template that repeats in every unit; it gives no exact
per-unit numbers (R7: about 80/138 pages read). So each unit row below counts the template's
activities (an estimate, the same for every unit), never the book's own items. No book text is
quoted here; the book was not opened for this table.

Scripts: `src/english/content/look-wb/look-wb-stage-scripts.ts`. Stage map: 1 Starter · U1/U2
on 2/3 · Review 1 on 4 · … · U11/U12 on 17/18 · Review 6 on 19 · Starters 1/2 on 20/21.

## Per unit (lesson template, ≈ count per unit)

| Workbook activity type (lesson) | ≈ per unit | Game kind in the stage script | Round |
|---|---|---|---|
| Match word ↔ picture (L1) | 1 | `match-pairs` on `en-look-uN-words` | 1 |
| Listen and number / pick the picture (L1) | 1 | `listen-pick-picture` on `en-look-uN-words` | 2 |
| Read and draw (L1) | 1 | deferred: drawing → `place-sticker` (D6) | — |
| Listen, read and circle the right word (L2, 2-way) | 1 | picture fill on `en-look-uN-pattern` (U1, U2, U5, U6); `true-false` elsewhere | 3 |
| Read and colour / read and draw (L2) | 1 | deferred: `color-by-text` (D6) | — |
| Number the picture / label a scene (L3) | 1 | `number-pictures` from stage 6; before it spelling (U1–U3) | 4 |
| Read and circle, read again and match (L3) | 2 | sentence match (`en-lwb-sentence-match`) | 5 |
| Read and check yes/no about pictures (L4) | 1 | `true-false` | 6 |
| Listen and check; listen, number, then check (L4) | 2 | partly: `true-false` and `listen-pick-picture` (the game voice reads our own text, R6) | 2, 6 |
| Trace and write letters (L5, U1–U6) | 1 | not hosted: the workbook has no `trace-letter` round (D7); LOOK traces them | — |
| Write the letter / listen and circle the first letter (L5, U1–U6) | 2 | `letter-pick` on `en-look-phonics-initial` (the unit's own clearly pictured words, topped up to 4 from the latest earlier units when it has fewer: U3 has 2, U4 has 1; praise only for grade3) | 7 |
| Match upper ↔ lower case (L5) | 1 | not hosted: no upper/lower pair kind yet; LOOK's trace rounds cover both cases | — |
| CVC words, fill the middle vowel (L5, U7–U12) | 1–2 | spelling (`en-lwb-spell`, CVC words from stage 11) | 7 |
| Look and check who shows the value (L6) | 1 | deferred: needs own value pictures (no LOOK bank words for values) | — |
| Read and draw yourself / write about you (L6) | 1 | `sentence-builder` (card ordering, one per stage) | 8 |

Counts sum the "≈ per unit" column above; "listen and check" counts as hosted (partly).

| Unit | Stage | Template activities (≈) | Hosted in the script | Deferred or not hosted |
|---|---|---|---|---|
| U1 | 2 | 17 | 12 | 5: read & draw, read & colour, trace, upper/lower, value check |
| U2 | 3 | 17 | 12 | 5: same |
| U3 | 5 | 17 | 12 | 5: same |
| U4 | 6 | 17 | 12 | 5: same |
| U5 | 8 | 17 | 12 | 5: same |
| U6 | 9 | 17 | 12 | 5: same |
| U7–U12 | 11, 12, 14, 15, 17, 18 | 15–16 | 11–12 | 4: read & draw, read & colour, upper/lower, value check (no trace or first letter; CVC spelling instead) |

## Reviews (≈ one each per review, Reviews 1–6 on stages 4, 7, 10, 13, 16, 19)

| Workbook activity type | ≈ per review | Game kind | Rounds |
|---|---|---|---|
| Find, circle and number words in a letter grid | 1 | `word-search` | 1, 6 |
| Look and write (unscramble letters) | 1 | spelling | 2, 7 |
| Write the first letter under a picture | 1 | `letter-pick` | 3 |
| Look and read, then check ✓/✗ | 1 | `true-false` | 4, 9 |
| Read and match a question to a picture | 1 | sentence match | 5 |
| Short text with questions (Reading Extra, Game pages) | 1 | `read-and-answer` (own LOOK texts, written-question form, 3 choices) | 8 |
| Circle the word (choice in a sentence) | 1 | picture fill (Reviews 1, 3); `number-pictures` on Reviews 2, 4, 6 and on Review 5 (U9/U10 make no picture fill) | 10 |
| "I can…" self-check | 1 | not hosted: a self-rating, not a question with an answer | — |

## Starter and Starters

| Stage | Workbook part | ≈ count | Game kind |
|---|---|---|---|
| 1 Starter | numbers, colours, greetings (incl. read and colour) | 4 | `listen-pick-picture` ×5, `match-pairs` ×3; colouring deferred |
| 20 Starters 1 | R&W P1 picture + sentence ✓/✗; P2 scene + yes/no | 2 parts | `true-false` ×5 (three single pictures, two rows of pictures) |
| 20 Starters 1 | R&W P3 picture + scrambled letters | 1 part | spelling ×3 |
| 21 Starters 2 | R&W P4 gap text with a picture word box | 1 part | picture fill ×3 (U2, U5, U6 sentences) |
| 21 Starters 2 | R&W P5 scene + one-word answers | 1 part | `read-and-answer` ×3 |
| 21 Starters 2 | Listening (references only) | — | `listen-pick-picture` ×2 (U10, U11 words) |
| — | Speaking P1–P4 (point, place, answer) | 4 parts | not hosted: spoken answers; placing objects is the deferred sticker kind |

## Deferred types and why

- **Read and colour / colour by text** (L2, L3, Starter, Game 1): needs the new `color-by-text`
  kind; D6 defers it until the 20-minute play test with the child.
- **Read and draw / draw yourself / place objects** (L1, L6, Speaking P2): drawing becomes the
  `place-sticker` kind, deferred with colouring (D6). "About me" is played as `sentence-builder`.
- **Look and check who shows the value** (L6): needs self-drawn value scenes; no LOOK bank word
  names a value, so no picture exists yet.
- **Match upper ↔ lower case**, **trace and write**: the workbook has no trace round by decision
  (D7); the LOOK book already traces both cases.
- **"I can…" self-check**, **Speaking**: no single right answer to check by tap.
- **Picture crossword** (Game 2): high cost, deferred in Phase 0b.

## Gates in the tests

- `look-wb-stage-scripts.test.ts`: script length = rounds for all 21 stages; every slot's kind is
  inside `look-wb-kind-support.ts` at its stage; every slot generates over 50 seeds × 3 tiers;
  no plain fill or word order; at most one sentence builder per stage; Starters 1 plays three
  single-picture and two row true/false rounds.
- `look-wb-look-alike-pictures.test.ts`: over 21 stages × 200 seeds, no board (match, listen,
  true-false, sentence match, picture fill) shows two equal or visually similar pictures, and no
  word board shows a word whose picture names something else.
- `look-wb-lesson-unit-focus.test.ts`: over 500 seeds, every lesson takes at least half its
  true/false, sentence-board and builder content from its own unit (true/false: 0 for U3, U4,
  U5, U7 and U12, which teach no true/false things), and earlier units fill the rest.
- `look-wb-generated-items.test.ts`: every LOOK word in every generated item is taught by its
  stage; every item has exactly one right answer (no look-alike or shared pictures, 3+ choices).
- `check-overlap --book look-wb`: the tool supports the book, but no local `look-wb` pack exists
  yet (Phase 5 builds it), so it skipped with exit 0. Rerun it once the pack is built.
