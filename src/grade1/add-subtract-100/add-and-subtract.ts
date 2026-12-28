// Stages 18 and 19: adding and subtracting two-digit numbers whose columns never carry
// or borrow. The first tier stands the first number's bundles beside the sum.
import type { Rng } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import { addPair, onesOf, subtractPair, tensOf } from './shared';

function columnSum(
  skillId: string,
  tier: SkillTier,
  a: number,
  b: number,
  adding: boolean,
): Grade1Item {
  return {
    skillId,
    tier,
    story: { key: adding ? 'add100' : 'subtract100', params: { a, b } },
    steps: [{ kind: 'number', prompt: NO_PROMPT, answer: adding ? a + b : a - b }],
    work: [],
    ...(tier === 1
      ? { scene: { kind: 'g1-bundles', tens: tensOf(a), ones: onesOf(a) } as const }
      : {}),
    hints: [[{ key: 'lookOnesColumn' }, { key: adding ? 'planAddOnes' : 'planSubtractOnes' }]],
    numbers: `${a}${adding ? '+' : '−'}${b}`,
  };
}

export const addTo100: Grade1Generator = (rng: Rng, tier: SkillTier): Grade1Item => {
  const [a, b] = addPair(rng, tier === 1 ? 5 : 8);
  return columnSum('g1-add-100', tier, a, b, true);
};

export const subtractTo100: Grade1Generator = (rng: Rng, tier: SkillTier): Grade1Item => {
  const [a, b] = subtractPair(rng, tier === 1 ? 6 : 9);
  return columnSum('g1-subtract-100', tier, a, b, false);
};
