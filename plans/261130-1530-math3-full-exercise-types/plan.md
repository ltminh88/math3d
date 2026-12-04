---
title: "Toán 3 KNTT: đủ dạng bài tập"
description: "Close the exercise-type gaps found by the SGK coverage audit: large-number add/sub formats, mass/volume/time conversions, number sequences, table and expression forms, polyline/collinear/solids; re-audit to >= 95%"
status: pending
priority: P1
effort: 15.5d
branch: main
tags: [math, arithmetic, measurement, time, numbers, geometry, content, coverage]
created: 2026-11-30
---

# Toán 3 KNTT: đủ dạng bài tập

The audit ([research/audit-math-sgk-coverage.md](research/audit-math-sgk-coverage.md)) found
44/81 lessons partial and 102/154 skills with one form. Content is there; **forms** are missing,
worst at 10 000–100 000 add/sub, unit conversions and time. This plan adds forms (inside existing
skills first, M5) in the author's priority order: add/sub → measurement → time → numbers/tables/
expressions → geometry. Own exercises only: never SGK text, numbers or pictures (public repo).
Every PR passes the AGENTS.md gates; UI PRs carry `parity-change`; `tap()` only, targets ≥ 44 px;
skill ids append-only; files < 200 lines (split before adding).

## Phases (one lane: muse-min, sequential, one small PR each)
| # | Phase | Owner | Depends | Stackable on | Effort | Status |
|---|---|---|---|---|---|---|
| 1 | [Column method to 100 000 + form picker](phase-01-large-add-sub-column-method.md) | muse-min | — | — | 1.5d | done (+ column from T1 #135) |
| 2 | [Large add/sub: mental round, compare, 3 numbers](phase-02-large-add-sub-mental-and-compare.md) | muse-min | 1 | 1 | 1.25d | done (#137) |
| 3 | [Large add/sub: unknowns, missing digit, filter](phase-03-large-add-sub-unknowns-and-missing-digit.md) | muse-min | 2 | 2 | 1.25d | done (#138) |
| 4 | [Mass + volume: kg↔g, l↔ml, unit expressions, estimate](phase-04-mass-volume-conversion-and-estimation.md) | muse-min | 1 | 3 | 1.5d | done (#140) |
| 5 | [Length relink + length/perimeter forms](phase-05-length-relink-and-perimeter-forms.md) | muse-min | 4 | 4 | 1.25d | done (#149) |
| 6 | [Time: conversions, "kém", after/before N min](phase-06-time-conversions-and-elapsed.md) | muse-min | 1 | 5 | 1.5d | in review (#161) |
| 7 | [Numbers 4–5 digits: neighbours, sequences, cards](phase-07-large-number-sequences-and-neighbours.md) | muse-min | 1 | 6 | 1.25d | done (#148) |
| 8 | [Tables: ×/÷ 0 and 1, compare products, grid](phase-08-table-facts-zero-one-and-compare.md) | muse-min | 3 merged | 7 | 1.25d | done (branch `reviewer/math3-p08-tables`) |
| 9 | [Gấp/giảm, choose sign, compare expr, convenient, missing digit ×÷](phase-09-times-reduce-signs-and-expressions.md) | muse-min | 8 | 8 | 1.5d | done (branch `reviewer/math3-p09-expressions`) |
| 10 | [Geometry: polyline scene + collinear points](phase-10-polyline-and-collinear-points.md) | muse-min | 1 | 9 | 1.5d | done (#150) |
| 11 | [Geometry: cylinder/sphere, vertex/edge names, cm²](phase-11-solids-shape-parts-and-square-cm.md) | muse-min | 10 | 10 | 1.25d | done (branch `reviewer/math3-p11-solids`) |
| 12 | [Re-audit + docs (+ reviewer parity)](phase-12-re-audit-docs-and-parity.md) | muse-min (docs), reviewer (parity) | 1–11 merged | no | 0.5d | pending |

**Stacking (protocol rule 11):** "stackable on N" = branch N+1 from N's branch while N is in CI.
Stacked pairs share no heavily edited file, only append-only lines (skill entries, form tables,
one lesson line). If N changes in review, rebase N+1 before opening its PR. Phase 8 needs 1–3
**merged** (it edits `arithmetic-item-for-skill.ts` again); 12 needs everything merged.

## File ownership
Single worker, so ownership is about stacking: each phase file lists the exact files it owns.
Shared, append-only: `*-skill-entries.ts`, `skill-catalog.ts`, `kntt-lessons-tap{1,2}.ts` (one
line per lesson), `tools/practice/repeat-report.test.ts` (Table A rows), `docs/code-standards.md`
content-rule line (edited only by 4 and 6; the rest of the docs by 12).
Frozen after phase 1: `src/practice/item-form-picker.ts`.

## Decisions (reviewer defaults; author may override in the Validation Log)
- **M1** Column method also for the 10 000 and 100 000 ranges: yes (phase 1).
- **M2** Polyline: simple SVG scene with labelled segment lengths (reuse geometry scene patterns) plus a text-only variant (phase 10).
- **M3** Free drawing / hand measuring dropped; replaced where possible by read-the-ruler / choose-the-drawing items. Remaining drawing types are listed as justified gaps.
- **M4** `meas-len-*` (8 skills) relinked from B7 to the lessons that teach length conversion: keep B30, B7 dropped; B35 and B79 reach them through `mixOf` (B79 mixes 30). Stats keyed by skill id → no data loss; daily pool unchanged (attempted skills).
- **M5** New FORM inside an existing skill's generator when the skill matches; new ids only when the topic has none (append-only). Forms must fingerprint as distinct (prompt key per form; one test per phase).
- **M6** Each phase PR body carries a coverage table (lessons touched, SGK exercise types in generic words vs game forms before/after); saved to `reports/coverage-pNN.md`; reviewer re-checks. Phase 12 re-runs the audit, target ≥ 95% of exercise types, each remaining gap justified.
- **M7** Content rule lift (needed by 4): kg↔g and l↔ml allowed for `meas-gram*` / `meas-ml*` forms, whole numbers ≤ 1 000 (1 kg = 1 000 g, 1 l = 1 000 ml), no decimals.
- **M8** Content rule lift (needed by 6): time conversions giờ↔phút, ngày↔giờ, tuần↔ngày, năm↔tháng; whole numbers only, at most 2 units per item.

## Key risks
- **Seed drift:** adding a form draw changes rng order → seed-pinned tests and the day's daily set change once. Mitigation: form 0 keeps the legacy path; update pinned seeds in the same PR, say so in the PR body.
- **Over-200 files to touch:** `add-sub-column-generator.ts` 213, `mass-volume-temperature-generators.ts` 378, `clock-generators.ts` 287, `compare-order-generators.ts` 329, `area-generators.ts` 250, `place-value-generators.ts` 201. Split first, seed-equal, in the phase that touches it.
- **Content rules:** M7/M8 must land in `code-standards.md` in the same PR as the code.
- **Column scene width:** 5 columns + carries on phone portrait. Mitigation: phase 1 e2e on mobile-pixel + tablet-portrait.
- **Long column items:** 5 digits ≈ 9 steps. Mitigation: column form only at T2+, T1 keeps the pad.
- **Copyright:** generic types only; reviewer greps PRs for SGK sentences.

## Unresolved questions
1. M4: should B7 keep one light length item (e.g. `meas-ruler-read`, already linked) so B7 still feels like "review measurement"? Default: yes, ruler stays at B7.
2. Phase 11 cm² and vertex/edge naming are outside the author's 5 priorities; keep, or drop to a follow-up if quota runs short? Default: keep (needed for ≥ 95%).
3. Does the reviewer want the M6 coverage table as a file in the plan dir, the PR body, or both? Default: both.
4. 12 phases (aim was 8–11): geometry needs two scene PRs to stay ≤ 1.5d each. Merge 10+11 into one 2.75d PR instead? Default: keep 12.

## Validation Log
### Session 2026-11-30 (author)
- Q: Relax the content rule for kg↔g, l↔ml and extra time units? Options both / mass-volume only / keep old → **A: relax both** (M7 + M8 confirmed): kg↔g and l↔ml with whole numbers ≤ 1 000, no decimals; time adds ngày↔giờ, tuần↔ngày, năm↔tháng. Phases 4 and 6 update docs/code-standards.md content rules in the same PR.
- Staffing: whole plan = muse-min, non-stop (stack phases per rule 11); muse-88 does the English expansion plan.
- Open questions 1–4: reviewer defaults kept (keep meas-ruler-read in B7; keep phase 11; coverage table in file + PR; do not merge phases 10/11).
