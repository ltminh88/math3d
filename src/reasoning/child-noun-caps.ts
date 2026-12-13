// How many of one thing a named child (6–8 years old) holds, makes, receives or ends with in
// a story. One cap for every noun let a child own 40 cakes or 40 balls; a child carries 40
// marbles, but a bag of 40 mangoes weighs about 12 kg and 40 cakes feed a whole class.
import { CHILD_MAX } from './reasoning-ranges';

/** Big fruit: a child carries about 20, but picks up to 40 in the family garden. */
export const BIG_FRUIT: readonly string[] = ['i:apple', 'i:orange', 'i:mango', 'i:banana'];

/** Nouns whose cap is below CHILD_MAX (small things, books and flowers keep CHILD_MAX). */
const CAPS: Readonly<Record<string, number>> = {
  'i:apple': 20,
  'i:orange': 20,
  'i:mango': 20,
  'i:banana': 20,
  'i:cake': 10,
  'i:ball': 10,
  // A child owns, gives or packs no live animal in a story.
  'i:fish': 0,
  'i:chicken': 0,
};

/** The most of `noun` one child holds; `harvest` is a picking frame ("hái được"). */
export function childCap(noun: string, harvest = false): number {
  if (harvest && BIG_FRUIT.includes(noun)) return CHILD_MAX;
  return CAPS[noun] ?? CHILD_MAX;
}

/** The nouns of `pool` that one child may hold `held` of. */
export const nounsWithinCap = (
  pool: readonly string[],
  held: number,
  harvest = false,
): readonly string[] => pool.filter((noun) => childCap(noun, harvest) >= held);

/** The largest cap in `pool`: the most any story of that frame gives one child. */
export const poolCap = (pool: readonly string[], harvest = false): number =>
  Math.max(...pool.map((noun) => childCap(noun, harvest)));
