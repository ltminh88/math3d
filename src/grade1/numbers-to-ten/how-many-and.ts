// "7 gồm 3 và mấy?": part of a group stands in sight, the rest lies under a cloth. The child
// counts on from the part they see. Later tiers type the number.
import { randInt } from '../../learning/seeded-rng';
import { type Grade1Generator, NO_PROMPT } from '../grade1-item';
import { numberChoices, pickThing } from './shared';

export const howManyAnd: Grade1Generator = (rng, tier) => {
  const thing = pickThing(rng);
  const total = tier === 1 ? randInt(rng, 3, 7) : randInt(rng, 5, 10);
  const first = randInt(rng, 1, total - 1);
  const hidden = total - first;
  return {
    skillId: 'g1-how-many-and',
    tier,
    story: { key: 'howManyAnd', params: { total, first } },
    steps: [
      tier === 1
        ? { kind: 'choice', prompt: NO_PROMPT, options: numberChoices(rng, hidden) }
        : { kind: 'number', prompt: NO_PROMPT, answer: hidden },
    ],
    work: [],
    scene: { kind: 'g1-two-groups', thing, first, second: hidden, mode: 'hidden' },
    hints: [[{ key: 'lookSeenPart' }, { key: 'planCountOnToTotal' }]],
  };
};
