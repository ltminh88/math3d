// Stage 20, đặt tính: two two-digit numbers stand in columns and the child
// types the answer a column at a time on the two-step card — ones first, as
// the columns are worked. The result is at least ten, so the tens step never
// asks for a leading nought. At the first tier both numbers' bundles stand
// beside the column, only to look at.
import { type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { Grade1Generator } from '../grade1-item';
import { noBorrow, noCarry, onesOf, tensOf } from './shared';

export const columnSums: Grade1Generator = (rng: Rng, tier: SkillTier) => {
  const adding = rng() < 0.5;
  let a = 0;
  let b = 0;
  for (;;) {
    a = randInt(rng, 10, 99);
    b = randInt(rng, 10, 99);
    if (adding ? noCarry(a, b) : noBorrow(a, b) && a - b >= 10) break;
  }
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
    scene: {
      kind: 'g1-column-sum',
      op: adding ? '+' : '−',
      top: a,
      bottom: b,
      bundles: tier === 1,
    } as const,
    hints: [
      [{ key: 'lookStraightColumns' }, { key: 'planRightToLeft' }],
      [{ key: 'lookTensColumn' }, { key: adding ? 'planAddTens' : 'planSubtractTens' }],
    ],
    numbers: `${a}${adding ? '+' : '−'}${b}`,
  };
};
