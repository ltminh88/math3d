# Phase 6: time — unit conversions, "kém" times, time after/before N minutes

## Context links
- Parent: [plan.md](plan.md) · Audit §1 B66, B67, B69, B79; §3 item 6; §4 gap 6
- Depends: [Phase 1](phase-01-large-add-sub-column-method.md) (`pickForm`)
- Reuse: `src/time/clock-generators.ts` (287 lines), `clock-setter.ts`, `calendar-generators.ts`,
  `time-distractors.ts`, `time-skill-entries.ts`, clock scene
- Rule: code-standards "time allows giờ↔phút only" → decision **M8**

## Overview
- Date: 2026-11-30
- Description: read/say times with "kém" (8 giờ kém 15), end time after N minutes, start time
  before N minutes, duration between two times; one new skill `time-unit-convert` (giờ↔phút,
  ngày↔giờ, tuần↔ngày, năm↔tháng); B67/B69/B79 get these through links and `mixOf`.
- Priority: P1 (author priority 3)
- Implementation status: done (branch `reviewer/math3-p06-time`, PR not opened)
- Review status: not reviewed
- Owner: muse-min · Effort: 1.5d · Stackable on: 5

## Key Insights
- "kém" is a reading of an existing clock → form inside `clock-read-5min` / `clock-read-minute`
  (choose the "kém" phrasing, or set the clock from a "kém" phrase via `time-set-clock`).
- After/before N minutes extends `clock-elapsed-minutes` (today: duration only) — same topic.
- Unit conversion has no skill → new id `time-unit-convert` (append-only), lessons B66 + B69.
- B79 `mixOf` lacks 66 though the book reviews clock/calendar there → add 66.

## Requirements
- Functional
  - Split `clock-generators.ts` → `clock-read-generators.ts` + `clock-elapsed-generators.ts`; seeds equal.
  - `kem-reading` (T2+): clock shows m ≥ 35 (5-min steps, minute steps at T3); choose the right
    "h giờ kém k" phrase; distractor = wrong hour (h−1), the classic bug.
  - `kem-set` (T2+ in `time-set-clock`): phrase "h giờ kém k" → set the clock.
  - `end-after` / `start-before` (T1+ in `clock-elapsed-minutes`): start + N min → end (and back),
    N ≤ 60 at T1, crosses the hour at T2, ≤ 2 h at T3.
  - `time-unit-convert` (new id, `entry(..., 'time', [t2(66), t2(69)])`): `2 giờ = ? phút`,
    `1 tuần 3 ngày = ? ngày`, `? tháng = 1 năm`, `1 ngày = ? giờ`; whole numbers.
  - Wrong-answer explainer for "kém" (hour bug) in `wrong-answer-clock.ts`.
  - `kntt-lessons-tap2.ts`: B79 `mixOf` add 66. `code-standards.md`: M8 line.
- Non-functional: pure, seeded, < 200 lines.

## Architecture
- Clock generators → `pickForm` → legacy or new form; `time-unit-convert` → new generator in
  `time-unit-convert-generators.ts` registered in `time-item-for-skill.ts` (text only, no scene).

## Related code files
- Create: `src/time/clock-read-generators.ts`, `clock-elapsed-generators.ts`,
  `time-unit-convert-generators.ts`, `time-format-strings.ts` (+tests)
- Modify: `src/time/clock-generators.ts` (split/remove), `time-item-for-skill.ts`,
  `time-skill-entries.ts` (append), `time-distractors.ts`, `src/practice/wrong-answer-clock.ts` (+test),
  `src/learning/kntt-lessons-tap2.ts` (B79 line), `docs/code-standards.md` (M8 line),
  `tools/practice/repeat-report.test.ts`, `tests/e2e/clock-set-clock.spec.ts`
- Delete: `src/time/clock-generators.ts` once split (or keep as < 30-line barrel if imported widely)

## Implementation Steps
1. Branch from phase 5: `muse-min/math3-p06-time`.
2. Split clock file; seed-equal tests for all clock skills.
3. kem-reading + kem-set; explainer for the hour bug; tests (phrase ↔ h:m round-trip).
4. end-after / start-before forms; oracle tests across hour/midday boundaries.
5. `time-unit-convert` id + generator + tests; B79 mixOf; M8 docs line.
6. Fingerprint-distinct test; meter rows; e2e: one "kém" set-clock item by `tap()` desktop + tablet-portrait.
7. Coverage table → `reports/coverage-p06.md`; gates; PR (`parity-change` only if clock shots move).

## Todo list
- [x] Split clock generators
- [x] "kém" reading + setting + explainer
- [x] after/before N minutes
- [x] `time-unit-convert` + B79 mixOf + M8
- [x] Fingerprint, meter, e2e, coverage table, PR

## Success Criteria
- "h giờ kém k" ⟺ (h−1):(60−k) for every generated item; no 24 h overflow surprises.
- Coverage table: B66, B67, B69, B79 gain giờ kém, đổi đơn vị thời gian, trước/sau N phút.
- Unit tests green; `clock-set-clock.spec.ts` green on desktop-chromium + tablet-portrait.

## Risk Assessment
- "kém" wording differs by region → use the standard "giờ kém" only, at m ≥ 35 (book usage).
- B79 mix grows → lesson run picks per-skill, size unchanged (check lesson-planner test).

## Security Considerations
- None.

## Next steps
- Phase 7 (numbers) stacks here.
