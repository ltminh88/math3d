// "7 gồm 3 và mấy?": part of a group stands in sight, the rest lies under a cloth. Only
// things that can lie under a cloth do: fruit, tubers, balls, cars, flowers — no animals.
// Later tiers ask two splits of the same number, one after the other.
import { pick, type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { CountableThingId } from '../countable-things';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import { numberChoices } from './shared';

const UNDER_CLOTH: readonly CountableThingId[] = [
  'apple',
  'orange',
  'banana',
  'strawberry',
  'carrot',
  'ball',
  'balloon',
  'car',
  'flower',
  'star',
];

const hints = [{ key: 'lookSeenPart' }, { key: 'planCountOnToTotal' }] as const;

export const howManyAnd: Grade1Generator = (rng: Rng, tier: SkillTier): Grade1Item => {
  const thing = pick(rng, UNDER_CLOTH);
  const total = tier === 1 ? randInt(rng, 3, 7) : randInt(rng, 5, 10);
  const first = randInt(rng, 1, total - 1);
  const hidden = total - first;
  const scene = { kind: 'g1-two-groups', thing, first, second: hidden, mode: 'hidden' } as const;
  if (tier === 1)
    return {
      skillId: 'g1-how-many-and',
      tier,
      story: { key: 'howManyAnd', params: { total, first } },
      steps: [{ kind: 'choice', prompt: NO_PROMPT, options: numberChoices(rng, hidden) }],
      work: [],
      scene,
      hints: [hints],
      numbers: `${total}=${first}`,
    };
  // A second split of the same total, different from the first.
  let other = randInt(rng, 1, total - 1);
  while (other === first) other = randInt(rng, 1, total - 1);
  return {
    skillId: 'g1-how-many-and',
    tier,
    story: { key: 'howManyAnd', params: { total, first } },
    steps: [
      { kind: 'number', prompt: NO_PROMPT, answer: hidden },
      {
        kind: 'number',
        prompt: { key: 'howManyAnd', params: { total, first: other } },
        answer: total - other,
      },
    ],
    work: [],
    scene,
    hints: [hints, hints],
    numbers: `${total}=${first}`,
  };
};
