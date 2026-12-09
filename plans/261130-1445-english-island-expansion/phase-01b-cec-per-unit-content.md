# Phase 1B: CEC per-unit content (stages 9–49)

## Context links
- Parent: [plan.md](plan.md) (D1, D3, D4, D5) · Depends on: Phase 0 (unit fields); unit append
  after [1A](phase-01a-stage-engine-gate-review.md) + [2A](phase-02a-stage-map-ui-grouping.md) merged
- Research: [researcher-02](research/researcher-02-content-and-tracing-report.md) §A1, §A3, §A4
- Docs: `docs/code-standards.md` (content rules, item variety), repo rule: Muses never open `English /`

## Overview
- Date: 2026-11-30
- Description: 41 appended CEC stages in book order (35 units + 6 vocab reviews), each a unit of
  existing skill ids + its own key words; ~45 missing key words with picture + Vietnamese gloss;
  ~26 own short alliterative sentences (one per letter) + ~10 own review sentences.
- Priority: P1
- Implementation status: done (#128, #132)
- Review status: pending
- Owner: lane B muse-min · Effort: 3d (words/sentences 2d ∥ Phase 0; unit append 1d)

## Key Insights
- Word list to add (single words only, from researcher-02 §A1): alligator, bear, bat, butterfly,
  dinosaur, drum, fairy, girl, gorilla, hippo, iguana, igloo, jam, jelly, kangaroo, leaves,
  lollipop, monster, mushroom, ninja, nap, ostrich, pirate, parrot, princess, popcorn, pear,
  quiet, quack, rag, racket, superhero, spider, snail, ten, tennis, tent, vampire, witch, watch,
  axe, yeti, zombie, zip. Verify each against the bank first (some may exist under another form).
- Unit templates (own, generic): recognition unit (4 letters: letter-pick with b/d, p/q, g/q, I/l
  traps + match-pairs letter↔picture); single-letter unit (sound hunt, key-word match, own
  alliterative sentence order-words); VR stage = `kind: 'review'`, topic words (numbers, colours,
  shapes, body, fruit, emotions, veg, routines, nature) with listen-pick-picture / match-pairs /
  fill-pattern; units 34–35 = alphabet order (letter-pick on an alphabet strip).
- Sentences are ours: a template like "{Name} the {animal} likes {food}." filled with bank words of
  one initial letter. Never a book sentence, chant or exercise line.
- Trace / same-initial-sound / listen-sentence skills join stages via 3A/3B stage-skill maps, not here.

## Requirements
- Functional
  - Word banks extended (British spelling), each word: emoji or own SVG picture + vi gloss + audio key.
  - `content/cec-letter-sentences.ts` (26 own sentences, ≤ 6 words, tiles ≤ 4 chunks) and
    `cec-review-sentences.ts` (~10, fill-pattern templates: "How many ___?", "It's ___ o'clock",
    "I'm ___").
  - Units 9–49 in `content/cec-units-block-*.ts` (one file per block ending with its VR, < 200
    lines); `units.ts` keeps stages 1–8 and concatenates the blocks; fields `block`, `kind`,
    `rounds` (unit 8, review 10).
  - `island-stage-plan.ts` `STAGES = 49`, `BLOCK_STARTS` updated (handed over from 1A).
  - Content schema test: every unit word has picture + gloss; every unit has ≥ 2 kinds; no
    sentence duplicates across banks; every skill id exists.
- Non-functional: content split so no file > 200 lines; lazy island chunk only (no main-chunk import).

## Architecture
- `word-bank-*.ts` + `cec-*-sentences.ts` → `cec-units-block-{1..7}.ts` → `units.ts`
  (`ENGLISH_UNITS`) → `ENGLISH_BOOKS.cec.stages = 49` → stage plan consistency test.

## Related code files
- Create: `src/english/content/cec-letter-sentences.ts`, `cec-review-sentences.ts`,
  `cec-units-block-1.ts` … `cec-units-block-7.ts`
- Modify: `src/english/content/word-bank-a-d.ts` … `word-bank-y-z.ts`, `svg-pictures.ts`,
  `topics.ts`, `units.ts`, `content-schema.test.ts`, `src/levels/island/island-stage-plan.ts`
  (+ test), `tests/e2e/english-stage-map.spec.ts` (CEC count)
- Never: anything under `English /`; `audio-map.ts` (Phase 4 generator owns it)

## Implementation Steps
1. Branch `muse-min/cec-words` same day as Phase 0; words + pictures + glosses; schema test.
2. Own sentences (letter + review); review pass by reviewer for "own, not book" before merge.
3. PR 1 (words + sentences, no new stage) — mergeable anytime.
4. After 1A + 2A merge: branch `muse-min/cec-units`; units 9–49 by block; stage plan 49.
5. Playthrough of stages 9, 14, 49 via the test hook on tablet projects; stage-map e2e count.
6. Gates; PR 2 (`parity-change` if home shots move).

## Todo list
- [ ] ~45 words with picture + gloss
- [ ] 26 letter + ~10 review own sentences
- [ ] PR 1 merged
- [ ] Units 9–49 in block files; `units.ts` concat
- [ ] Stage plan 49 + consistency + e2e count
- [ ] PR 2 merged

## Success Criteria
- **Coverage audit (mandatory, author's rule 2026-11-30):** the PR carries a unit-by-unit table vs CEC (English /syllabus.md, local-only): per unit — vocab in book / in game, patterns in book / in game, activities → item kinds, missing items with reason. Target: 100% of unit vocab and patterns present (own sentences), or each gap justified. Counts and single words only; no book sentences. The reviewer re-counts before merge.
- `ENGLISH_BOOKS.cec.stages === 49`; every stage 9–49 plays its rounds with only own content.
- Repeat meter (`tools/practice/repeat-report.test.ts`) shows no new skill below its floor.
- Reviewer's overlap check (Phase 5 `check-overlap.mjs`) finds 0 equal sentences.

## Risk Assessment
- Content drift into book wording. Mitigation: templates only; reviewer reads every sentence.
- Missing audio for new words before Phase 4. Mitigation: speaker falls back to TTS (today's
  behaviour); Phase 4 adds clips.

## Security Considerations
- Public repo: no book text, page numbers or exercise wording.

## Next steps
- 2B (same lane); 3A/3B fill stage-skill maps against these units; 4 generates audio.
