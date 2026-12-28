// Stage 16, compare and order to one hundred: the sign between two numbers, the biggest or
// smallest of three, and ordering four cards. The tens digit decides first.
import { type Rng, randInt, shuffle } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import { signOptions } from '../sign-options';

const signHints = [{ key: 'lookTensDigit' }, { key: 'planTensDecide' }] as const;

function compare(rng: Rng, tier: SkillTier): Grade1Item {
  const a = randInt(rng, 11, 99);
  const apart = [-11, -10, -9, -1, 0, 1, 9, 10, 11][randInt(rng, 0, 8)] as number;
  const b = Math.min(99, Math.max(11, a + apart));
  return {
    skillId: 'g1-compare-order-100',
    tier,
    story: { key: 'compareNumbers', params: { a, b } },
    steps: [{ kind: 'choice', prompt: NO_PROMPT, options: signOptions(a, b) }],
    work: [],
    hints: [signHints],
    numbers: `${a}…${b}`,
  };
}

function biggestOrSmallest(rng: Rng, tier: SkillTier): Grade1Item {
  const tens = randInt(rng, 1, 7);
  const numbers = shuffle(
    rng,
    [0, 1, 2].map((i) => (tens + i) * 10 + randInt(rng, 0, 9)),
  );
  const biggest = rng() < 0.5;
  const answer = biggest ? Math.max(...numbers) : Math.min(...numbers);
  const options = shuffle(
    rng,
    numbers.map((n) => ({
      id: String(n),
      label: { key: 'n', params: { n } },
      correct: n === answer,
    })),
  );
  return {
    skillId: 'g1-compare-order-100',
    tier,
    story: { key: biggest ? 'whichBiggest' : 'whichSmallest' },
    steps: [{ kind: 'choice', prompt: NO_PROMPT, options }],
    work: [],
    hints: [signHints],
    numbers: numbers
      .slice()
      .sort((x, y) => x - y)
      .join(','),
  };
}

function orderCards(rng: Rng, tier: SkillTier): Grade1Item {
  const numbers = new Set<number>();
  while (numbers.size < 4) numbers.add(randInt(rng, 11, 99));
  const tiles = shuffle(rng, [...numbers]);
  const down = rng() < 0.5;
  const sorted = [...tiles].sort((x, y) => (down ? y - x : x - y));
  if (tiles.every((n, i) => n === sorted[i])) tiles.reverse();
  return {
    skillId: 'g1-compare-order-100',
    tier,
    story: { key: down ? 'orderCardsBack' : 'orderCards' },
    steps: [
      {
        kind: 'order',
        prompt: NO_PROMPT,
        tiles: tiles.map((n) => ({ key: 'n', params: { n } })),
        answer: sorted.map((n) => tiles.indexOf(n)),
      },
    ],
    work: [],
    hints: [
      down
        ? [{ key: 'lookBiggestCard' }, { key: 'planOrderCardsDown' }]
        : [{ key: 'lookSmallestCard' }, { key: 'planOrderCards' }],
    ],
    numbers: `cards:${sorted.join(',')}`,
  };
}

export const compareAndOrder: Grade1Generator = (rng, tier) => {
  const form = rng();
  if (tier === 1) return form < 0.7 ? compare(rng, tier) : biggestOrSmallest(rng, tier);
  if (tier === 2)
    return form < 0.4
      ? compare(rng, tier)
      : form < 0.7
        ? biggestOrSmallest(rng, tier)
        : orderCards(rng, tier);
  return form < 0.5 ? orderCards(rng, tier) : compare(rng, tier);
};
