// "Có mấy quả táo?": one to five things to count, three numbers to choose from.
import { pick, randInt, shuffle } from '../../learning/seeded-rng';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { COUNTABLE_THING_IDS, thingParam } from '../countable-things';
import { type Grade1Generator, NO_PROMPT } from '../grade1-item';

/** Slips drawn from beside the count, so the answer is not always the middle button. */
function slipsAround(rng: Parameters<typeof shuffle>[0], count: number): readonly number[] {
  const pool = [count - 2, count - 1, count + 1, count + 2].filter((n) => n >= 1 && n <= 7);
  return shuffle(rng, pool).slice(0, 2);
}

export const countToFive: Grade1Generator = (rng, tier) => {
  const thing = pick(rng, COUNTABLE_THING_IDS);
  const count = randInt(rng, 1, 5);
  const options: ChoiceOption[] = [count, ...slipsAround(rng, count)].map((n) => ({
    id: String(n),
    label: { key: 'n', params: { n } },
    correct: n === count,
  }));
  const params = { thing: thingParam(thing) };
  return {
    skillId: 'g1-count-to-5',
    tier,
    story: { key: 'howMany', params },
    steps: [{ kind: 'choice', prompt: NO_PROMPT, options: shuffle(rng, options) }],
    work: [],
    scene: {
      kind: 'g1-things-to-count',
      thing,
      count,
      layout: tier === 1 ? 'rows' : 'strewn',
      ...(tier === 1 ? {} : { seed: randInt(rng, 1, 1_000_000) }),
    },
    hints: [[{ key: 'lookTouchEach', params }, { key: 'planLastNumber' }]],
  };
};
