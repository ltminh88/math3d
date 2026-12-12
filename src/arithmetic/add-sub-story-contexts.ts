// Picks who owns an add/sub story from its largest number: a named child
// holds at most 40 things, above that a collective from the owner table.
import { pick, type Rng } from '../learning/seeded-rng';
import { OWNER_CONTEXTS, type OwnerContext } from './add-sub-owner-table';

export type { OwnerContext } from './add-sub-owner-table';

/** What the story frame asks of its owner: `buys` for a frame that only
 *  makes sense for a buyer (buying more, wanting more in all), `compares`
 *  for the frame that sets two owners of a kind side by side. */
export type OwnerNeed = 'buys' | 'compares';

/** The owner for the largest number in a story, or null for a named child
 *  (at most 40 things — no draw, so small stories keep the draws they had). */
export function pickOwner(rng: Rng, max: number, need?: OwnerNeed): OwnerContext | null {
  if (max <= 40) return null;
  const fitting = OWNER_CONTEXTS.filter(
    (c) => max >= c.min && max <= c.max && (need === undefined || c[need]),
  );
  if (fitting.length === 0) throw new Error(`no owner for ${max}`);
  return pick(rng, fitting);
}
