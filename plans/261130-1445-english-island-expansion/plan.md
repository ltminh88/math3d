---
title: "Mở rộng đảo Tiếng Anh: một chặng mỗi bài"
description: "One stage per book unit (CEC 9–49, Look 9–52 appended), 2-star gate with spaced review, four new item kinds (finger tracing, listen→sentence, read→answer, same initial sound), own vocab/patterns per unit, passphrase-gated book pack"
status: completed
priority: P1
effort: 20.5d
branch: main
tags: [english, stages, save-code, content, tracing, pack]
created: 2026-11-30
---

# Mở rộng đảo Tiếng Anh: một chặng mỗi bài

The child finished both islands too fast: 8 stages per book, 8 rounds, 1-star gate. This plan
appends one stage per book unit (CEC 41 → stages 9–49; Look 44 → stages 9–52), gates new stages at
2 stars, injects spaced review into every stage, adds 4 item kinds close to the book activities
and ships the passphrase-gated book pack. Old stages 1–8, stars and save codes keep working.
Every PR passes the AGENTS.md gates (lint, typecheck, vitest, build, golden `--check`,
Playwright on 4 projects, `tap()` only, targets ≥ 44 px).

## Phases
| # | Phase | Lane / owner | Depends | Effort | Status |
|---|---|---|---|---|---|
| 0 | [Shared contracts + save caps](phase-00-shared-contracts-save-caps.md) | A muse-88 | — | 2d | done (#125) |
| 1A | [Stage engine: gate, rounds, review](phase-01a-stage-engine-gate-review.md) | A muse-88 | 0 | 1.5d | done (#126) |
| 2A | [Stage map UI grouping](phase-02a-stage-map-ui-grouping.md) | A muse-88 | 1A | 1.5d | done (#130) |
| 1B | [CEC per-unit content](phase-01b-cec-per-unit-content.md) | B muse-min | words ∥ 0; units after 1A + 2A | 3d | done (#128, #132) |
| 2B | [Look per-unit content](phase-02b-look-per-unit-content.md) | B muse-min | 1B (lane); units after 1A + 2A | 3d | done (#134); extra topics #136 |
| 3A | [Letter tracing kind](phase-03a-letter-tracing-kind.md) | A muse-88 | 0, 2A (lane); stage wiring after 1B | 4d | done (#139) |
| 3B | [Sentence, reading, initial-sound kinds](phase-03b-sentence-reading-initial-sound-kinds.md) | B muse-min | 0, 2B (texts) | 2.5d | done (#143) |
| 4 | [Audio clips for new content](phase-04-audio-clips-new-content.md) | A muse-88 | 1B, 2B, 3B | 1d | done (#147, #172) |
| 5 | [Book pack server](phase-05-book-pack-server.md) | reviewer | 0 (dummy preview); real pack after 1B, 2B | 1.5d | done (#151, #195, #206, #209; real packs: plan 261207-2100) |
| 6 | [Parity + docs](phase-06-parity-and-docs.md) | reviewer | all | 0.5d | done (parity recaptured after #126–#144; docs in the docs-sync PR) |

Lane A (muse-88): **0 → 1A → 2A → 3A → 4** (10d). Lane B (muse-min): **1B** word banks and own
sentences start the same day as 0 (no shared file); unit append waits for 1A + 2A merged →
**2B → 3B** (8.5d). Reviewer: **5** (dummy preview right after 0) → **6**.
Parallel: 0 ∥ 1B-words; 1A/2A ∥ 1B-sentences; 3A ∥ 2B/3B; 5 ∥ everything.

## Decisions (proposed, to validate)
- **D1 Append, not remap.** Old stages 1–8 stay as they are; per-unit stages appended (CEC 9–49,
  Look 9–52). No data migration. Grandfather: a stage with any star stays open forever.
- **D2 Star gate.** Leaving a new stage (≥ 9) needs ≥ 2 stars; leaving stages 1–8 keeps ≥ 1
  (so a 1-star stage 8 still opens stage 9). `nextStage` = first stage not passed.
- **D3 Rounds per stage** from the unit (`rounds?`, default 8; review 10, reading 6). Remove
  `ENGLISH_ROUNDS` and the island/look `*_ROUNDS` literals.
- **D4 Skill ids.** Reuse existing ids per unit; append 8 new ids only for the new kinds
  (`en-trace-lower`, `en-trace-upper`, `en-initial-sound-match`, `en-listen-sentence`,
  `en-look-trace`, `en-look-initial-sound-match`, `en-look-listen-sentence`, `en-look-read-answer`),
  never reordered.
- **D5 Spaced review.** 2 of 8 rounds in every new stage come from the weakest earlier skills
  (Leitner); a review stage closes each block (~every 6th–7th stage: CEC VR1–VR6, Look 2-unit block).
- **D6 Tracing.** Lowercase a–z first, then A–Z; print ball-and-stick; letters only (word copy
  later); SVG checkpoints; glyphs hand-authored, never traced from the book or a font file.
- **D7 Stage UI.** Stages grouped by block (CEC: book block ending in a VR; Look: 2 units), current
  block open, scroll on iPad; "Chặng n/N" from the definition, no "/8" literal anywhere.
- **D8 Pack.** Server is its own reviewer phase, shipped after a dummy-pack preview + curl checks;
  the game works fully without the pack.
- **D9 Save code.** New `M3D7` (= M3D6 fields, stage-star cap 64); export always writes M3D7;
  M3D1–M3D6 decode unchanged. Older builds show "Mã lưu này đến từ phiên bản mới hơn" (their
  `errorVersion`), never a silent partial import; they must update the PWA first.

## Key risks
- **Silent star loss:** `delta-validation.ts:47` rejects `stageStars.length > 8` → every stage-9
  result would be dropped. Phase 0 lifts it first, with full store + save-code tests.
- **Main chunk:** level `index.ts` must not import content; stage counts + block starts live in
  the tiny `*-stage-plan.ts`, guarded by a test against the content tables.
- **Kind wiring collisions:** Phase 0 wires every exhaustive switch to per-kind modules owned by
  3A/3B; new kinds stay unreachable until their stage-skill map is filled.
- **Copyright:** Muses never open `English /`; own content only; `check-overlap.mjs` per book.
- **Tracing on iPad:** real-device check by the author before 3A merges (Safari, finger + palm).

## Research
- [Engine scaling](research/researcher-01-engine-scaling-report.md) ·
  [Content + tracing](research/researcher-02-content-and-tracing-report.md)
- Folded in: [island phase 4](../261126-0700-english-island/phase-04-book-pack-function-deploy.md),
  [Look phase 6](../261126-2130-english-two-modes-look-island/phase-06-per-book-pack-function.md),
  [Look phase 5 audio](../261126-2130-english-two-modes-look-island/phase-05-look-audio-clips.md)

## Unresolved questions (validation, recommended answer in bold)
1. D2 threshold for leaving stage 8 → **1 star** (child is not sent back); alt: 2 stars.
2. D9 export → **always M3D7**; alt: write M3D6 while every level has ≤ 8 stage stars.
3. Trace in daily practice? → **No** (needs a big surface; daily keeps tap kinds).
4. Print `a`/`g` form → **single-storey (ɑ, ɡ) like the book's print**; alt: Vietnamese school form.
5. Look Starter in the append → **2 stages (words, pattern)**; alt: skip, old stage 1 covers it.
6. Reading texts: Look only (CEC has no reading) → **yes**.
7. Tracing alternative for WCAG 2.5.7 → **tap the numbered dots in order** (counts as done).
8. Pack image parts per stage for 44–52 stages → **one part per stage, < 4.5 MB each**.

## Validation Log
### Session 2026-11-30 (author interview)
- Q: Star gate for new stages (9+)? Options 2 / 1 / 3 → **A: 2 stars** (D2 confirmed). Stages 1–8 keep 1 star; leaving stage 8 needs 1 star (Q1 default).
- Q: Tracing glyph style for a/g? Options book print / Vietnamese school → **A: book print, single-storey ɑ ɡ** (Q4 confirmed).
- Q: Tracing in "Luyện tập hôm nay"? Options no / yes → **A: YES** (overrides Q3). 3A must ship a compact daily tracing item (≤ 1 trace per daily run, counts toward DAILY_ENGLISH_MAX); daily item must work on phone width too.
- Q: Rounds per new stage? Options 8+2 review / 10+2 review / 6+1 review → **A: 10 rounds, 2 of them review** (D3/D5 updated: book descriptor rounds = 10 for stages 9+; old stages 1–8 stay 8).
- Not asked, reviewer defaults kept: D1 append, D9 always export M3D7, Q5 Look Starter 2 stages, Q6 reading Look only, Q7 tap-dots alternative, Q8 one pack image part per stage.
- Added by reviewer (author rule 2026-11-30): phases 1B/2B must ship a unit-by-unit coverage table vs the book before merge.
