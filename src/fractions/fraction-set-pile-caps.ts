// Pile-size caps for the fraction word stories: how much one child can
// plausibly hold, share, give away or pack, folded down with no extra draw
// so the other stories keep the amounts they had.

/** Big fruit one child holds at most 20 of. */
const BIG_FRUIT = new Set(['i:apple', 'i:orange', 'i:banana', 'i:mango']);

/** The share `part` of a set split into `n` parts, folded down until the
 *  whole pile is a size one child could really have in that story. */
export function capPilePart(ctx: string, item: string, part: number, n: number): number {
  // One child holds at most 20 big fruit to share or give away.
  if ((ctx === 'share' || ctx === 'give') && BIG_FRUIT.has(item))
    while (part * n > 20 && part > 2) part -= 1;
  // Nobody packs a pile of more than 10 cakes into a box.
  if (ctx === 'pack' && item === 'i:cake') while (part * n > 10 && part > 1) part -= 1;
  return part;
}
