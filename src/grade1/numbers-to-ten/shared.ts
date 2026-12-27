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

/** Two wrong numbers beside the answer, as a child slips: one out, or 6 for 9 and 9 for 6. */
export function slipsBeside(answer: number): readonly [number, number] {
  if (answer === 6) return [5, 9];
  if (answer === 9) return [6, 8];
  if (answer === 0) return [1, 2];
  if (answer === 10) return [9, 8];
  return [answer - 1, answer + 1];
}

/** Three number buttons, the right one among the slips, in no fixed place. */
export function numberChoices(rng: Rng, answer: number): ChoiceOption[] {
  const options: ChoiceOption[] = [answer, ...slipsBeside(answer)].map((n) => ({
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
