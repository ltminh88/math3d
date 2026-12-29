# English grade 3: division sign and numbers in words (survey)

Surveyed on this branch (`muse-sun/practice-test-reading`, the practice-test
code). Nothing here is implemented yet; it records where the two changes would
land, what they touch, and which existing tests pin the current behaviour.

## 1. Division sign: `52 : 2` in English, where forest and tower show `52 ÷ 2`

### Where the colon shows in English today

Counted by searching the source for a quoted `X : Y` (X/Y a digit, a `{param}`
or `□`), excluding tests, the English island and grade 1:

**English string templates carrying the colon (14):**

| File | Keys |
|---|---|
| `src/arithmetic/arithmetic-strings.ts` | `divCalc`, `divRemainderCalc`, `errorDiv` |
| `src/arithmetic/arithmetic-strings-extra.ts` | `checkFindDividend`, `divDigitsFirst`, `divRemPick` |
| `src/reasoning/reasoning-string-table.ts` | `fixRem`, `stmtRem` |
| `src/practice/wrong-answer-strings.ts` | `ruleZeroDivided`, `ruleDividedByOne` |
| `src/levels/shared/reasoning-round-strings.ts` | `opDivRem` |
| `src/ui/quiz-word-problem-strings.ts` | `cmpHint3`, `cmpSolved` |
| `src/ui/table-form-strings.ts` | `compareSignDivAsk` |

Each has a Vietnamese twin with the same colon (correct in Vietnamese), so
editing templates means editing only the `en` side, 14 lines.

**English templates naming the sign itself (5)** — no digits around the colon,
so a digit-based rewrite would miss them:
`expression-hint-strings.ts` `lookTwoSigns`, `reasoning-round-strings.ts`
`lookExpr` and `planExpr`, `cave-strings.ts` `hint2Expression`,
`garden-strings.ts` `hintFindMul` ("× and : …").

**Expressions built in code and passed as text params** — these reach the
screen through a template like `mentalCalc`/`exprText` (`{expr}`), so the
colon is in the data, not the template. The builders:

- arithmetic: `div-mental-generators.ts` (6 places), `mul-div-large-generators.ts`
  (2), `div-calc-generators.ts` + `div-mental-generators.ts` missing-digit
  `` `${a} : □ = ${q}` `` (3), `table-zero-one-generators.ts` (2),
  `table-fact-pickers.ts` (1), `mul-div-check-forms.ts` (1, the correct option
  label), plus fixed example expressions (`'60 : 3'`, `'2000 : 2'`, …);
- reasoning: `expr-compare-`, `expr-filter-`, `expr-brackets-story-`,
  `expr-from-story-generators.ts`, `word-problem-generators.ts`,
  `wp-unit-then-times-generator.ts`, `unknown-and-pattern-generators.ts`
  (choice labels and statements);
- quiz: `quiz/hint-text.ts`, `quiz/table-question-forms.ts`,
  `quiz/table-question-new-forms.ts`, `learning/question-generator.ts`;
- hints: `levels/cave/cave-hint-expression.ts` (9), `levels/garden/garden-hints.ts`
  (3), `levels/shared/step-operation.ts` (5).

**Shown outside the string tables altogether:** the map gate signs
`src/config/level-gate-config.ts` (`sign: '12 : 3'`, `'56 : 7'`) and
`src/ui/daily-quiz-hint-html.ts` (a hard-coded Vietnamese HTML line with
`${dividend} : ${divisor}` — Vietnamese-only today, so it is a separate
question). Forest and tower already do it right: a `divSign` key (`:` vi,
`÷` en) used where equations are built in code
(`forest-strings.ts`, `tower-strings.ts`, `fact-family-card.ts`,
`tower-question-card.ts`, `tower-hints.ts`), and the workshop/city English
hints already write `÷` in their templates.

### Is there one place to convert?

Yes, mostly. Every `defineStrings` table renders through `t()` in
`src/i18n/i18n.ts`, which already post-processes English output
(`applyEnglishTermOverrides`, then `applyEnglishSingularPlural`). Adding a
step there — in English only, replace ` : ` between two operands
(digit/`□`/`?` on both sides) with ` ÷ ` — would cover all 14 templates and
every code-built expression that arrives as an interpolated param, in one
place, with no generator or seed changes (the data keeps `:`, like the
grouped-number display copy in `numbers-strings.ts`). Sentence colons are
safe: they are not between two operands (`Work out: 52 ÷ 2`, clock times
`7:30` have no spaces). What it would **not** cover:

- the 5 templates naming the sign ("× and : …") — edit those `en` lines by
  hand, or extend the rewrite to `× and :` / `or : sign` shapes;
- text that never passes through `t()`: the gate signs in
  `level-gate-config.ts`, the daily-quiz hint HTML, and any aria label or
  canvas text built in code (forest/tower already use `divSign` there);
- the legacy translator (`legacy-translator.ts`) applies term overrides
  separately, so the helper would need to be shared if legacy strings should
  convert too.

