# Phase 3A: letter tracing kind (`trace-letter`)

## Context links
- Parent: [plan.md](plan.md) (D6, Q3, Q4, Q7) · Depends on: Phase 0 (kind contract, module files),
  2A (lane order); stage wiring after 1B units (CEC) and 2B units (Look)
- Research: [researcher-02](research/researcher-02-content-and-tracing-report.md) §B (option 1)
- Docs: `docs/code-standards.md` (drag needs tap + keyboard alternative, tablet projects)

## Overview
- Date: 2026-11-30
- Description: finger tracing of print letters on iPad/phone/desktop with SVG checkpoints:
  generator, pure checker, widget, 52 hand-authored glyphs (a–z first, then A–Z), stage wiring
  (each CEC single-letter unit and each Look "Ôn & Phonics" stage), tablet e2e.
- Priority: P1
- Implementation status: done (#139, #144)
- Review status: pending
- Owner: lane A muse-88 · Effort: 4d (engine + widget 2d, glyphs 1.5d, e2e + device 0.5d)

## Key Insights
- No canvas/stroke code exists; reuse the pointer pattern of `clock-setter.ts:148-157`
  (`setPointerCapture`) and `pair-link-lines.ts` (SVG overlay).
- Glyph authoring is the real cost; quality of start dots and direction must be hand-checked
  (b/d/p/q, g/q traps).
- Checkpoint rule is forgiving by design: never "fail", hint then demo.

## Requirements
- **Validation 2026-11-30: tracing ALSO appears in "Luyện tập hôm nay"** — a compact daily trace item (at most 1 per daily run, counts toward DAILY_ENGLISH_MAX), works on tablet and phone width; touch files `src/ui/english/english-daily-item.ts` + `src/learning/daily-planner.ts` (owned by this phase while it runs). Glyphs: book print, single-storey ɑ ɡ.
- Functional
  - Item `TraceLetterItem {kind:'trace-letter', skillId, letter, case:'lower'|'upper'}`.
  - Glyphs `content/trace-glyphs-lower.ts`, `trace-glyphs-upper.ts`: viewBox 0 0 100 100, per
    letter ordered strokes `{d: string, start: [x,y]}`; own ball-and-stick print, single-storey a/g
    (Q4); never traced from the book or a font file.
  - Checker `engine/trace-letter-check.ts` (pure): sample 8–12 checkpoints per stroke
    (precomputed from the path, no DOM); stroke i starts within R 12 of its start dot, passes
    checkpoints in order within T 10, may skip 1; done when last reached. Returns
    `{strokeDone, hint:'start'|'direction'|null}`.
  - Widget `ui/english/trace-letter-pad.ts` (+ `trace-letter-pad.css`): grey guide, numbered green
    start dot, arrow demo of the next stroke, child ink polyline; `touch-action:none`,
    `user-select:none`, `-webkit-touch-callout:none`; only the first `pointerId` (palm rejection);
    `pointercancel` resets the current stroke only; 3 misses → auto-demo; letter spoken on done.
  - Tap alternative (Q7, WCAG 2.5.7): tap the numbered dots of each stroke in order; keyboard:
    Enter/Space steps through the same dots.
  - Generator: lowercase before uppercase by the skill; `trace-stage-skills.ts`
    maps stage → trace skills for CEC 9–49 single-letter units (letter = unit
    letter) and Look review/phonics stages. **Reviewer decision 1/12 (R238,
    Q2 (i)): both `en-trace-lower` and `en-trace-upper` map to the same
    single-letter stage — no "en-trace-upper unlock at box ≥ 2" gate.** Reason:
    no box-gating mechanism exists in the planner, and the planner's
    weakest-first order already brings the lower-case skill first (both start
    at box 1 with no attempts, and the lower skill precedes the upper one in
    the pool); a hard gate would have needed a new planner mechanism for one
    skill pair. The original "unlock at box ≥ 2" line is struck by this note.
  - Answer check uses Phase 0's `trace-letter` case (done = correct); stars count it as correct
    when finished without auto-demo.
- Non-functional: pad ≥ 280 px on phones, ≥ 420 px on iPad; 60 fps ink on iPad Safari; files
  < 200 lines (glyph files split by case, more if needed).

## Architecture
```
trace-glyphs-*.ts ─→ engine/trace-letter-check.ts (pure) ─→ ui/english/trace-letter-pad.ts
engine/items/trace-letter-item.ts (generator) ← content/trace-stage-skills.ts (stage → skills)
```

## Related code files
- Create: `src/english/content/trace-glyphs-lower.ts`, `trace-glyphs-upper.ts`,
  `src/english/engine/trace-letter-check.ts` (+ test), `trace-glyph-schema.test.ts`,
  `src/ui/english/trace-letter-pad.css`, `tests/e2e/english-trace-letter.spec.ts`
- Modify (files created by Phase 0, owned here): `src/english/engine/items/trace-letter-item.ts`,
  `src/ui/english/trace-letter-pad.ts`, `src/english/content/trace-stage-skills.ts`
- Do not touch: dispatch switches (Phase 0), content units (1B/2B), other kinds (3B)

## Implementation Steps
1. Branch `muse-88/english-trace` after 2A merges.
2. Checker + unit tests: perfect trace, shaky trace within T, wrong start, reversed direction,
   one skipped checkpoint ok, two skipped not ok, multi-stroke letter (k, t, E).
3. Widget with pointer capture, palm rejection, cancel handling, hints, demo, tap/keyboard path.
4. Glyphs a–z, schema test (every letter, strokes ≥ 1, start dot on the path within 2 units);
   then A–Z. Reviewer eyeballs a contact sheet (dev page render of all 52).
5. Generator + stage map (CEC after 1B units merged; Look after 2B units merged — second small PR
   if 2B is later).
6. E2E (tablet-portrait, tablet-landscape, mobile-pixel): synthetic pointer moves along sampled
   points complete `a` and `k`; tap path completes on desktop; page does not scroll during drag.
7. Author tests on a real iPad (finger + Apple Pencil) before merge; tune R/T constants only.
8. Gates; PR with `parity-change` if a new shot is added.

## Todo list
- [ ] Checker + tests
- [ ] Widget + tap/keyboard alternative
- [ ] 26 lowercase glyphs, then 26 capitals + schema test + contact sheet
- [ ] Generator + stage-skill map
- [ ] Tablet e2e; real iPad check; PR

## Success Criteria
- A 7-year-old can finish `a`, `b`, `d` on iPad without help in ≤ 3 tries (author check).
- E2E: trace completes by touch on both tablet projects; no page scroll/zoom during tracing.
- No glyph data derived from a font file or the book (reviewer check).

## Risk Assessment
- Tolerance too strict/loose. Mitigation: constants in one place; device check before merge.
- iPad Scribble or system gestures steal strokes. Mitigation: `touch-action:none`, cancel resets
  only the stroke; real-device test.
- Glyph authoring slips. Mitigation: lowercase first ships alone if needed (`en-trace-upper` map
  stays empty until capitals land).

## Security Considerations
- None (local input only).

## Next steps
- Phase 4: letter names already have clips; Phase 6 documents the tracing rule.
