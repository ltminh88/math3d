// Story owners for add/sub word problems (PR B): pick the owner by the
// largest number in the story — a named child holds at most 40 things, above
// that a collective from the owner table owns it.
import { pick, type Rng } from '../learning/seeded-rng';
import { OWNER_CONTEXTS, type OwnerContext } from './add-sub-owner-table';

export type { OwnerContext } from './add-sub-owner-table';

/** The owner for the largest number in a story, or null for a named child
 *  (at most 40 things — no draw, so small stories keep the draws they had).
 *  `buysOnly` keeps only owners that buy (a bar model always buys more). */
export function pickOwner(rng: Rng, max: number, buysOnly = false): OwnerContext | null {
  if (max <= 40) return null;
  const fitting = OWNER_CONTEXTS.filter(
    (c) => max >= c.min && max <= c.max && (!buysOnly || c.buys),
  );
  if (fitting.length === 0) throw new Error(`no owner for ${max}`);
  return pick(rng, fitting);
}
