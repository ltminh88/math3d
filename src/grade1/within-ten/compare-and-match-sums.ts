// The tables of adding and taking away, asked in two other ways: which sign stands between two sides
// ("4 + 3 … 8"), and which sum belongs to which number. No zeros here, and the two sides of a
// comparison are two apart at most, so a guess at a glance does not do.
import { pick, type Rng, randInt, shuffle } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { PromptRef } from '../../reasoning/reasoning-types';
import { COUNTABLE_THING_IDS } from '../countable-things';
import { type Grade1Generator, NO_PROMPT } from '../grade1-item';
import { signOptions } from '../sign-options';
import { type Side, sideWorth, written } from './pairs-within-ten';

/** How often both sides have something to work out. */
const BOTH_SIDES: Readonly<Record<SkillTier, number>> = { 1: 0, 2: 0.5, 3: 1 };

/** Two numbers from one to ten: the first larger, smaller or the same, each as often. */
function twoToCompare(rng: Rng): readonly [number, number] {
  const apart = randInt(rng, 1, 2) * pick(rng, [-1, 0, 1]);
  const left = randInt(rng, 1 + Math.max(0, apart), 10 + Math.min(0, apart));
  return [left, left - apart];
}

export const compareSums: Grade1Generator = (rng, tier) => {
  const both = rng() < BOTH_SIDES[tier];
  const [left, right] = twoToCompare(rng);
  const first = written(sideWorth(rng, left));
  let second = both ? written(sideWorth(rng, right)) : String(right);
  while (second === first) second = written(sideWorth(rng, right));
  // The sum comes first while this is new; later it may stand on either side.
  const turned = !both && tier > 1 && rng() < 0.5;
  return {
    skillId: 'g1-compare-sums',
    tier,
    story: {
      key: 'compareSides',
      params: turned ? { left: second, right: first } : { left: first, right: second },
    },
    steps: [
      {
        kind: 'choice',
        prompt: NO_PROMPT,
        options: turned ? signOptions(right, left) : signOptions(left, right),
      },
    ],
    work: [],
    // The ten-frame of the second hint holds the first number of the left-hand side as
    // written, never its result: "9 − 4 … 6" shows nine things to take four from.
    hintScene: {
      kind: 'g1-ten-frame',
      thing: COUNTABLE_THING_IDS[
        (left * 3 + right) % COUNTABLE_THING_IDS.length
      ] as (typeof COUNTABLE_THING_IDS)[number],
      count: Number.parseInt(turned ? second : first, 10),
    },
    hints: [[{ key: 'lookWorkOutSides' }, { key: 'planSignPoints' }]],
  };
};

const PAIRS = 3;

/** The order of the right-hand side; never one in which every pair already stands side by side. */
function mixedOrder(rng: Rng): readonly number[] {
  const inPlace = Array.from({ length: PAIRS }, (_, i) => i);
  let order = shuffle(rng, inPlace);
  while (order.every((from, to) => from === to)) order = shuffle(rng, inPlace);
  return order;
}

const labelOf = ({ key, a, b }: Side): PromptRef => ({ key, params: { a, b } });

export const matchSums: Grade1Generator = (rng, tier) => {
  const worths = shuffle(
    rng,
    Array.from({ length: 10 }, (_, i) => i + 1),
  ).slice(0, PAIRS);
  const left = worths.map((worth) => sideWorth(rng, worth));
  const equalSums = tier === 3 || (tier === 2 && rng() < 0.5);
  const partners = left.map((side): PromptRef => {
    if (!equalSums) return { key: 'n', params: { n: side.worth } };
    let other = sideWorth(rng, side.worth);
    while (written(other) === written(side)) other = sideWorth(rng, side.worth);
    return labelOf(other);
  });
  const order = mixedOrder(rng);
  return {
    skillId: 'g1-match-sums',
    tier,
    story: { key: equalSums ? 'matchEqualSums' : 'matchResults' },
    steps: [
      {
        kind: 'match',
        prompt: NO_PROMPT,
        left: left.map(labelOf),
        right: order.map((from) => ({ label: partners[from] as PromptRef })),
        pairs: worths.map((_, from) => order.indexOf(from)),
      },
    ],
    work: [],
    hints: [[{ key: 'lookFirstSum' }, { key: equalSums ? 'planBothSides' : 'planOneByOne' }]],
  };
};
