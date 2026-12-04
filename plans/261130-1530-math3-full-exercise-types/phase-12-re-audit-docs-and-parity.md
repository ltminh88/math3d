# Phase 12: re-audit coverage, docs, parity

## Context links
- Parent: [plan.md](plan.md) · Baseline: [research/audit-math-sgk-coverage.md](research/audit-math-sgk-coverage.md)
- Depends: phases 1–11 **merged**; per-phase tables `reports/coverage-p01.md` … `coverage-p11.md`
- Docs: `docs/code-standards.md`, `docs/project-changelog.md`, `AGENTS.md`

## Overview
- Date: 2026-11-30
- Description: re-run the audit lesson by lesson (same definitions Đ / P / K / n/a, generic types
  only), add a form-count check to the lesson-coverage test, update docs and the changelog; the
  reviewer recaptures parity after each `parity-change` merge (1, 3, 10, 11; 6 and 7 if their shots move).
- Priority: P1
- Implementation status: done (2026-12-05, branch `reviewer/math3-p12-reaudit`; after-audit in `reports/audit-math-sgk-coverage-after.md`)
- Review status: not reviewed
- Owner: muse-min (audit + docs), reviewer (parity) · Effort: 0.5d · Stackable on: no

## Key Insights
- Target (M6): ≥ 95% of ≈ 510 exercise-type uses covered; every remaining gap named with a reason
  (drawing/hand measuring per M3, group games, OCR-uncertain pages).
- A test that counts distinct forms per skill (from the form tables) stops future regressions to
  "one form" without a reason.

## Requirements
- Functional
  - `research/audit-math-sgk-coverage-after.md`: same table shape as the baseline, before → after
    per lesson, totals, remaining gaps with justification. No SGK text, numbers or pictures.
  - `src/learning/lesson-coverage.test.ts`: add a check that every skill touched by this plan has
    ≥ 2 forms, except an explicit allow-list with reasons.
  - `docs/code-standards.md`: form picker (`pickForm`, form 0 = legacy), M5 rule (form before new
    id), the M7/M8 lines checked, column method to 100 000, `point-path` scene kind.
  - `docs/project-changelog.md`: one entry per merged phase; plan status → done.
  - Parity (reviewer): recapture on the Mac after each UI merge, in merge order.
- Non-functional: docs match the code; golden traces byte-identical (no `REGIONS`/`ROADS` change).

## Architecture
- n/a (process phase).

## Related code files
- Create: `plans/261130-1530-math3-full-exercise-types/research/audit-math-sgk-coverage-after.md`
- Modify: `src/learning/lesson-coverage.test.ts`, `docs/code-standards.md`, `docs/project-changelog.md`,
  this plan's `plan.md` (status), parity baselines (reviewer only)
- Delete: none

## Implementation Steps
1. Branch `muse-min/math3-p12-re-audit` from main after phase 11 merged.
2. Walk the 81 lessons with the per-phase coverage tables + `skillsOfLesson` + form tables.
3. Write the after-audit; compute the % covered; list each remaining gap with its reason.
4. If < 95%: list the smallest set of forms that would close it as a follow-up plan, do not pad here.
5. Form-count test + allow-list.
6. Docs + changelog; gates; PR. Reviewer confirms parity is green on main.

## Todo list
- [x] After-audit written, % computed
- [x] Remaining gaps justified
- [x] Form-count test
- [x] Docs + changelog
- [ ] Parity green (reviewer)
- [x] Plan status → done

## Success Criteria
- ≥ 95% of exercise-type uses covered, or a follow-up plan names exactly what is missing.
- 0 lessons "K"; partial lessons only with justified gaps.
- Docs and changelog match the merged code; parity green on main.

## Risk Assessment
- OCR-based type counts are estimates (≈) → state the counting method; compare like with like
  (same lessons, same definitions as the baseline).
- Two UI PRs merged close together → reviewer recaptures in merge order, one at a time.

## Security Considerations
- Public repo: the after-audit holds lesson numbers, titles and generic types only.

## Next steps
- Deploy only on the author's "deploy đi".
