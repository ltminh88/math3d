// Mass/volume convert forms (Math plan Phase 4): kg↔g and l↔ml (M7: whole
// numbers ≤ 1 000, no decimals), mixed-unit comparison, two-operation
// expressions with units, and choosing the two weights that make X g.
// The 1 000 boundary is the only whole-number crossing (1 kg = 1 000 g), so
// convert draws its direction only; variety comes from the other forms.
// Scenes are the empty instrument (a balance with no weights, an empty jug):
// showing the weights would give the answer away.
import type { GeoItem } from '../geometry/geo-scene-types';
import { geoItem, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ChoiceOption, Misconception } from '../reasoning/reasoning-types';

const emptyBalance = (item: string) => scene({ kind: 'balance', item, count: 1, weights: [] }, 32);
// A 1 000 ml jug (R254): the 100 ml label next to "1 l = ? ml" would anchor
// the wrong order of magnitude.
const emptyJug = () => scene({ kind: 'jug', capacity: 1000, marks: 10, level: 0 }, 32);

/** R254: the weighed object must really weigh that much — the object is
 * chosen by the target weight's band, not at random. A sweet is 3–10 g,
 * an eraser 11–30 g, an egg 31–70 g. */
export const PICK_WEIGHT_OBJECTS: readonly {
  readonly max: number;
  readonly items: readonly string[];
}[] = [
  { max: 10, items: ['i:candy', 'i:grape', 'i:weighPencil'] },
  { max: 30, items: ['i:weighEraser', 'i:cookie'] },
  { max: 70, items: ['i:egg', 'i:lemon', 'i:weighCandyBag'] },
];

/** The split parts of 1 kg / 1 l (R251): 250 / 500 / 750, so the split form
 * is three prompts, not one. */
const SPLIT_PARTS = [250, 500, 750] as const;

/** `1 kg = ? g` or `1000 g = ? kg` (and the l/ml pair): one rng draw picks
 * the direction, so each skill has exactly two convert prompts — plus the
 * split variant (`1 kg = 500 g + ? g`), drawn a third of the time. */
export const convertForm = (rng: Rng, skillId: string, tier: SkillTier): GeoItem => {
  const gram = skillId.startsWith('meas-gram');
  const split = rng() < 1 / 3;
  if (split) {
    const a = pick(rng, SPLIT_PARTS);
    return gram
      ? geoItem(
          skillId,
          tier,
          ref('convertKgSplit', { a }),
          [numberStep(ref('askConvert'), 1000 - a)],
          emptyBalance('i:sugarBag'),
          'g',
        )
      : geoItem(
          skillId,
          tier,
          ref('convertLSplit', { a }),
          [numberStep(ref('askConvert'), 1000 - a)],
          emptyJug(),
          'ml',
        );
  }
  const down = rng() < 0.5;
  if (gram) {
    // A 1 kg sugar bag on the scale next to "1 kg = ? g" (R254).
    return down
      ? geoItem(
          skillId,
          tier,
          ref('convertKgToG'),
          [numberStep(ref('askConvert'), 1000)],
          emptyBalance('i:sugarBag'),
          'g',
        )
      : geoItem(
          skillId,
          tier,
          ref('convertGToKg'),
          [numberStep(ref('askConvert'), 1)],
          emptyBalance('i:sugarBag'),
          'kg',
        );
  }
  return down
    ? geoItem(
        skillId,
        tier,
        ref('convertLToMl'),
        [numberStep(ref('askConvert'), 1000)],
        emptyJug(),
        'ml',
      )
    : geoItem(
        skillId,
        tier,
        ref('convertMlToL'),
        [numberStep(ref('askConvert'), 1)],
        emptyJug(),
        'l',
      );
};

const COMPARE_VALUES = [100, 250, 500, 750, 900, 950, 1000] as const;

const signOptions = (rng: Rng, correct: '<' | '=' | '>'): ChoiceOption[] => {
  const key = { '<': 'signLt', '=': 'signEq', '>': 'signGt' } as const;
  const mk = (s: '<' | '=' | '>'): ChoiceOption => ({
    id: `s${s}`,
    label: ref(key[s]),
    correct: s === correct,
    ...(s === correct ? {} : { misconception: 'wrong-sign' as Misconception }),
  });
  return shuffle(rng, [mk('<'), mk('='), mk('>')]);
};

