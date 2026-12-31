# Grade-1 Vietnamese

The third subject on the grade-1 child's home page, beside English and maths.
24 stages in six blocks of four. Which stages are open is
`VIET1_READY_STAGES` and which are written is `VIET1_WRITTEN_STAGES`
(`src/viet1/viet1-readiness.ts`) — every number below names the file it was
read from.
One run is 8 questions of one stage (`src/levels/viet1/viet1-scene.ts`, the
grade-1 maths run planner with Vietnamese skills `viet1-stage<n>`).

## Where things live

- `src/viet1/` — pure logic, no DOM: the syllable machinery (`syllable.ts`,
  `stage-sounds.ts`, `learning-order.ts`), the word and sentence tables
  (`words-stage<n>.ts`, `sentences-stage<n>.ts`, gathered by `words.ts` and
  `sentences.ts`), one file per question form (`viet-*.ts`), the form tables
  (`viet-kinds.ts`, `viet-kinds-9-12.ts`, `viet-kinds-13-16.ts`,
  `viet-kinds-17-20.ts`, `viet-kinds-21-24.ts`), the strings
  (`viet-strings.ts`, `viet-strings-17-20.ts`, `viet-strings-21-24.ts`), and
  `viet1-readiness.ts`, which lists the stages a child may
  play (`VIET1_READY_STAGES`) apart from the stages written so far
  (`VIET1_WRITTEN_STAGES`).
- `src/levels/viet1/` — the level shell: `viet1-stages.ts` (the one table of
  blocks, stages, names and guides), `viet1-scene.ts` (a run in the number
  castle), `viet1-aloud.ts` (what the speaker reads), `viet1-word-line.ts`
  (the word or sentence to read, on its own line), and the panel CSS.
- `src/learning/` — `viet1-access.ts` (who may play), `viet1-progress.ts`
  (the progress box rows), `viet1-reading-time.ts` (extra answering time),
  and the daily planner's cap (`DAILY_VIET1_MAX = 5` in
  `daily-planner-types.ts`).
- `src/ui/` — the home-page cards and subject tabs, the practice-box sheets
  `practice-dialog-viet1.css`, `practice-dialog-viet1-sentences.css` (short
  sentences) and `practice-dialog-viet1-texts.css` with
  `practice-dialog-viet1-texts-phones.css` (long sentences and passages).

A card says what it holds: `showWordsToRead` in `viet1-word-line.ts` marks it
with `data-kind`, with `data-sentence` when a line to read has more than two
syllables and with `data-text` when one is longer than 24 characters. The
sheets choose letters and frames by these marks, so the short cards of stages
1–12 never take a rule made for a passage.

## The 24 stages and their forms, by tier

Read from the `viet-kinds*.ts` tables. A form listed twice (×2) is dealt
about twice as often as a form listed once. Listening forms stand only when
the game is in Vietnamese and the device has a Vietnamese voice.
Tier is the child's Leitner step in the stage (boxes 1–2, 3–4, 5).

| Stage | Tier 1 | Tier 2 | Tier 3 |
|---|---|---|---|
| 1 | picture-word, word-picture | picture-word-tone, build, split | find-initial, find-rhyme, find-tone, split |
| 2 | picture-word, word-picture, match, listen-picture | picture-word-tone, build, split, fill-initial | find-initial, find-rhyme, find-tone, split, fill-initial |
| 3 | picture-word, word-picture | picture-word-tone, build, split, fix-spelling | find-initial, find-rhyme, find-tone, split, fix-spelling |
| 4 | word-picture, true-false | build, split, order | find-initial, find-rhyme, find-tone, split, order, true-false |
| 5 | picture-word, word-picture, listen-word ×2 | fill-rhyme ×2, build | fill-rhyme ×2, split, find-rhyme |
| 6 | match (rhyme cards) ×2, picture-word, word-picture | order-word ×2, picture-word-tone | match, order-word, find-rhyme |
| 7 | picture-word, word-picture, listen-picture ×2 | fill-last ×2, build | fill-last, fix-final, split |
| 8 | true-false ×2, picture-word, word-picture | fill-rhyme ×2, build | true-false, fill-rhyme, split, find-rhyme |
| 9 | match-sentence ×2, picture-word, word-picture | fill-word ×2, build | fill-word, build, split, find-rhyme |
| 10 | listen-sentence ×2, word-picture, picture-word | order ×2, build | order ×2, split, find-rhyme |
| 11 | find-rhyme ×2, picture-word, word-picture | fill-rhyme ×2, fix-sentence | fix-sentence ×2, split, build |
| 12 | sentence-picture ×2, word-picture, picture-word | build, fill-rhyme, find-rhyme | sentence-picture, split, find-rhyme, order |
| 13 | sentence-picture ×2, fill-word | order ×2, fill-word | order, fill-word ×2, sentence-picture |
| 14 | sentence-picture ×2, listen-sentence (picture-sentence without a voice) | sentence-true-false ×2, sentence-picture | sentence-true-false, picture-sentence, order, fill-word |
| 15 | match-halves ×2, sentence-picture | order ×2, fill-word | fill-word ×2, order, match-halves |
| 16 | right-deed ×2, sentence-picture | deed-true-false ×2, picture-sentence | right-deed, deed-true-false, picture-sentence |
| 17 | passage-question ×2, passage-picture | passage-events ×2, passage-question | passage-idea ×2, passage-events, passage-question |
| 18 | sentence-picture ×2, fill-word | find-in-sentence ×2, fill-word | find-in-sentence, picture-sentence, fill-word, build |
| 19 | passage-question ×2, passage-picture | passage-true-false ×2, passage-question | passage-question ×2, passage-true-false |
| 20 | sentence-picture, fill-word, match-job | order ×2, proper-name | proper-name ×2, order, match-job, picture-sentence |
| 21 | passage-picture, passage-pair ×2 | passage-pair ×2, find-in-passage | find-in-passage ×2, passage-pair |
| 22 | passage-picture, passage-gap ×2 | passage-true-false ×2, passage-gap | passage-about ×2, passage-true-false |
| 23 | passage-picture, passage-ending ×2 | passage-events ×2, passage-ending | passage-events ×2, passage-ending |
| 24 | review of the four groups below, same tier and voice | | |

