// Stage 14, tens and ones: a two-digit number split into its bundles and its loose sticks,
// asked in that order. Later tiers sometimes leave the picture away.
import { type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { Grade1Generator, Grade1Item } from '../grade1-item';
import { onesOf, tensOf } from './shared';

export const tensAndOnes: Grade1Generator = (rng: Rng, tier: SkillTier): Grade1Item => {
  const n = randInt(rng, 11, 99);
  const pictured = tier === 1 || rng() < 0.5;
  return {
    skillId: 'g1-tens-and-ones',
    tier,
    story: { key: 'tensAndOnesOf', params: { n } },
    steps: [
      { kind: 'number', prompt: { key: 'howManyTens' }, answer: tensOf(n) },
      { kind: 'number', prompt: { key: 'howManyOnes' }, answer: onesOf(n) },
    ],
    work: [],
    ...(pictured
      ? {
          scene: {
            kind: 'g1-bundles',
            tens: tensOf(n),
            ones: onesOf(n),
            looseApart: true,
          } as const,
        }
      : {}),
    hints: pictured
      ? [
          [{ key: 'lookBundles' }, { key: 'planTensFirst' }],
          [{ key: 'lookLooseSticks' }, { key: 'planOnesAfter' }],
        ]
      : [
          [{ key: 'lookNumberInQuestion' }, { key: 'lookFirstDigit' }],
          [{ key: 'lookNumberInQuestion' }, { key: 'lookSecondDigit' }],
        ],
    numbers: `${n}`,
  };
};