Risks to check when implementing: anything that parses rendered text back
(`expression-spans.ts` already accepts both `:` and `÷`;
`english-singular-plural.ts` already treats both as division), and VLM speech
reading `÷` aloud in English.

### Existing tests pinning the colon in English

- `src/practice/wrong-answer-sign-hints.test.ts` — expects the English hint
  `Try 15 : 5 first, …` twice (lines 190, 217): these two expectations change
  to `15 ÷ 5` if the conversion lands.
- `src/i18n/english-singular-plural.test.ts` — pins that `100 : 1` blocks the
  singular like `100 ÷ 1` does; still true, no change needed.
- `src/ui/kit/expression-spans-unit-names.test.ts` — already expects `÷` in
  English; unaffected.
- Vietnamese pins (`garden-hints.test.ts` `56 : 7 = ?`, `question-wording.test.ts`
  equation regex with `:`) stay as they are, since Vietnamese keeps `:`.

## 2. Numbers in words: `num-read-write-1000/-10000/-100000` in English

### How it works today

`src/numbers/place-value-read-generators.ts` builds both forms with
`numberToVietnameseWords(n)` (`src/numbers/number-words-vi.ts`, 0–100 000):
the story param `words` for "The number reads “…”", and — via
`wordsChoiceStep` in `src/numbers/numbers-distractors.ts` — every option
label `wordsText {w}`. The templates around them are translated
(`numbers-strings.ts` `readWords`/`writeWords`/`askReading`), but the words
themselves are baked into the item data in Vietnamese, so the English screen
shows Vietnamese readings. The distractors are numbers first (swapped digits,
dropped zero, off-by-ten, wrong place, near misses), then worded — so the
choice set, the misconception tags and the correct option do not depend on
the language at all.

### What showing "six hundred and fifteen" needs

1. **An English words helper for 0–100 000.** `src/numbers/number-words-en.ts`
   exists but stops at 99 (area read-aloud options; grade 1 reuses it through
   `grade1-words.ts`). It needs hundreds and thousands groups, and two style
   decisions: "and" or not (`six hundred and fifteen` vs `six hundred
   fifteen`), and the thousands separator (`sixty-one thousand two hundred
   and thirty-four`, comma or not). Hyphenated tens are already the house
   style (`forty-two`).
2. **A language switch at render time, not in the generator.** Two precedents:
   - grade 1 passes `w:45` as a param and `renderGrade1Prompt` words it in
     the child's language — clean, but changing the param shape changes the
     item data, so the three skills' seed pins move
     (`numbers-seed-equal.test.ts`, `catalog-seed-pins.ts`) and the oracle in
     `numbers-generators.test.ts` that parses `params.words`/`params.w` back
     with `wordsToNumber` has to follow;
   - measurement keeps Vietnamese words in the data and translates at render
     (`measurement-render.ts`: a reverse map of the 0–99 Vietnamese readings
     to numbers, then `numberToEnglishWords`). For 0–100 000 a reverse map
     is 100 001 entries built at startup — instead the Vietnamese parser
     already written for tests (`wordsToNumber` in
     `numbers-test-oracles.ts`) could move into production code, or the
     render layer can carry the number alongside the words.
   Either way the switch belongs in `renderNumbersPrompt`
   (`numbers-strings.ts`), which already rewrites display params (grouped
   digits) without touching the data. Hints (`number-form-hints.ts`) and
   wrong-answer feedback render through the same family renderer, so they
   follow automatically; the term-test slots and numberfort stages reuse the
   same generators.
3. **Distractors:** unchanged as numbers; only their labels reword. English
   readings are injective like Vietnamese, so no two options collide. Two
   difficulty notes: the Vietnamese zero-place traps (`không trăm`, `lẻ`)
   have no English counterpart — `6 015` reads "six thousand and fifteen",
   so the dropped-zero distractor is easier to spot in English; and English
   readings run longer, so option wrapping/length guards need a look
   (`choice-sentence-length.test.ts`).
4. **Edge cases to word:** 1 000 / 10 000 / 100 000 (the tier-3 edge draw),
   zero hundreds inside thousands, and capitalisation (the story quotes the
   words mid-sentence, options stand alone — both lower-case today).

### Existing tests pinning the Vietnamese words

- `src/numbers/number-words-vi.test.ts` — the hand-written oracle table for
  the Vietnamese helper; an English helper wants the same treatment.
- `src/numbers/numbers-generators.test.ts` — oracle parses the story/option
  words back to the number (`wordsToNumber`); pins the data carrying
  Vietnamese words, so it changes only under the `w:<n>` option above.
- `src/practice/question-wording.test.ts` — `VI_READING_KEYS`
  (`wordsText`, `readWords`) exempts these keys from the
  no-Vietnamese-in-English check; the exemption can go once English renders
  English, and the test then guards the fix.
- `src/numbers/numbers-seed-equal.test.ts` + `src/practice/catalog-seed-pins.ts`
  — seed pins for the three skills; they move only if the item data changes,
  not if the switch is render-only.
- `src/levels/shared/number-form-hints.test.ts` — finds `readWords` items for
  the hint paths; wording of hints, not of the readings.