Which of stages 13–24 are open is `VIET1_READY_STAGES`; which are written
is `VIET1_WRITTEN_STAGES`. A form stands only while its stage has a table
row it can deal. Stage 24 has no form of its own: it draws from four groups alike —
stages 1–8, 9–12, 13–16 with 18 and 20, and 17, 19, 21–23 (`viet-review.ts`)
— and only the skill becomes `viet1-stage24`.

## Content tables and their rules

**Words** (`words-stage<n>.ts`, type in `words-types.ts`): one row is a word,
a phrase a child says it in, its picture if it has one, and `alsoCalled`, the
other words that picture can be called, which never stand in one question
with it. Counts today: 60, 64, 72, 40 words in stages 1–4; 80, 80, 89, 72 in
5–8; 64, 64, 64, 96 in 9–12. Stage 4 words are two syllables, the others of
stages 1–3 one; at least half of stages 1–3 carry a sound new to the stage;
every rhyme new to a stage of 9–12 stands in at least three of its words, and
every word of stages 9–11 carries a rhyme new to its stage
(`words.test.ts`, `words-stage-5-8.test.ts`, `words-stage-9-12.test.ts`).
No word repeats from an earlier stage, and no picture of stages 9–12 is
shared with any word of stages 1–12. A pictured word a child cannot name
alone stands only where the word is given (`viet-hard-pictures.ts`); the
stage 6 rhyme cards stand alone, so each card must pass the block list by
itself and each picture must be nameable (`viet-match-rhyme-cards.test.ts`).

**Short sentences, stages 9–12** (`sentences-stage<n>.ts`, type in
`short-sentence.ts`): 24, 32, 24 and 40 sentences. Each is three or four
syllables, lower case, no full stop, one word a card, with two table pictures
that together fit this sentence and no other; at least 16 sentences a stage
have two single-emoji pictures. The asked card carries a rhyme new to the
stage; its two wrong words make the sentence stop fitting the pictures, are
no part of the right word by syllables, name neither picture, and never read
alike with the right word anywhere. Every stage 12 sentence shares exactly
one picture with another sentence, so the two wrong scenes can each share one
picture with the right scene (`sentences-stage-9-12.test.ts`).

**Later tables** follow the same shape: theme sentences and deed sentences
of 13–16 (`theme-sentence.ts`), passages of 17 and 19 (`passage.ts`), nature
sentences of 18 (`nature-sentence.ts`), job places of 20 (`job-place.ts`) and
long passages of 21–23 (`long-passage.ts`: three or four printed sentences,
each part filled only where its questions need it). A passage with a picture
names both things of its own picture and none of the others
(`passage-scene-names.test.ts`), and the wrong statements of a stage do not
all change the same kind of detail (`long-passage-variety.test.ts`).
`sentences.ts` gathers every table; an empty table means the stage deals
only the forms that need no table, or nothing.

## The three checks every row passes

- **Learned by its stage** (`learning-order.ts`, `stage-sounds.ts`): a stage
  may ask only about first sounds and rhymes learned by that stage,
  distractors included; all six tones come in stage 1. `learnedBy(stage)`
  is the one answer every generator and test reads.
