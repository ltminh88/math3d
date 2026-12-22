// cm² forms of meas-area-count (Math plan Phase 11, KNTT T2 B51; B79 via mix), drawn by the
// dialog only (the workshop tiles a floor instead). `read-write-cm2` (T1+): write "mười lăm
// xăng-ti-mét vuông" as 15 cm², or read 15 cm² aloud. `cm2-calc` (T2+): a cm² + b cm² when two
// shapes are put together, n × a cm² for n equal cards. Every option set is the right number and
// one mistaken number, each with cm² and with cm, so neither the unit nor the number alone gives
// the answer away. The mistaken number is drawn below or above the right one at random, so its
// place gives nothing away either. The shape drawn always has exactly the cells the text says.
import type { GeoGenerator } from '../geometry/geo-scene-types';
import { geoItem, qtyLabel } from '../geometry/geometry-distractors';
import { type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberToVietnameseWords } from '../numbers/number-words-vi';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { optionsFrom, pickName, ref } from '../reasoning/reasoning-distractors';
import type { Misconception, PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { cellShape, cellsScene, measAreaCount } from './area-count-generators';

type AreaCountForm = 'legacy' | 'read-write-cm2' | 'cm2-calc';

const row = (form: AreaCountForm, minTier: SkillTier): FormOption<AreaCountForm> => ({
  form,
  minTier,
});

export const AREA_COUNT_FORMS: readonly FormOption<AreaCountForm>[] = [
  row('legacy', 1),
  row('legacy', 1),
  row('read-write-cm2', 1),
  row('cm2-calc', 2),
];

type Pick = { readonly n: number; readonly unit: 'cm2' | 'cm' };
type Slip = { readonly m: number; readonly tag: Misconception };

const belowOrAbove = (rng: Rng, below: Slip, above: Slip) => (rng() < 0.5 ? below : above);

/** Right = (n, cm²); wrong = (n, cm), (m, cm²) tagged with the slip, (m, cm) untagged. */
function unitNumberStep(
  rng: Rng,
  prompt: PromptRef,
  n: number,
  { m, tag }: Slip,
  label: (p: Pick) => PromptRef,
): ReasoningStep {
  const wrong = [
    { value: { n, unit: 'cm' as const }, misconception: 'wrong-unit' as const },
    { value: { n: m, unit: 'cm2' as const }, misconception: tag },
    { value: { n: m, unit: 'cm' as const }, misconception: 'near-miss' as const },
  ];
  const options = optionsFrom(rng, { n, unit: 'cm2' as const }, wrong, label);
  return { kind: 'choice', prompt, options };
}

const swapDigits = (n: number) => (n % 10) * 10 + Math.floor(n / 10);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const qty = (p: Pick) => qtyLabel(p.n, p.unit);
const spoken = (p: Pick) =>
  ref(p.unit === 'cm2' ? 'cm2Words' : 'cmWords', {
    w: capital(numberToVietnameseWords(p.n)),
    n: p.n,
  });

const readWriteCm2: GeoGenerator = (rng, tier) => {
  const n = randInt(rng, 12, 19);
  const s = cellsScene([{ label: 'A', cells: cellShape(rng, n) }]);
  const slip = belowOrAbove(
    rng,
    { m: n - 1, tag: 'near-miss' },
    { m: swapDigits(n), tag: 'swapped-digits' },
  );
  if (rng() < 0.5) {
    const step = unitNumberStep(rng, ref('askCm2Write'), n, slip, qty);
    const story = ref('cm2Write', { w: numberToVietnameseWords(n), n });
    return geoItem('meas-area-count', tier, story, [step], s, 'cm2');
  }
  const step = unitNumberStep(rng, ref('askCm2Read', { n }), n, slip, spoken);
  return geoItem('meas-area-count', tier, ref('cm2Read', { n }), [step], s, 'cm2');
};

const cm2Calc: GeoGenerator = (rng, tier) => {
  if (rng() < 0.5) {
    const a = randInt(rng, 8, 16);
    const b = randInt(rng, 5, a - 1);
    const s = cellsScene([
      { label: 'A', cells: cellShape(rng, a) },
      { label: 'B', cells: cellShape(rng, b) },
    ]);
    const slip = belowOrAbove(
      rng,
      { m: a - b, tag: 'wrong-step' },
      { m: a + b + 1, tag: 'near-miss' },
    );
    const step = unitNumberStep(rng, ref('askCm2Sum'), a + b, slip, qty);
    return geoItem('meas-area-count', tier, ref('cm2Sum', { a, b }), [step], s, 'cm2', [a + b]);
  }
  const a = randInt(rng, 4, 10);
  const n = randInt(rng, 2, Math.min(9, Math.floor(90 / a)));
  const s = cellsScene([{ label: 'A', cells: cellShape(rng, a) }]);
  const prompt = ref('askCm2Times', { n });
  const slip = belowOrAbove(
    rng,
    { m: n + a, tag: 'add-instead-of-times' },
    { m: n * a + a, tag: 'near-miss' },
  );
  const step = unitNumberStep(rng, prompt, n * a, slip, qty);
  const story = ref('cm2Times', { who: pickName(rng), n, a });
  return geoItem('meas-area-count', tier, story, [step], s, 'cm2', [n * a]);
};

export const measAreaCountForms: GeoGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, AREA_COUNT_FORMS);
  if (form === 'read-write-cm2') return readWriteCm2(rng, tier);
  if (form === 'cm2-calc') return cm2Calc(rng, tier);
  return measAreaCount(rng, tier);
};
