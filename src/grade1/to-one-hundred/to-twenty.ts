// Stage 13, to twenty: one bundle of ten and loose sticks, ten and some ones, and counting
// things past ten. The bundle is counted first, then the loose ones count on.
import { type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import { countingHints, numberChoices, pickThing, thingParams } from '../numbers-to-ten/shared';

const bundleHints = [{ key: 'lookBundleFirst' }, { key: 'planCountOnSticks' }] as const;

export const toTwenty: Grade1Generator = (rng: Rng, tier: SkillTier): Grade1Item => {
  const ones = randInt(rng, 1, 9);
  const total = 10 + ones;
  const form = rng();
  if (form < 0.35)
    return {
      skillId: 'g1-to-twenty',
      tier,
      story: { key: 'howManySticks' },
      steps: [{ kind: 'number', prompt: NO_PROMPT, answer: total }],
      work: [],
      scene: { kind: 'g1-bundles', tens: 1, ones },
      hints: [bundleHints],
      numbers: `sticks:${total}`,
    };
  if (form < 0.65) {
    const turned = tier > 1 && rng() < 0.5;
    return {
      skillId: 'g1-to-twenty',
      tier,
      story: { key: turned ? 'onesAndTen' : 'tenAndOnes', params: { ones } },
      steps: [{ kind: 'number', prompt: NO_PROMPT, answer: total }],
      work: [],
      scene: { kind: 'g1-bundles', tens: 1, ones },
      hints: [bundleHints],
      sum: `10+${ones}`,
      numbers: `sticks:${total}`,
    };
  }
  if (tier === 3 && form < 0.8)
    return {
      skillId: 'g1-to-twenty',
      tier,
      story: { key: 'tenAndMissing', params: { total } },
      steps: [{ kind: 'number', prompt: NO_PROMPT, answer: ones }],
      work: [],
      scene: { kind: 'g1-bundles', tens: 1, ones, looseApart: true },
      hints: [[{ key: 'lookBundleIsTen' }, { key: 'planCountLooseOnly' }]],
      sum: `10+${ones}`,
      numbers: `sticks:${total}`,
    };
  const thing = pickThing(rng);
  const count = randInt(rng, 11, 20);
  return {
    skillId: 'g1-to-twenty',
    tier,
    story: { key: 'howMany', params: thingParams(thing) },
    steps: [
      tier === 1
        ? { kind: 'choice', prompt: NO_PROMPT, options: numberChoices(rng, count, 20) }
        : { kind: 'number', prompt: NO_PROMPT, answer: count },
    ],
    work: [],
    scene: { kind: 'g1-things-to-count', thing, count, layout: 'rows' },
    hints: [countingHints(thing)],
    numbers: `${thing}:${count}`,
  };
};
