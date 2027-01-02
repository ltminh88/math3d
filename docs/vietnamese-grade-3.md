# Grade-3 Vietnamese

The Vietnamese subject on the grade-3 child's home page, beside English and
maths. 18 stages in five blocks (`VIET3_BLOCKS` in `src/viet3/viet3-stages.ts`):
blocks of four stages, then a last block of two. Which stages are written and
which a child may play are `VIET3_WRITTEN_STAGES` and `VIET3_READY_STAGES`
(`src/viet3/viet3-readiness.ts`) — every number below names the file it was
read from. One run is 8 questions of one stage: a reading stage asks four
questions about each of two texts (`src/viet3/reading-run.ts`), and a stage of
words and sentences deals eight single questions through the run planner
(`planStageRun` in `src/levels/math1/math1-run-plan.ts`).

## Where things live

- `src/viet3/` — pure logic, no DOM: the stage table and names
  (`viet3-stages.ts`), readiness (`viet3-readiness.ts`), the item shape
  (`viet3-item.ts`), the form table (`viet3-generators.ts`), one file per
  family of forms (`word-kind-forms.ts`, `sentence-forms.ts`,
  `spelling-forms.ts`) with their word and sentence tables
  (`words-stage2.ts`, `sentences-stage2.ts`, `sentences-stage3.ts`,
  `spelling-stage4.ts`), the reading texts and their questions
  (`stories-stage1*.ts`, `reading-text.ts`, `reading-question.ts`,
  `reading-run.ts`), the strings (`viet3-strings.ts`), who may play
  (`viet3-access.ts`), and reading time (`viet3-reading-time.ts`).
- `src/levels/viet3/` — the level shell: `viet3-level.ts` and `viet3-scene.ts`
  (a run), `plain-card.ts` (a question of words and sentences on its card),
  `reading-stage.ts` and `text-pane.ts` (a text beside its questions),
  `answers-are.ts` (how much room the answers take), `largest-letters.ts`,
  and the panel sheets `viet3-plain-card.css`, `viet3-reading-card.css`,
  `viet3-text.css` with their low-window companions.
- `src/learning/` — the daily cap (`DAILY_VIET3_MAX` in
  `daily-planner-types.ts`, applied in `daily-planner.ts`), which keys may
  enter a daily set (`daily-key-access.ts`), the progress rows for parents
  (`viet3-progress.ts`), and reading time (`reading-time.ts`).
- `src/ui/` — the two doors on the start page and the subject row
  (`viet3-door.css`), the practice-box sheet `practice-dialog-viet3.css`, and
  the mark that tells the box a question is grade-3 Vietnamese
  (`daily-steps-subject-mark.ts`).

## The stages and their forms, by tier

Read from `FORMS` in `src/viet3/viet3-generators.ts`: a stage lists the forms
of its first tier, then the forms of the two tiers after it, which share one
list. Tier is the child's Leitner step in the stage.

| Stage | Tier 1 | Tiers 2–3 |
|---|---|---|
| 1 (reading) | two texts, four questions each: three plain, one deep | two plain, two deep at tier 2; one plain, three deep at tier 3 |
| 2 | word-kind, word-in-sentence, sort-words | odd-word, two-in-sentence |
| 3 | sentence-kind, end-mark | order-sentence, which-sentence, wrong-mark |
| 4 | right-spelling, wrong-spelling | fill-letters, right-sentence |

The reading counts are `PLAIN` in `src/viet3/reading-run.ts`. Two ways of
answering stand beside the usual buttons. A word is tapped where it stands in
its sentence (`word-in-sentence`, `two-in-sentence` in
`src/viet3/word-kind-forms.ts`): the sentence is printed whole and the
tappable words are buttons inside it. Cards are sorted into named groups
(`sort-words`, same file): each card is tapped, then the group it belongs to,
and the places of a group stand in level rows. Stages 5–18 have names and
guides in `src/viet3/viet3-stages.ts` and no forms yet.

## Written, ready, and the test flag

`VIET3_WRITTEN_STAGES` lists the stages whose content exists;
`VIET3_READY_STAGES` lists the stages a child may play, and a block opens
whole, after it has been read through (`src/viet3/viet3-readiness.ts`). In a
test build, `globalThis.__VIET3_READY__ = true` forces every written stage
open and `false` closes them all; outside a test build the flag does nothing.
The doors and the subject row follow `anyViet3StageReady` in the same file, so
a grade-1 child never sees this subject.

## What counts as the same question

A question names what it asks about in its `about` field, and
`makeViet3Item` puts that in `item.numbers` (`src/viet3/viet3-item.ts`), so
the run planner (`planStageRun` in `src/levels/math1/math1-run-plan.ts`)
asks about one word or sentence once in a run and lets the kinds take turns.
Across runs, identity is the fingerprint in
`src/practice/item-fingerprint.ts`: the story, the step's prompt and its
correct answer. Wrong options are no part of a signature, and for a
Vietnamese order or match question only the right cards in their right order,
or the pairs, count — never where the cards lie. A reading question is the
same at another tier and with its answers in another order
(`src/viet3/reading-run.ts`), and a text met longest ago, or never met, is
dealt first.

## Rules for texts, sentences, answers and hints

- A command is short and stands on its own line; a sentence to read is short
  enough to take in at once. The unit tests of each form family hold the
  lengths (`src/viet3/sentence-forms.test.ts`, `src/viet3/word-kind-forms.test.ts`).
- Every question has exactly one right answer, and no wrong button is also
  right: a near word, a word of the same topic, or a sentence wrong in one
  named way (`src/viet3/word-kind-forms.ts`, `src/viet3/sentence-forms.ts`,
  `src/viet3/spelling-forms.ts`).
