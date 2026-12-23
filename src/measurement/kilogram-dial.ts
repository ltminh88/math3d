// The dial of a kilogram scale (pure): one tick for every kilogram from 0 to `max`. The questions,
// the drawing and the wrong-answer sentences all ask here which ticks carry a number, so they
// cannot disagree about what the child sees.
import type { SceneBody } from '../geometry/geo-scene-types';

export type KilogramDial = NonNullable<Extract<SceneBody, { kind: 'balance' }>['dial']>;

/** Up to ten kilograms every tick has its number; a bigger dial only has room for every fifth. */
export const numbersEvery = (max: number): number => (max <= 10 ? 1 : 5);

/** The printed numbers on both sides of a needle between two of them; none when it is on one. */
export function printedBeside({ kg, max }: KilogramDial): readonly number[] {
  const every = numbersEvery(max);
  if (kg % every === 0) return [];
  const before = kg - (kg % every);
  return [before, before + every];
}
