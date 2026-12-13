// Picks who owns an add/sub story from its numbers: a named child holds at
// most 40 things, above that a collective from the owner table — one whose
// range covers the largest number, that would really hold every amount the
// story says it has (a library has hundreds of books, not twelve) and that
// deals in amounts its size (a library does not lend 2 books, two libraries
// are not 2 books apart).
import { pick, type Rng } from '../learning/seeded-rng';
import { nounsWithinCap } from '../reasoning/child-noun-caps';
import { NO_ANIMAL_NOUNS, pickName } from '../reasoning/reasoning-distractors';
import { OWNER_CONTEXTS, type OwnerContext } from './add-sub-owner-table';
import { itemsWithin } from './word-problem-noun-pools';

export type { OwnerContext } from './add-sub-owner-table';

/** What the story frame asks of its owner: `buys` for a frame that only
 *  makes sense for a buyer (buying more, wanting more in all), `compares`
 *  for the frame that sets two owners of a kind side by side. */
export type OwnerNeed = 'buys' | 'compares';

/** The numbers of a story that decide its owner: the largest one, the
 *  smallest amount the story says the owner has, and the smallest amount it
 *  moves (buys, sells, lends, …), keeps at the end or differs by from a
 *  second owner. */
export interface StorySpan {
  readonly max: number;
  readonly holding: number;
  readonly moved?: number;
}

const REDRAWS = 200;

/** The least a collective moves, keeps or differs by: a tenth of the least it
 *  holds, never under 10. */
const floorOf = (owner: OwnerContext): number => Math.max(10, Math.ceil(owner.min / 10));

const fitting = (
  { max, holding, moved = Number.POSITIVE_INFINITY }: StorySpan,
  need?: OwnerNeed,
): readonly OwnerContext[] =>
  OWNER_CONTEXTS.filter(
    (c) =>
      holding >= c.min && max <= c.max && moved >= floorOf(c) && (need === undefined || c[need]),
  );

/** Whether a named child or some collective can own a story of this span. */
export const hasOwner = (span: StorySpan, need?: OwnerNeed): boolean =>
  span.max <= 40 || fitting(span, need).length > 0;

/** Draws numbers until some owner can own their story. The redraws come from
 *  the same rng, so a seed still gives one story. */
export function drawOwned<T>(draw: () => T, span: (drawn: T) => StorySpan, need?: OwnerNeed): T {
  let drawn = draw();
  for (let t = 0; t < REDRAWS && !hasOwner(span(drawn), need); t++) drawn = draw();
  return drawn;
}

/** The owner of a story, or null for a named child (at most 40 things — no
 *  draw, so small stories keep the draws they had). */
export function pickOwner(rng: Rng, span: StorySpan, need?: OwnerNeed): OwnerContext | null {
  if (span.max <= 40) return null;
  const owners = fitting(span, need);
  // The redraws ran out: the largest number alone still names an owner, so
  // the child gets a story rather than an error.
  return pick(
    rng,
    owners.length > 0 ? owners : fitting({ max: span.max, holding: span.max }, need),
  );
}

/** A thing one named child may hold `max` of: no live animal, and no more cakes,
 *  balls or big fruit than a child carries. */
export const childNoun = (rng: Rng, max: number): string =>
  pick(rng, nounsWithinCap(NO_ANIMAL_NOUNS, max));

/** A thing `owner` keeps `max` of. */
export const ownerNoun = (rng: Rng, owner: OwnerContext, max: number): string =>
  pick(rng, itemsWithin(owner.items, max, owner.itemMax));

/** The owner and item for a story of this span. A named child (null owner)
 *  keeps a personal noun; a collective owns its own nouns. The story names
 *  the owner at the start of a sentence; the asks use the mid-sentence form
 *  ("Hỏi trường có…"). */
export function ownerFor(
  rng: Rng,
  span: StorySpan,
  need?: OwnerNeed,
): { ctx: OwnerContext | null; name: string; nameMid: string; item: string } {
  const ctx = pickOwner(rng, span, need);
  if (ctx === null) {
    const name = pickName(rng);
    return { ctx, name, nameMid: name, item: childNoun(rng, span.max) };
  }
  return { ctx, name: ctx.name, nameMid: ctx.nameMid, item: ownerNoun(rng, ctx, span.max) };
}

/** A pair that some owner can own, with that owner. `span` names the largest
 *  number of the story and the smallest amount the owner is said to have. */
export function ownedPair(
  rng: Rng,
  pickPair: () => [number, number],
  span: (a: number, b: number) => StorySpan,
  need?: OwnerNeed,
) {
  const [a, b] = drawOwned(pickPair, (pair) => span(...pair), need);
  return { a, b, ...ownerFor(rng, span(a, b), need) };
}
