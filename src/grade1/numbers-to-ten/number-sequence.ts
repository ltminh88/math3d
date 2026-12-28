// The order of the numbers: which comes after, before, between, or missing from a short run.
// The last tier puts four number cards in order. Nothing asks for the number before zero.
import { pick, randInt, shuffle } from '../../learning/seeded-rng';
import type { PromptRef, ReasoningStep } from '../../reasoning/reasoning-types';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';

type Hints = Grade1Item['hints'][number];

const typed = (
  tier: Grade1Item['tier'],
  story: PromptRef,
  answer: number,
  hints: Hints,
): Grade1Item => ({
  skillId: 'g1-number-sequence',
  tier,
  story,
  steps: [{ kind: 'number', prompt: NO_PROMPT, answer }],
  work: [],
  hints: [hints],
  numbers: `${story.key}:${answer}`,
});

/** The hint for a gap, from the side the child can start from. */
const gapHints = (missing: number, backwards: boolean): Hints =>
  missing === 0
    ? [{ key: 'lookAfterGap' }, { key: backwards ? 'planOnFromAfter' : 'planBackFromAfter' }]
    : [{ key: 'lookBeforeGap' }, { key: backwards ? 'planBackFromBefore' : 'planOnFromBefore' }];

function missingFromRun(rng: Parameters<Grade1Generator>[0], tier: Grade1Item['tier']): Grade1Item {
  const backwards = tier >= 2 && rng() < 0.5;
  const length = rng() < 0.5 ? 3 : 4;
  const start = randInt(rng, backwards ? length - 1 : 0, backwards ? 10 : 10 - length + 1);
  const run = Array.from({ length }, (_, i) => (backwards ? start - i : start + i));
  const missing = randInt(rng, 0, length - 1);
  const answer = run[missing] as number;
  if (length === 4 && missing === 2)
    return typed(
      tier,
      {
        key: 'sequenceMissing',
        params: { a: run[0] as number, b: run[1] as number, d: run[3] as number },
      },
      answer,
      gapHints(missing, backwards),
    );
  if (missing === 1)
    return typed(
      tier,
      {
        key: 'sequenceMissingMiddle',
        params: { a: run[0] as number, c: run[2] as number },
      },
      answer,
      gapHints(missing, backwards),
    );
  if (missing === 0)
    return typed(
      tier,
      { key: 'sequenceMissingFirst', params: { b: run[1] as number, c: run[2] as number } },
      answer,
      gapHints(missing, backwards),
    );
  // The two numbers before the gap are shown, whichever place the gap stands in.
  const shown = run.slice(0, missing).slice(-2);
  return typed(
    tier,
    {
      key: 'sequenceMissingThree',
      params: { a: shown[shown.length - 2] as number, b: shown[shown.length - 1] as number },
    },
    answer,
    gapHints(missing, backwards),
  );
}

function orderCards(rng: Parameters<Grade1Generator>[0], tier: Grade1Item['tier']): Grade1Item {
  const backwards = rng() < 0.5;
  const numbers = shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 4);
  const sorted = [...numbers].sort((x, y) => (backwards ? y - x : x - y));
  // Never dealt already in order.
  if (numbers.every((n, i) => n === sorted[i])) numbers.reverse();
  const step: ReasoningStep = {
    kind: 'order',
    prompt: NO_PROMPT,
    tiles: numbers.map((n) => ({ key: 'n', params: { n } })),
    answer: sorted.map((n) => numbers.indexOf(n)),
  };
  return {
    skillId: 'g1-number-sequence',
    tier,
    story: { key: backwards ? 'orderCardsBack' : 'orderCards' },
    steps: [step],
    work: [],
    hints: [
      backwards
        ? [{ key: 'lookBiggestCard' }, { key: 'planCardsBackwards' }]
        : [{ key: 'lookSmallestCard' }, { key: 'planCardsInOrder' }],
    ],
    numbers: `cards:${sorted.join(',')}`,
  };
}

export const numberSequence: Grade1Generator = (rng, tier) => {
  if (tier === 3 && rng() < 0.5) return orderCards(rng, tier);
  const form = pick(rng, ['run', 'run', 'after', 'before', 'between'] as const);
  if (form === 'after') {
    const a = randInt(rng, 0, 9);
    return typed(tier, { key: 'numberAfter', params: { a } }, a + 1, [
      a === 0 ? { key: 'lookZeroFirst' } : { key: 'lookCountTo', params: { a } },
      { key: 'planOneMore' },
    ]);
  }
  if (form === 'before') {
    const a = randInt(rng, 1, 10);
    return typed(tier, { key: 'numberBefore', params: { a } }, a - 1, [
      { key: 'lookCountBackFrom', params: { a } },
      { key: 'planOneBack' },
    ]);
  }
  if (form === 'between') {
    const a = randInt(rng, 0, 8);
    return typed(tier, { key: 'numberBetween', params: { a, b: a + 2 } }, a + 1, [
      a === 0 ? { key: 'lookZeroFirst' } : { key: 'lookCountTo', params: { a } },
      { key: 'planOneMore' },
    ]);
  }
  return missingFromRun(rng, tier);
};