- **Read alike** (`same-sound.ts`, `viet-rhyme-groups.ts`): first sounds and
  rhymes that sound the same somewhere in the country, or that a child easily
  mixes up, are listed once. In `picture-word`, `listen-word`, the `find-*`
  forms, `fill-initial`, `fill-word`, `fix-sentence` and the passage forms a
  wrong button never sounds like the right one. In `picture-word-tone`,
  `fill-rhyme`, `fill-last`, `fix-final` and `fix-spelling` it may — and in
  `proper-name` the buttons may differ only by the capital letter. That is
  deliberate: in those forms the written letters are the question, and the
  picture says which word it is. The two wrong scenes of a sentence question
  never read alike with the right one.
- **Never met** (`blocked-syllables.ts`): one list of syllables a child must
  never meet, checked on every word, card, button and distractor the
  generators can deal, including a rhyme card standing alone. The list is
  never printed in a message, a test name or this file.

## The speaker, and reading time

The speaker reads the command alone — never the word the child must read and
never the word buttons; a listening question reads its word or sentence
after the command (`src/levels/viet1/viet1-aloud.ts`). First sounds are sent
as they are taught, tone names by their names. Without a voice for the
language of the game there is no loudspeaker button; a listening question
stands only when the game is in Vietnamese and the device has a Vietnamese
voice.
Answering time grows by 1.5 s for each syllable the child must read
(`MS_FOR_EACH_SYLLABLE = 1500`, `src/learning/viet1-reading-time.ts`): the
word in letters, the syllables on word buttons and word cards, the sentence
in the story, three for the build cards; the command does not count, because
the speaker reads it. Daily practice holds at most 5 Vietnamese items
(`DAILY_VIET1_MAX`), and Vietnamese stars travel in save code `M3D12`
(`src/store/save-code-v12-payload.ts`).

## Opening a stage

1. Write the content table and gather it in `sentences.ts` (or `words.ts`);
   the form tables already name the forms, and a form stands by itself once
   its table has a row it can deal.
2. Add the stage to `VIET1_WRITTEN_STAGES` in
   `src/viet1/viet1-readiness.ts` once its content table and its cards are
   done; add the whole block to `VIET1_READY_STAGES` once that block has been
   approved — whole blocks only, from stage 1 on, never part of a block.
   Names, guides and block titles live in `src/levels/viet1/viet1-stages.ts`; add the block there
   before its stages can stand on the page.
3. The ready-stages test must stay green without being edited for the new
   block: it checks properties, not a list.

## Which test holds which rule

- `viet1-ready-stages.test.ts` — whole blocks, from stage 1, only written
  stages open, at least the first six blocks, a full run of 8 at every
  tier of every open stage. `viet1-readiness.test.ts` — the test-build flag.
- `words*.test.ts`, `words-pictures.test.ts` — the word tables above.
- `sentences-stage-9-12.test.ts`, `order-sentences.test.ts` — the sentence
  tables; `viet-sentence-forms.test.ts` — the sentence forms deal and solve.
- `theme-sentences.test.ts`, `deed-sentences.test.ts`, `nature-sentences.test.ts`,
  `passages.test.ts`, `long-passages.test.ts` — the tables of stages 13–23;
  `viet-theme-forms.test.ts`, `viet-stories-17-20.test.ts`,
  `viet-long-passage-forms.test.ts` — their forms.
- `viet-generators.test.ts`, `viet-forms-clean.test.ts`,
  `viet-contract.test.ts`, `viet-kinds.test.ts` — every form of every stage
  deals clean questions in both languages, hints included.
- `viet-solver.test.ts` with `viet-test-solver.ts` — an independent solver
  answers every form from what the child sees; a form it cannot solve is a
  form whose question does not say enough.
- `syllable.test.ts`, `syllable-table.test.ts` — splitting and joining a
  syllable, the whole rhyme table.
- `viet1-aloud.test.ts`, `viet-voice-contract.test.ts` — what the speaker
  reads and never reads; `viet1-reading-time.test.ts` — the 1.5 s rule.
- `viet1-run.test.ts` — a whole run: eight questions, kinds taking turns, no
  word twice, nothing from the run before.
- Browser: `tests/e2e/viet1-open-stages.spec.ts` (the open blocks on the
  page, both languages), `viet1-practice-dialog-size.spec.ts` (the practice
  box at every frame size), `viet1-home-three-subjects.spec.ts`,
  `viet1-play-a-run.spec.ts`, `viet1-daily-and-progress.spec.ts`,
  `viet1-card-fits.spec.ts` and `viet1-text-cards.spec.ts` (every kind of card
  in every state), `viet1-practice-dialog-texts.spec.ts` (long texts in the
  practice box). `text-covered-on-card.ts` finds words that lie under
  anything else on the card.
