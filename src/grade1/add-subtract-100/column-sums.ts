// Stage 20, đặt tính: the sum stands in columns and the child types the answer a column
// at a time on the two-step card — ones first, as the columns are worked. The first tier
// only types the result, with the first number's ten-bundles beside it.
import type { Rng } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { Grade1Generator } from '../grade1-item';
import { addPair, onesOf, subtractPair, tensOf } from './shared';

export const columnSums: Grade1Generator = (rng: Rng, tier: SkillTier) => {
  const adding = rng() < 0.5;
  const [a, b] = adding ? addPair(rng, tier === 1 ? 5 : 8) : subtractPair(rng, tier === 1 ? 6 : 9);
  const result = adding ? a + b : a - b;
  return {
    skillId: 'g1-column-sums',
    tier,
    story: { key: adding ? 'add100' : 'subtract100', params: { a, b } },
    steps: [
      { kind: 'number', prompt: { key: 'resultOnes' }, answer: onesOf(result) },
      { kind: 'number', prompt: { key: 'resultTens' }, answer: tensOf(result) },
    ],
    work: [],
    ...(tier === 1
      ? { scene: { kind: 'g1-bundles', tens: tensOf(a), ones: onesOf(a) } as const }
      : {}),
    hints: [
      [{ key: 'lookStraightColumns' }, { key: 'planRightToLeft' }],
      [{ key: 'lookOnesColumn' }, { key: adding ? 'planAddTens' : 'planSubtractTens' }],
    ],
    numbers: `${a}${adding ? '+' : '−'}${b}`,
  };
};
