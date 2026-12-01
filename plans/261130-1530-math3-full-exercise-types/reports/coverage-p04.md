# Coverage P04 — Mass and volume: kg↔g, l↔ml, expressions with units, estimation (Math plan Phase 4)

Phase: 4 of "Toán 3 đủ dạng bài" (`plans/261130-1530-math3-full-exercise-types/`).
Branch: `muse-min/math3-p04-mass-volume` (stacked on #138, rebased on main
after #138 merged + parity recaptured). Audit: `research/audit-math-sgk-coverage.md`
§1 B31, B32, B34, B35, B43, B79; §3 items 7–8; §4 gap 5. Counts and generic
type names only, no book sentences.
Includes the R245 nit (filter resample unbounded instead of the 20-attempt
fallback) and the Phase 4 file split (seed-equal, 90/90).

## What this phase adds

Five new question forms for the six mass/volume/temperature skills
(`meas-gram`, `meas-gram-calc`, `meas-ml`, `meas-ml-calc`,
`meas-temperature`); `meas-temperature-compare` keeps its legacy form only:

- `convert` (T1+): `1 kg = ? g`, `1000 g = ? kg`, same for l/ml. The 1 000
  boundary is the only whole-number crossing, so convert has exactly two
  prompts per skill; variety comes from the other forms.
- `compare-mixed` (T2+): `1 kg ☐ n g` or the flipped `n g ☐ 1 kg` (same for
  l/ml), n from {100, 250, 500, 750, 900, 950, 1000}; the flip is what makes
  '<' a possible answer. Three sign options, one correct.
- `unit-expr` (T2+, `-calc` skills): `a g + b g − c g` (multiples of 50,
  total ≤ 1 000, no negative intermediate) and `a ml × 2 + b ml` (multiples
  of 10, total ≤ 1 000). Two number steps each.
- `pick-weights` (T3, `meas-gram-calc`): choose two weights from four that
  make X g. The balance weights [50, 20, 10, 5, 2, 1] have all-distinct pair
  sums, so the correct pair is unique.
- `estimate` (T1+): an everyday object (or a temperature situation) and three
  measures — the right one inside the object's realistic range, the others
  ×10 / ÷10 away in absolute value. Own object list (17 mass/volume objects
  + 4 temperature situations), ranges drawn inside so one object is many
  questions.

Content rule M7 lands in the same PR (`docs/code-standards.md`): kg↔g and
l↔ml allowed for these five skills only, whole numbers ≤ 1 000, no decimals.
The sweep cap is 1 000 for the five M7 skills and stays 100 for every other
measurement skill (a test asserts both).

| Lesson | SGK exercise types (count, generic names) | Game forms before | Game forms after |
|---|---|---|---|
| B31 (mass: gram, kilogram) | ≈6: read the balance, compare masses, add/subtract grams, convert kg↔g, choose weights, estimate a mass | `meas-gram` / `meas-gram-calc` legacy reading + calc | + convert (T1+), compare-mixed (T2+), unit-expr (T2+, calc), pick-weights (T3, calc), estimate (T1+) |
| B32 (volume: millilitre, litre) | ≈6: read the jug, compare volumes, add/subtract millilitres, convert l↔ml, estimate a volume | `meas-ml` / `meas-ml-calc` legacy reading + calc | + convert (T1+), compare-mixed (T2+), unit-expr (T2+, calc), estimate (T1+) |
| B33 (temperature) | ≈4: read the thermometer, hottest/coldest, temperature drop, estimate a temperature | `meas-temperature` / `meas-temperature-compare` legacy reading + compare | + estimate (T1+, temperature only) |
| B34 (review: mass + volume) | ≈4: as B31/B32, mixed | `meas-gram` / `meas-ml` legacy | + the B31/B32 forms above (same gates per skill) |
| B35 (review: measurement) | ≈4: as B31–B33, mixed | legacy | + the forms above (same gates per skill) |
| B43 (review, tap 2) | ≈4: mass/volume mixed with length | legacy | + the forms above (same gates per skill) |
| B79 (review, tap 2) | ≈4: mass/volume mixed | legacy | + the forms above (same gates per skill) |

## What stays open in these lessons (later phases)

- B31/B32: word problems with kg/g and l/ml (Phase 9). The conversion,
  comparison, expression and estimation gaps from the audit are now closed.
- B33: temperature word problems (Phase 9).

## How the forms are gated

- `pickForm` is untouched (frozen after Phase 1) — it picks uniformly among
  the eligible rows. `convert`, `estimate`: T1+; `compare-mixed`,
  `unit-expr`: T2+; `pick-weights`: T3, `meas-gram-calc` only.
- Legacy weight: legacy ×3 at T1 so the core reading still dominates (≥ 1/2
  at every tier); each new form is one row. Row counts per skill: meas-gram
  T1 5 rows (legacy 3/5), T2/T3 6 rows (legacy 1/2); meas-gram-calc T1 5,
  T2 7, T3 8; meas-ml as meas-gram; meas-ml-calc T1 5, T2/T3 6;
  meas-temperature T1/T2/T3 4 rows (legacy 3/4).
- Fingerprint: every form has its own story key (convert has two keys, one
  per direction; compare-mixed has two, one per order; estimate has five,
  one per unit), so all forms of a skill fingerprint differently (M5 test in
  `measurement-generators.test.ts` — it also asserts each skill draws every
  new form over 2 000 seeds × 3 tiers).
- Scenes: no new scene kind. The new forms reuse the empty instrument (a
  balance with no weights, an empty jug, thermometers with no readings) — a
  picture showing the weights or the mercury would give the answer away.
  No e2e: no touched spec exists for these forms.
- Seed drift: adding the form draw shifts the rng stream after it, so the
  pinned `meas-temperature` distinct count and `repeat-after.json` are
  regenerated in this PR (see the meter section).

## Repeat meter (measured 2026-12-01, REPEAT_REPORT=1, 10/10 green)

Table A distinct in 2000 draws (skill / tier): meas-gram T1 472 / T2 1091 /
T3 530; meas-gram-calc T1 829 / T2 1022 / T3 1140; meas-ml T1 33 / T2 50 /
T3 127; meas-ml-calc T1 65 / T2 339 / T3 343; meas-temperature T1 52 / T2
1523 / T3 296; meas-temperature-compare unchanged (1940 / 2000 / 1999).
Table B: B31 0 in-run, 0 seen, 0%; **B32 0 in-run, 0 seen, 0%** (was 17 seen,
28.3% before this phase, 3 seen, 5.0% before the R251 fixes — the ml pool was
tiny, and the convert split form grew it past the bar); B33 0 in-run, 0 seen,
0%. Daily (30 days) 0%.
Note the honest reading: meas-gram's distinct-in-2000-draws falls (T2 1981 →
1091) NOT because its pool shrank — the legacy pool is untouched — but
because the new small-pool forms (convert has 2 prompts + 3 split prompts,
compare 14) take draw share at fixed draw count. The repeat guard (Table B,
in-run 0) is what matters, and it holds; the reviewer judges whether convert's
2-prompt pool wants a lower weight in a later phase. Pinned count updated:
meas-temperature T1 48 → 52 (+4 estimate situations); t4 count 20 → 19
(B32 drops out with forms off, 0.000). One build 46 355 ms.