- No guess beats half: not the longest button, not the shortest, not a button
  repeating a word of the question, and the right answer is not always the
  one most like the wrong ones. Each form family counts this over thousands
  of dealt questions in its test file.
- Hints come in two rungs, a way to think and then a narrower ask, and neither
  names the answer: the tests check the hint text against the right button.
- When a position rule goes red — the right answer standing too often in one
  place, or a tapped word too often first — choose another sentence pattern
  or another table row. Do not swap words inside a sentence to move the
  answer: the sentence stops sounding like Vietnamese, and the next row
  breaks the same rule again.
- Spelling follows the game's own house forms, and a word that is also a
  right answer somewhere else never stands as a wrong button
  (`src/viet3/spelling-stage4.ts`).

## Reading time and the hint bulb

Nothing is read aloud in this subject, so everything printed counts, the
command included: 0.8 seconds a syllable (`MS_FOR_EACH_SYLLABLE = 800` in
`src/viet3/viet3-reading-time.ts`). The answers count too, and a sentence
tapped in place counts whole, words that cannot be tapped included. A reading
text counts once, before the first of its four questions. The hint bulb waits
for that reading time and then glows after ten quiet seconds
(`src/levels/viet3/hint-waits-for-the-story.test.ts`), so it never hurries a
child who is still reading.

## Daily practice, progress and the save code

A daily set holds at most four grade-3 Vietnamese questions
(`DAILY_VIET3_MAX = 4` in `src/learning/daily-planner-types.ts`), and never a
reading stage: `daily-key-access.ts` refuses reading skills, because a text
does not fit a daily box. A skill key the catalogue does not know is refused
before anything else (`keyAllowed` in `src/learning/daily-key-access.ts`), so
a stale save cannot deal a question from a stage that does not exist. Parents
see one row per block with its stars (`src/learning/viet3-progress.ts`), and
a stage's number is its place in the child's saved stars, so it never
changes (`src/viet3/viet3-stages.ts`).

## The screen

Letters keep the stage card's sizes where they fit and never go under the
floor: 22 px on a tablet, 20 px in a low window, 18 px on a phone, buttons at
least 56 px tall on a tablet and 44 px on a phone, 8 px apart
(`src/ui/practice-dialog-viet3.css`, which sets `--v3-letter`, `--v3-button`
and `--v3-gap` for the practice box; the stage card sheets in
`src/levels/viet3/` hold the same floors). Only the text pane of a reading
stage scrolls; the question, its answers and the hint stay in view
(`src/levels/viet3/text-pane.ts`). How the answers stand is read off the card
by `answersAre` in `src/levels/viet3/answers-are.ts`: `words` side by side,
`phrases` a row each, `sentences` the whole width — and a sentence tapped in
place, a sorting board and a joining board take the whole width too. The box
keeps the width it asked in until the question is done.

## Adding a stage

1. Name it in `src/viet3/viet3-stages.ts` if it is not named yet; its number
   never changes, because saved stars stand by it.
2. Write the table first, with its rules in the table's own test: one right
   answer, no second right button, guesses under half, hints that do not
   name the answer.
3. Write the forms, then list them in `FORMS` in
   `src/viet3/viet3-generators.ts` — tier 1 first, then tiers 2–3 — or, for a
   reading stage, add its texts and let `src/viet3/reading-run.ts` deal them.
4. Add the stage to `VIET3_WRITTEN_STAGES` in
   `src/viet3/viet3-readiness.ts`. It stays closed: the test flag opens it.
5. Measure the card: add the stage to the plain-card and practice-box size
   specs, in both languages, at every window they list. A window that cannot
   fit at the floor is reported with its numbers, not fitted by lowering the
   floor.
6. Read every question cold, as a child meets it, before the block opens.
7. Open the block by adding its stages to `VIET3_READY_STAGES`, whole, and
   run the door, home-page and daily specs without the test flag.

## Which test holds which rule

- `src/viet3/viet3-generators.test.ts` — every written stage deals, every
  tier, and no stage deals a kind of another stage.
- `src/viet3/word-kind-forms.test.ts`, `src/viet3/sentence-forms.test.ts`,
  `src/viet3/spelling-forms.test.ts` — one right answer, hint silence, guess
  rates, command and sentence lengths, for stages 2, 3 and 4.
- `src/viet3/reading-run.test.ts` and `src/viet3/reading-texts.test.ts` — two
  texts, four questions each, plain and deep counts by tier, no text twice.
- `src/viet3/viet3-reading-time.test.ts` — 0.8 seconds a syllable, answers and
  the whole tapped sentence counted, a text counted once.
- `src/learning/daily-planner-viet3.test.ts` — at most four a day, no reading
  stage, unknown keys refused.
- `tests/e2e/viet3-plain-cards.spec.ts` — the stage card at every window, in
  both languages, asked, hinted, wrong and done: no scroll, no covered words.
- `tests/e2e/viet3-practice-dialog-size.spec.ts` — the same in the practice
  box, letter and button floors, spacing, and the box keeping its width.
- `tests/e2e/viet3-every-question.spec.ts` and
  `tests/e2e/viet3-passage-fits.spec.ts` — every real question of the open
  stages, and the reading text beside its questions.
- `tests/e2e/viet3-door-and-home.spec.ts`, `tests/e2e/viet3-block1.spec.ts`,
  `tests/e2e/viet3-daily-and-progress.spec.ts` — the doors, the open block
  without the test flag, the daily set and the parents' rows.
