// Which things go into a box, a bag or a row of an arithmetic word problem, and how
// many of a thing a box or a class holds.
import { NO_ANIMAL_NOUNS } from '../reasoning/reasoning-distractors';

/** Flowers stand in a vase and books on a shelf, so neither is packed into a box or a
 *  bag or lined up in rows. */
export const ROW_BOX_NOUNS: readonly string[] = NO_ANIMAL_NOUNS.filter(
  (noun) => noun !== 'i:flower' && noun !== 'i:book',
);

/** The most of a noun one box holds: balls go in a net, not a box, and more than 20
 *  cakes or 29 big fruit fill a crate ("thùng"). */
export const BOX_ITEM_MAX: Readonly<Record<string, number>> = {
  'i:ball': 0,
  'i:cake': 20,
  'i:apple': 29,
  'i:orange': 29,
  'i:mango': 29,
  'i:banana': 29,
};

/** A class of 24–40 pupils keeps about two of each writing thing a pupil; its books
 *  and notebooks run to 200. */
export const CLASS_ITEM_MAX: Readonly<Record<string, number>> = {
  'i:pencil': 70,
  'i:eraser': 70,
  'i:crayon': 70,
};

/** The nouns of `items` an owner keeps `held` of, below its own caps for some nouns. */
export const itemsWithin = (
  items: readonly string[],
  held: number,
  itemMax: Readonly<Record<string, number>> = {},
): readonly string[] => items.filter((noun) => held <= (itemMax[noun] ?? held));
