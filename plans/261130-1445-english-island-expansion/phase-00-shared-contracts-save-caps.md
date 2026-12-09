# Phase 0: shared contracts + save caps

## Context links
- Parent: [plan.md](plan.md) (D1–D4, D9)
- Research: [researcher-01](research/researcher-01-engine-scaling-report.md) §2, §3
- Docs: `docs/code-standards.md` (stage model, save codes "add a new M3D<n>"), `docs/recovery-notes.md`

## Overview
- Date: 2026-11-30
- Description: everything the other phases build on, in one lane, first: lift the 8-stage caps
  (runtime delta validation + new M3D7 save code), star gate with grandfather in the stage helper,
  per-stage rounds and derived stage counts in the book descriptor, the 4 new item kinds and 8 new
  skill ids as contracts, and dispatch wiring to per-kind modules owned by 3A/3B.
- Priority: P1 (safety-critical: save codes, data validation, progress gating → full test run)
- Implementation status: done (#125) · Review status: done
- Owner: lane A muse-88 · Effort: 2d

## Key Insights
- Caps today: `store/delta-validation.ts:47` (`> 8`, silently drops a stage-9 commit),
  `save-code-v4-payload.ts:32`, `save-code-v5-payload.ts:27` (v6 reuses v5 via `compactV5ToImport`).
- v4/v5/v6 formats stay byte-identical (shipped). M3D7 = M3D6 fields with cap 64. Old builds hit
  `SaveCodeError('version')` → "Mã lưu này đến từ phiên bản mới hơn" — clear, never partial.
- `stageStars` storage is sparse and count-free; IDB needs no schema bump.
- `level-stages.ts` (39 lines) is generic for all levels: new fields are optional so math levels
  keep today's behaviour.
- `item-generators.ts` is 294 lines (> 200): split by kind here, before adding cases.

## Requirements
- Functional
  - Delta validation: `stageStars.length ≤ MAX_STAGES` (64, shared constant `store/stage-limits.ts`).
  - `save-code-v7-payload.ts`: encode/decode via the v6 path with cap 64; codec accepts `'7'`;
    export writes M3D7 (D9). v4–v6 decoders keep cap 8.
  - `LevelDefinition`: optional `unlockStars` (default 1) and `legacyStages` (default `stages`).
    `stageStatus`: stage 1 open; stage n open iff stars(n) > 0 (grandfather) or
    stars(n−1) ≥ need(n−1), need(s) = s ≤ legacyStages ? 1 : unlockStars.
    `nextStage` = first stage not passed; `stagesCompleted` counts passed stages.
  - `EnglishUnit` gains `rounds?`, `kind?: 'unit'|'review'|'reading'|'phonics'`, `block`.
    `EnglishBook.roundsFor(stage)`; `stages`/`stageNames` derived from the unit tables
    (no hard-listed name arrays); `unitForStage` bound = table length.
  - Item kinds appended to `EnglishItemKind`/`EnglishItem`: `trace-letter`,
    `listen-choose-sentence`, `read-and-answer`, `same-initial-sound` (fields per 3A/3B Architecture).
  - 8 skill ids appended (D4) in `english-skill-entries.ts` / `look-skill-ids.ts` with sticker
    names; `kindsForSkill` maps them; check no existing prefix rule captures them.
  - Pure logic done here for all 4 kinds: `answer-check.ts` (`checkAnswer`, `expectedOf`),
    `english-wrong-feedback.ts`, pack validator cases; `ENGLISH_PACK_STAGES` → `stage ≤ book.stages`.
  - Dispatch wiring: generator switch, widget mount, round traits (`english-kind-traits.ts`:
    speak prompt?, help once?), test hook — each new case calls a per-kind module file created
    here with its final signature; bodies are owned and written by 3A/3B. Unreachable until then:
    stage-skill maps `content/trace-stage-skills.ts` (3A) and
    `content/new-kind-stage-skills.ts` (3B) start empty; a test asserts the planner never yields
    a kind whose map is empty.
  - Daily practice excludes `trace-letter` (Q3).
- Non-functional: every touched file < 200 lines; main chunk +≤ 1 kB; no behaviour change for
  stages 1–8 (all island/look e2e green unchanged).

## Architecture
```
store/stage-limits.ts (MAX_STAGES 64) ─┬ delta-validation.ts
                                       └ save-code-v7-payload.ts → save-code-codec.ts ('7')
levels/shared/level-types.ts (+unlockStars, legacyStages) → level-stages.ts (gate, grandfather)
english-types.ts (unit fields, 4 kinds) → english-books.ts (roundsFor, derived stages)
engine/item-generators.ts (dispatch) → engine/items/*-item.ts (one per kind; new ones: 3A/3B)
ui/english/english-widget-mount.ts → trace-letter-pad.ts (3A) | sentence-choice.ts,
  read-answer-card.ts, initial-sound-grid.ts (3B)
```

## Related code files
- Create: `src/store/stage-limits.ts`, `save-code-v7-payload.ts` (+ test),
  `save-code-shipped-m3d6-fixture.ts`, `src/english/engine/items/` (split of item-generators +
  4 new kind modules), `src/ui/english/english-kind-traits.ts`, the 4 widget module files,
  `src/english/content/trace-stage-skills.ts`, `new-kind-stage-skills.ts`
- Modify: `src/store/delta-validation.ts` (+ test), `save-code-codec.ts` (+ test),
  `src/ui/save-code-dialog.ts` (export M3D7), `src/levels/shared/level-types.ts`,
  `level-stages.ts` (+ test), `src/english/english-types.ts`, `english-books.ts` (+ test),
  `english-skill-entries.ts`, `look-skill-ids.ts`, `english-pack-contract.ts` (+ test),
  `engine/item-generators.ts`, `item-planner.ts` (kind map only), `answer-check.ts`,
  `english-wrong-feedback.ts` (+ tests), `content/units.ts`, `content/look/look-units.ts`
  (bound + new unit fields only), `ui/english/english-widget-mount.ts`, `english-run-round.ts`
  (traits only), `english-test-hook.ts`, `english-daily-item.ts`, `src/learning/sticker-book.ts`,
  `tools/practice/repeat-report.test.ts` (imports only, if the split moves symbols)
- Do not touch: `english-run.ts`, stage plans/strings (1A), word banks (1B), cards/map (2A)

## Implementation Steps
1. Branch `muse-88/english-contracts`; claim on #11.
2. Store: stage-limits + delta-validation; tests: 49- and 52-entry arrays accepted, 65 rejected,
   value > 3 rejected.
3. M3D7 payload + codec + export; shipped M3D6 fixture; tests below.
4. Stage gate + grandfather in `level-stages.ts`; table test over legacy/new/grandfather cases.
5. Types, unit fields, descriptor `roundsFor` + derived stages; descriptor test = today's values.
6. Skill ids, sticker names, `kindsForSkill`; split `item-generators.ts`; per-kind modules.
7. answer-check / feedback / pack validator for the 4 kinds + tests.
8. Widget mount, traits, test hook, daily exclusion; unreachable-kind guard test.
9. Full gates (safety-critical: whole vitest + all 4 Playwright projects); PR.

## Todo list
- [ ] MAX_STAGES 64 + delta-validation tests
- [ ] M3D7 encode/decode/export + fixture tests
- [ ] Gate + grandfather + tests
- [ ] Book descriptor roundsFor / derived stages
- [ ] 4 kinds + 8 skill ids contracts, pure checks + tests
- [ ] item-generators split < 200 lines; dispatch to per-kind modules
- [ ] Full gates green; PR

## Success Criteria
- Shipped M3D2–M3D6 fixtures import unchanged; an M3D7 code with 49 CEC + 52 Look stage stars
  round-trips; an M3D7 code with 65 entries is rejected whole.
- A commit with stage-9 stars passes delta validation and survives reload (store test).
- Gate table: 1-star stage 8 opens 9; 1-star stage 9 keeps 10 locked; stage 12 with stars stays
  open even if 11 has 1 star; math levels unchanged.
- No island/look e2e or parity change.

## Risk Assessment
- Wrong gate locks a child out. Mitigation: grandfather rule + table tests + legacy rule for 1–8.
- Old devices get M3D7 codes → clear `errorVersion` message. Skeleton reached early → guard test.

## Security Considerations
- Save-code decode stays strict-or-nothing (no partial import); cap blocks oversized payloads.

## Next steps
- Unblocks 1A, 3A, 3B, 5 (dummy preview); 1B/2B unit appends need 1A + 2A.
