# Reviewer 01: LOOK 1 Workbook, activity inventory (no book text)

The reviewer read the local scan `English /LOOK-1-Workbook.pdf` (138 PDF pages; workbook pages 1–133 plus the covers).
This file lists only the structure and the activity *types*. It contains no sentences, stories or pictures from the book.
Never open `English /` from a Muse or subagent.

## Structure (from the contents page)
- Starter "Look": p4–7, 2 lessons.
- Units 1–12: about 6 pages each, with a fixed lesson template (below).
- Extras after every 2 units:
  - Function (classroom language), School Trip (video recall) and Review (Units n–n+1). Review 1 = Units 1–2 … Review 6 = Units 11–12.
  - After Units 4, 8 and 12: Game and Reading Extra 1–3. At the end: Bonus School Trip and Bonus Reading Extra.
- Cambridge Pre-A1 **Starters practice test**: p106–119.
  - Reading & Writing Parts 1–5.
  - Speaking Parts 1–4 (point and answer about a scene).
  - Listening appears only as references.
- Back matter: a Grammar reference per unit (p120–131, a pattern box plus 1–2 drills per lesson), Functions (p132) and a Word List (p133).
- The front cover carries the child's name and a phone number. Never crop or ship it.

## Unit lesson template (repeats for Units 1–12)
| Lesson | Typical activities (types) |
|---|---|
| L1 Words | match word ↔ picture; read and draw; listen and number the pictures |
| L2 Grammar | listen, read and circle the right word in a short text (2-way choice); read and draw / read and colour |
| L3 Reading | number the picture (label parts of a scene); read and circle (choice inside a text); read again and match / colour by text |
| L4 Grammar | read and check yes/no answers about pictures; listen and check; listen and number, then check |
| L5 Phonics | trace and write upper/lower letters (L5 in U1–U6) or CVC words (U7–U12); match upper ↔ lower; write the letter; listen and circle the first letter |
| L6 Value | look and check who shows the value; read and draw yourself (open) |

## Extras
- **Review pages:**
  - find, circle and number words in a letter grid (word search, about 6×9 letters, words written horizontally);
  - look and write (unscramble letters);
  - write the first letter under a picture;
  - look and read, then check ✓ or ✗;
  - read and match a question to a picture and a short answer;
  - "I can…" self-check.
- **Function:** listen, read and circle inside a dialogue; read and check the right classroom phrase for a picture.
- **School Trip:** remember and check what was in the video; draw a sign; draw and colour your favourite thing, then circle words.
- **Game / Reading Extra:** T/F after a short text, number pictures in order, circle the words.
- **Starters R&W:**
  - P1 picture plus a sentence → ✓/✗.
  - P2 a scene plus statements → yes/no.
  - P3 picture plus scrambled letters → spell the word.
  - P4 a short text with gaps and a picture word box → choose the word.
  - P5 a scene plus questions → one-word answers.
- **Speaking:** point to things in a scene; put objects on/under/next to (read and draw); answer questions about pictures.
- **Grammar reference:**
  - pattern box per lesson, then circle A/B;
  - write ✓/✗;
  - circle his/her;
  - number the pictures;
  - draw a face then read and colour;
  - write a sentence about a scene.

## Activity type → frequency (approx.) → game host
| Type | ≈count | Host |
|---|---|---|
| Choose the right word in a sentence (circle A/B) | 40+ | `fill-pattern` / `read-and-answer` (exists) |
| ✓/✗ or yes/no about a picture | 30+ | new `true-false` (two big buttons) or `read-and-answer` |
| Match word/sentence ↔ picture | 20+ | `match-pairs` (long-label tiles for sentences) |
| Number pictures (order / label a scene) | 15+ | `order-words` with picture tiles, or a new `label-scene` |
| Listen and circle / number / check | 20+ | `listen-pick-picture`, `listen-choose-sentence` |
| Trace and write letters / CVC words | 12 | `trace-letter` (exists; CVC words would be new) |
| First letter / match upper ↔ lower | 12 | `letter-pick`, `match-pairs` |
| Unscramble letters | 7 | `order-words` with letter tiles |
| Word search grid | 6 | new `word-search` |
| Read and colour / draw | 15+ | new `color-by-text`; "draw" becomes `place-sticker` |
| Write about you / draw yourself (open) | 10+ | new `sentence-builder`, completion only |
| Gap text with a picture word box (Starters P4) | 1–2 | `fill-pattern` with picture choices |
| One-word answer about a scene (Starters P5) | 2 | `read-and-answer` with picture choices |

## Constraints found in code (see research/researcher-01)
- The LOOK level has 52 stages. Save codes cap `stageStars` at 64 per level and keep a fixed list of level ids (`save-code-v3-payload.ts` `M3D3_LEVELS`). A new level id would be dropped from exported codes unless a new save-code version adds it.
- LOOK is grade3-only (content-access on the P2+P3 branch).
- grade3 gets praise only for `letter-pick` and `trace-letter`.
