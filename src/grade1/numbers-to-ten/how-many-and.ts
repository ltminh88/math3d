// "7 gồm 3 và mấy?": part of a group stands in sight, the rest lies under a cloth. Only
// things that can lie under a cloth do: fruit, tubers, balls, cars, flowers — no animals.
// Later tiers ask two splits of the same number, one after the other.
import { pick, type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { CountableThingId } from '../countable-things';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import { numberChoices, thingParams } from './shared';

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
  // Later tiers name the part in the hint, so it never equals the part asked for.
  let first = randInt(rng, 1, total - 1);
  while (tier > 1 && first * 2 === total) first = randInt(rng, 1, total - 1);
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
  // A second split of the same total, different from the first. The whole group stands in
  // sight now, so both splits can be counted out of the same picture.
  let other = randInt(rng, 1, total - 1);
  while (other === first || other * 2 === total) other = randInt(rng, 1, total - 1);
  const thingName = thingParams(thing).thing;
  const splitHints = (part: number) =>
    [
      { key: 'lookCountOutFirst', params: { first: part, thing: thingName } },
      { key: 'planCountRest', params: { thing: thingName } },
    ] as const;
  return {
    skillId: 'g1-how-many-and',
    tier,
    story: { key: 'splitTwoWays', params: { total, thing: thingName } },
    steps: [
      {
        kind: 'number',
        prompt: { key: 'howManyAnd', params: { total, first } },
        answer: hidden,
      },
      {
        kind: 'number',
        prompt: { key: 'howManyAnd', params: { total, first: other } },
        answer: total - other,
      },
    ],
    work: [],
    scene: { kind: 'g1-things-to-count', thing, count: total, layout: 'rows' },
    hints: [splitHints(first), splitHints(other)],
    numbers: `${total}=${first}`,
  };
};
