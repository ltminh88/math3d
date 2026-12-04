# Phase 9: gấp/giảm one step, choose the sign, compare expressions, convenient computation, missing digit in ×÷

## Context links
- Parent: [plan.md](plan.md) · Audit §1 B24, B27, B29, B38, B40–B42, B72, B78; §3 items 5, 9, 10, 13; §4 gaps 8–9
- Depends: [Phase 8](phase-08-table-facts-zero-one-and-compare.md)
- Reuse: `src/reasoning/expression-generators.ts` (162), `word-problem-generators.ts` (201),
  `src/arithmetic/mul-div-large-generators.ts` (191), `div-reduce-times` (B37), `skill-catalog.ts` legacy entries

## Overview
- Date: 2026-11-30
- Description: one-step "gấp n lần" / "giảm n lần" and the thêm-vs-gấp, bớt-vs-giảm contrast
  (incl. a chain diagram); choose the operation sign (+ − × :); compare two expressions; convenient
  computation (group to a round number, associative ×); missing digit in 3–5-digit × and :.
- Priority: P2 (author priority 4)
- Implementation status: done (branch `reviewer/math3-p09-expressions`, stacked on P8; coverage in [reports/coverage-p09.md](reports/coverage-p09.md))
- Review status: not reviewed
- Owner: muse-min · Effort: 1.5d · Stackable on: 8

## Key Insights
- Gấp 1 step has no skill (only 2-step `wp-times-then-*`); `div-reduce-times` (giảm) sits at B37
  only. → one new id `times-more-vs-times` (B24, B27; B29 through its mix) that carries gấp and
  giảm with both contrasts. `div-reduce-times` stays B37 only (its legacy item is 3-digit
  division, which B27 must not draw; review round).
- Choose-sign has no skill → new id `expr-choose-sign` (B42, B78), expression family.
- Compare expressions and convenient computation match `expr-order` / `expr-brackets` → forms (M5).
- Missing digit in ×/÷ matches `mul-3d-1d` … `div-5d-1d` → forms, like phase 3 did for +/−.

## Requirements
- Functional
  - `times-more-vs-times`: `gap-one-step` and `giam-one-step` (T1: a gấp n lần / giảm đi n lần
    → ?), `them-vs-gap` and `bot-vs-giam` (T2: same a, n → pick which is "thêm n", which "gấp n"),
    `chain` (T3: a → gấp 3 → bớt 4 → ?; arrows as text). Stories about one child's things keep
    the start count and the answer ≤ 40; the bare forms keep ≤ 100.
  - `div-reduce-times`: unchanged (B37 only, legacy item, old seed pin).
  - `expr-choose-sign`: `a ☐ b = c`, choose + − × : (all four signs shown at every tier; T1 uses
    small numbers, b 2–5), T3 two
    blanks `a ☐ b ☐ c = d` with a unique solution (checked by brute force).
  - `expr-order`: form `compare-expr` (T2+): `a + b × c ☐ (a + b) × c`, and pairs where the
    brackets make it smaller (`m × s − u ☐ m × (s − u)`), so the bracket side is not always bigger.
  - `expr-brackets`: form `convenient` (T2+): `a + b + c` where b + c is round; `2 × n × 5`.
  - Large mul/div skills: form `missing-digit` (T2+) — hidden digit in factor, product, dividend or
    quotient; answer unique (brute-force check).
- Non-functional: pure, seeded, < 200 lines; numbers ≤ 100 for reasoning skills, lesson range for
  the large ×÷ skills.

## Architecture
- Reasoning forms via `pickForm` inside expression generators; new ids registered in
  `reasoning-item-for-skill.ts` / `arithmetic-item-for-skill.ts`.

## Related code files
- Create: `src/reasoning/times-more-vs-times-generators.ts`, `expr-choose-sign-generators.ts`,
  `expr-compare-convenient-generators.ts`, `src/arithmetic/mul-div-missing-digit-generators.ts` (+ tests)
- Modify: `src/learning/skill-catalog.ts` (append 2 entries), `reasoning-item-for-skill.ts`,
  `expression-generators.ts`, `reasoning-strings.ts` (188 → new keys in `reasoning-format-strings.ts`),
  `mul-div-large-generators.ts` (form hook only), `tools/practice/repeat-report.test.ts`,
  `src/learning/kntt-lesson-index.test.ts`
- Delete: none

## Implementation Steps
1. Branch from phase 8: `muse-min/math3-p09-expressions`.
2. times-more-vs-times gấp + giảm forms; tests (thêm ≠ gấp values, no negatives on bớt/giảm).
3. expr-choose-sign with uniqueness brute force; tests.
4. compare-expr + convenient forms; tests.
5. mul/div missing-digit forms; uniqueness tests over 1 000 seeds.
6. Entries, relink, dispatcher, lesson tests; fingerprint-distinct; meter rows.
7. Coverage table → `reports/coverage-p09.md`; gates; PR.

## Todo list
- [x] gấp / giảm / contrast / chain
- [x] choose sign (unique)
- [x] compare-expr, convenient
- [x] missing digit × ÷
- [x] Entries, relink, tests, meter, coverage table (the PR is opened by the reviewer)

## Success Criteria
- Every choose-sign and missing-digit item has exactly one correct answer.
- Coverage table rows: B24, B27, B29, B38, B40, B41, B42, B72, B78 before/after.
- Unit tests green; text-only forms → no new e2e.

## Risk Assessment
- Division in choose-sign gives non-integers → only allow : when exact.
- `expression-generators.ts` grows past 200 → new forms live in their own file, only a hook added.

## Security Considerations
- None.

## Next steps
- Phase 10 (geometry) stacks here (append next to entries in `skill-catalog.ts`).
