# Phase 3B: new kinds — listen→sentence, read→answer, same initial sound

## Context links
- Parent: [plan.md](plan.md) (D4) · Depends on: Phase 0 (kind contracts, module files), 2B
  (reading texts, Look units), 1B (CEC sentences, units)
- Research: [researcher-02](research/researcher-02-content-and-tracing-report.md) §A3;
  [researcher-01](research/researcher-01-engine-scaling-report.md) §3
- Docs: `docs/code-standards.md` (item variety ≥ 2 forms, repeat meter row)

## Overview
- Date: 2026-11-30
- Description: three tap-only kinds close to book activities: `listen-choose-sentence` (hear a
  sentence, pick it from 2–3 written ones), `read-and-answer` (own short text + question, 2–3
  choices, read-aloud button), `same-initial-sound` (grid of 6 pictures, tap all 1–3 that start
  with the sound). Generators, widgets, stage-skill map, e2e.
- Priority: P1
- Implementation status: done (#143)
- Review status: pending
- Owner: lane B muse-min · Effort: 2.5d

## Key Insights
- Listen/read kinds are string-choice variants of `fill-choice.ts`; same-initial-sound is a
  multi-select variant of `picture-choice-grid.ts`; the step kit `multi-select` pattern applies.
- `item-generators` already has `phonicsInitialPool` (now in Phase 0's split modules) for sound
  pools; distractor pictures must start with clearly different sounds (no c/k, s/c traps for age 7).
- Speech: sentence audio via clips (Phase 4) with TTS fallback (rate ~0.8, en-GB/en-US per book).

## Requirements
- Functional
  - `listen-choose-sentence`: sentence from own banks (CEC letter/review sentences, Look pattern
    banks) of the stage's unit; distractors differ by one word (2 forms: noun swap, verb/colour
    swap); replay button; answer check = chosen index (Phase 0).
  - `read-and-answer`: one text of the stage's Look unit, one of its 2 questions per round (2
    forms: who/what question, yes/no question); text shown with a speaker button per line.
  - `same-initial-sound`: target sound (letter) of the stage; 6 pictures, 1–3 correct (2 forms:
    show letter, or hear sound only); done button enabled after ≥ 1 pick; answer = exact set.
  - Widgets `sentence-choice.ts`, `read-answer-card.ts`, `initial-sound-grid.ts` (+ one css file
    each), targets ≥ 44 px, works on 360 px width, keyboard selectable.
  - `new-kind-stage-skills.ts`: CEC letter units → `en-initial-sound-match`,
    `en-listen-sentence`; Look W/P stages → `en-look-listen-sentence`, R stages →
    `en-look-read-answer`, review stages → `en-look-initial-sound-match`.
  - Repeat-meter rows for the 3 generators (Table A).
- Non-functional: files < 200 lines; no new dependency.

## Architecture
```
own banks (1B, 2B) ─→ engine/items/{listen-sentence,read-answer,initial-sound}-item.ts
content/new-kind-stage-skills.ts → planner pool (Phase 0 composition)
ui/english/{sentence-choice,read-answer-card,initial-sound-grid}.ts ← widget mount (Phase 0)
```

## Related code files
- Modify (files created by Phase 0, owned here): `src/english/engine/items/listen-sentence-item.ts`,
  `read-answer-item.ts`, `initial-sound-item.ts`, `src/ui/english/sentence-choice.ts`,
  `read-answer-card.ts`, `initial-sound-grid.ts`, `src/english/content/new-kind-stage-skills.ts`,
  `tools/practice/repeat-report.test.ts` (3 rows)
- Create: the 3 widget css files, generator tests, `tests/e2e/english-new-kinds.spec.ts`
- Do not touch: dispatch/answer-check (Phase 0), content banks (1B/2B), tracing (3A)

## Implementation Steps
1. Branch `muse-min/english-new-kinds` after 2B merges.
2. Generators + tests (seeded: forms rotate, distractors valid, sets of 1–3 correct, only words of
   the stage or earlier).
3. Widgets + css; tap and keyboard; screen-reader labels via `aria-announcer`.
4. Stage-skill map; planner guard test from Phase 0 now passes with non-empty maps.
5. E2E on 4 projects via the test hook: one item of each kind answered right and wrong.
6. Gates; PR (`parity-change` for new widget shots).

## Todo list
- [ ] 3 generators (2 forms each) + tests + repeat rows
- [ ] 3 widgets + css
- [ ] Stage-skill map
- [ ] E2E 4 projects; PR

## Success Criteria
- Each kind appears in its mapped stages; wrong answers give the Phase 0 feedback; Leitner stats
  recorded under the new skill ids; stickers for the new ids show on the sticker pages.
- Repeat meter green for the 3 new generators.

## Risk Assessment
- Sentence choices too long for reading at 7. Mitigation: ≤ 6 words, 2 choices at box ≤ 1.
- Initial-sound ambiguity (e.g. "c" in circle). Mitigation: pools exclude soft-c/soft-g and
  silent-letter words; schema test.

## Security Considerations
- None (own content only).

## Next steps
- Phase 4 clips for sentences and texts; Phase 5 accepts these kinds in packs.