/** `1 kg ☐ n g` or the flipped `n g ☐ 1 kg` (same for l/ml): the flip is
 * what makes '<' a possible answer — n never exceeds 1 000 (M7). */
export const compareMixedForm = (rng: Rng, skillId: string, tier: SkillTier): GeoItem => {
  const gram = skillId.startsWith('meas-gram');
  const n = pick(rng, COMPARE_VALUES);
  const flipped = rng() < 0.5;
  // 1 kg vs n g: '<' when flipped and n < 1000, '=' when n is 1000, else '>'.
  const correct: '<' | '=' | '>' = n === 1000 ? '=' : flipped ? '<' : '>';
  const story = gram
    ? flipped
      ? ref('gramCompareMixedFlip', { n })
      : ref('gramCompareMixed', { n })
    : flipped
      ? ref('mlCompareMixedFlip', { n })
      : ref('mlCompareMixed', { n });
  return geoItem(
    skillId,
    tier,
    story,
    [{ kind: 'choice', prompt: ref('askCompareSign'), options: signOptions(rng, correct) }],
    gram ? emptyBalance('i:sugarBag') : emptyJug(),
    null,
  );
};

/** `a g + b g − c g` (multiples of 50, total ≤ 1 000, no negative step) or
 * `a ml × 2 + b ml` (multiples of 10, total ≤ 1 000). Two number steps. */
export const unitExprForm = (rng: Rng, skillId: string, tier: SkillTier): GeoItem => {
  const gram = skillId.startsWith('meas-gram');
  if (gram) {
    const a = 50 * randInt(rng, 1, 9);
    const b = 50 * randInt(rng, 1, Math.max(1, Math.floor((900 - a) / 50)));
    const c = 50 * randInt(rng, 1, Math.max(1, Math.floor((a + b - 50) / 50)));
    return geoItem(
      skillId,
      tier,
      ref('gramUnitExpr', { a, b, c }),
      [
        numberStep(ref('askUnitExprTotal'), a + b),
        numberStep(ref('askUnitExprLeft', { c }), a + b - c),
      ],
      emptyBalance('i:sugarBag'),
      'g',
      [a + b, a + b - c],
    );
  }
  const a = 10 * randInt(rng, 1, 40);
  const b = 10 * randInt(rng, 1, Math.max(1, Math.floor((1000 - 2 * a) / 10)));
  return geoItem(
    skillId,
    tier,
    ref('mlUnitExpr', { a, b }),
    [
      numberStep(ref('askUnitExprDouble', { a }), 2 * a),
      numberStep(ref('askUnitExprSum', { b }), 2 * a + b),
    ],
    emptyJug(),
    'ml',
    [2 * a, 2 * a + b],
  );
};

/** The balance weights [50, 20, 10, 5, 2, 1]: every pair has a distinct sum,
 * so the two weights that make X g are unique. Four options, two correct. */
export const pickWeightsForm = (rng: Rng, skillId: string, tier: SkillTier): GeoItem => {
  const weights = [50, 20, 10, 5, 2, 1];
  const [w1, w2] = shuffle(rng, weights).slice(0, 2) as [number, number];
  const x = w1 + w2;
  const wrongs = shuffle(
    rng,
    weights.filter((w) => w !== w1 && w !== w2),
  ).slice(0, 2);
  const options: ChoiceOption[] = shuffle(
    rng,
    [w1, w2, ...wrongs].map((w) => ({
      id: `w${w}`,
      label: ref('q_g', { n: w }),
      correct: w === w1 || w === w2,
      ...(w === w1 || w === w2 ? {} : { misconception: 'wrong-step' as Misconception }),
    })),
  );
  const item = pick(rng, PICK_WEIGHT_OBJECTS.find((b) => x <= b.max)?.items ?? ['i:egg']);
  return geoItem(
    skillId,
    tier,
    ref('gramPickWeights', { item, x }),
    [{ kind: 'multi', prompt: ref('askPickWeights'), options }],
    emptyBalance(item),
    'g',
    [x],
  );
};
