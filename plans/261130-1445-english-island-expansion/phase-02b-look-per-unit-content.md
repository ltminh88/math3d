# Phase 2B: Look per-unit content (stages 9–52)

## Context links
- Parent: [plan.md](plan.md) (D1, D3, D5, Q5) · Depends on: 1B (lane order); unit append after
  [1A](phase-01a-stage-engine-gate-review.md) + [2A](phase-02a-stage-map-ui-grouping.md) merged
- Research: [researcher-02](research/researcher-02-content-and-tracing-report.md) §A2, §A4
- Docs: `docs/code-standards.md`; Look spelling American (validation 2026-11-26)

## Overview
- Date: 2026-11-30
- Description: 44 appended Look stages: Starter (words, pattern) + 6 blocks of 2 units ×
  (Words, Pattern, Reading) + 1 "Ôn & Phonics" stage per block (review + phonics, later trace and
  initial sound). Adds ~54 missing words, a second own pattern bank (12 × 6 = 72 sentences) and
  12 own short reading texts (2–3 sentences + 2 questions each).
- Priority: P1
- Implementation status: done (#134, #136)
- Review status: pending
- Owner: lane B muse-min · Effort: 3d

## Key Insights
- Biggest word gaps: U3 People, U7 Town, U11 Beach, U12 free-time phrases (phrase entries,
  e.g. a 2-word verb phrase as one tile).
- Second bank only for question forms (e.g. "Is it a ___?", "Where's the ___?", "Can a ___ ___?"):
  generic templates filled with our words. Never the book's dialogues or chants.
- Reading texts are our own little scenes about the unit topic (e.g. a child, a pet, a room);
  questions are 2–3 choice taps; they feed 3B `read-and-answer` (no new kind needed here).
- `look-units.ts` is 174 lines: keep stages 1–8 there, new units in per-block files.

## Requirements
- Functional
  - Word banks (`look-word-bank-*.ts`): ~54 words with picture + vi gloss, American spelling.
  - `look-patterns-questions.ts`: 12 patterns × 6 own sentences (tiles ≤ 4, prompt line shown).
  - `look-reading-texts.ts` (+ split if > 200 lines): 12 texts `{unit, lines[2..3], questions[2]
    {prompt, choices[2..3], answer}}`, words ⊆ unit + earlier banks.
  - Units 9–52 in `look-units-block-*.ts` (Starter block + 6 blocks); `kind`: unit words → `unit`,
    reading → `reading` (rounds 6), block close → `review` (rounds 10).
  - `look-stage-plan.ts` `STAGES = 52`, `BLOCK_STARTS`; consistency test.
  - Schema test: reading texts only use known words; each question has exactly one answer.
- Non-functional: files < 200 lines; content stays in the lazy look chunk.

## Architecture
- `look-word-bank-*.ts`, `look-patterns-questions.ts`, `look-reading-texts.ts` →
  `look-units-block-{0..6}.ts` → `look-units.ts` (`LOOK_UNITS`) → `ENGLISH_BOOKS.look.stages = 52`.
- Reading stage skills: existing `en-look-uN-words` until 3B adds `en-look-read-answer` via its
  stage-skill map.

## Related code files
- Create: `src/english/content/look/look-patterns-questions.ts`, `look-reading-texts.ts`,
  `look-units-block-0.ts` … `look-units-block-6.ts`
- Modify: `look-word-bank-starter.ts`, `look-word-bank-u1-u4.ts`, `-u5-u8.ts`, `-u9-u12.ts`,
  `look-svg-pictures.ts`, `look-units.ts`, `look-content-schema.test.ts`,
  `src/levels/look/look-stage-plan.ts` (+ test), `tests/e2e/english-stage-map.spec.ts` (Look count)
- Never: `English /`; `audio-map-look.ts` (Phase 4)

## Implementation Steps
1. Branch `muse-min/look-content` after 1B PR 2; words + pictures + glosses.
2. Question-form bank (72 own sentences); reviewer reads every sentence.
3. 12 reading texts + questions; schema test for vocabulary and single answers.
4. Units 9–52 in block files; stage plan 52; consistency test.
5. Playthrough stages 9, 11 (reading), 15 (review) on tablet projects via the test hook.
6. Gates; PR (`parity-change` if home shots move).

## Todo list
- [ ] ~54 words
- [ ] 72 own question-form sentences
- [ ] 12 own reading texts + 24 questions
- [ ] Units 9–52 + stage plan 52
- [ ] E2E count + playthrough; PR

## Success Criteria
- **Coverage audit (mandatory, author's rule 2026-11-30):** the PR carries a unit-by-unit table vs Look 1 (English /syllabus-look1.md, local-only): per unit — vocab in book / in game, patterns in book / in game, activities → item kinds, missing items with reason. Target: 100% of unit vocab and patterns present (own sentences), or each gap justified. Counts and single words only; no book sentences. The reviewer re-counts before merge.
- `ENGLISH_BOOKS.look.stages === 52`; every new stage plays with own content only.
- Reading texts: 100% of words in banks; overlap check 0 equal sentences (Phase 5 tool).

## Risk Assessment
- Reading stage before 3B lands plays only words/pattern kinds. Accepted: 3B's map turns on
  `read-and-answer` for those stages; until then the stage still has 6 valid rounds.
- Texts too hard for age 7. Mitigation: ≤ 6 words per line, present tense, known words only.

## Security Considerations
- Public repo: no book reading passages, dialogues or chants, not even paraphrased line by line.

## Next steps
- 3B uses the reading texts; 4 generates sentence/text audio; 5 maps pack items to stages 9–52.
