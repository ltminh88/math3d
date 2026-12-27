// What the questions of block 1 share: a thing to count, and wrong answers that are a child's
// own slips — one missed, one counted twice, 6 read as 9.
import { pick, type Rng, shuffle } from '../../learning/seeded-rng';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { COUNTABLE_THING_IDS, type CountableThingId, thingParam } from '../countable-things';
import type { Grade1StepHints } from '../grade1-item';

export const pickThing = (rng: Rng): CountableThingId => pick(rng, COUNTABLE_THING_IDS);

export const thingParams = (thing: CountableThingId): { thing: string } => ({
  thing: thingParam(thing),
});

/** Two wrong numbers drawn from beside the answer, so it is not always the middle button. */
export function slipsBeside(rng: Rng, answer: number, most = 10): readonly [number, number] {
  const pool = [
    answer - 2,
    answer - 1,
    answer + 1,
    answer + 2,
    answer === 6 ? 9 : answer === 9 ? 6 : -1,
  ].filter((n, i, all) => n >= 0 && n <= most && all.indexOf(n) === i);
  const drawn = shuffle(rng, pool);
  return [drawn[0] as number, drawn[1] as number];
}

/** Three number buttons, the right one among the slips, in no fixed place. */
export function numberChoices(rng: Rng, answer: number, most = 10): ChoiceOption[] {
  const options: ChoiceOption[] = [answer, ...slipsBeside(rng, answer, most)].map((n) => ({
    id: String(n),
    label: { key: 'n', params: { n } },
    correct: n === answer,
  }));
  return shuffle(rng, options);
}

/** Touch each thing and count out loud: the counting hints of the first stages. */
export const countingHints = (thing: CountableThingId): Grade1StepHints => [
  { key: 'lookTouchEach', params: thingParams(thing) },
  { key: 'planLastNumber' },
];
