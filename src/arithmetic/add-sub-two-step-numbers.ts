// The numbers of a two-step add/sub story: it has a, gets b more, then gets c
// more or gives c away. No number is below the skill's smallest operand. A
// tier-2 story never regroups, so its digits are built place by place: the
// digits of a, b (and c) add up to at most 9 at every place, and c never
// takes more at a place than a + b holds there. A tier-3 story is drawn freely
// and kept when it regroups at least once.
import { type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { RANGE_1000, RANGE_10000, RANGE_100000 } from './arithmetic-ranges';
import { countAddCarries, countSubBorrows } from './carry-count';

export interface Triple {
  readonly a: number;
  readonly b: number;
  readonly c: number;
}

const minOperandOf = (maxSum: number): number =>
  maxSum >= RANGE_100000 ? 10000 : maxSum >= RANGE_10000 ? 1000 : 10;

/** The least digit a number has at `place` (1 at its leading place), or null
 *  above its leading place, where it has no digit. */
const lowAt = (top: number, place: number): number | null =>
  place > top ? null : place === top ? 1 : 0;

/** Digits at least their lows that sum to at most 9, every such choice
 *  equally likely: the room above the lows is cut at random points into one
 *  share per digit and a share left unused. */
function sharesWithin9(rng: Rng, lows: readonly number[]): number[] {
  const room = 9 - lows.reduce((sum, low) => sum + low, 0);
  const slots = Array.from({ length: room + lows.length }, (_, i) => i);
  for (let i = 0; i < lows.length; i++) {
    const j = randInt(rng, i, slots.length - 1);
    [slots[i], slots[j]] = [slots[j] ?? 0, slots[i] ?? 0];
  }
  const cuts = slots.slice(0, lows.length).sort((x, y) => x - y);
  return lows.map((low, i) => low + (cuts[i] ?? 0) - (i === 0 ? 0 : (cuts[i - 1] ?? 0) + 1));
}

/** One place's digits of the numbers with these lows (0 where a number has none). */
function placeDigits(rng: Rng, lows: readonly (number | null)[]): number[] {
  const shares = sharesWithin9(
    rng,
    lows.filter((low): low is number => low !== null),
  );
  let next = 0;
  return lows.map((low) => (low === null ? 0 : (shares[next++] ?? 0)));
}

/** A triple whose two steps never regroup. */
export function flatTriple(rng: Rng, isAdd: boolean, maxSum: number): Triple {
  // A number's leading place is the length of a random operand, so short
  // and long operands come as often as they did in free draws.
  const top = (): number => String(randInt(rng, minOperandOf(maxSum), maxSum - 1)).length - 1;
  const ta = top();
  const tb = top();
  // What is given away is as long as what there is after getting more.
  const tc = isAdd ? top() : Math.max(ta, tb);
  const triple = { a: 0, b: 0, c: 0 };
  for (let place = 0, unit = 1; unit < maxSum; place++, unit *= 10) {
    const lowC = lowAt(tc, place);
    const [x = 0, y = 0, z = 0] = isAdd
      ? placeDigits(rng, [lowAt(ta, place), lowAt(tb, place), lowC])
      : placeDigits(rng, [lowAt(ta, place), lowAt(tb, place)]);
    triple.a += x * unit;
    triple.b += y * unit;
    triple.c += (isAdd || lowC === null ? z : randInt(rng, lowC, x + y)) * unit;
  }
  return triple;
}

/** A free draw kept when one of its steps regroups, or null. */
export function regroupTriple(rng: Rng, isAdd: boolean, maxSum: number): Triple | null {
  const min = minOperandOf(maxSum);
  const a = randInt(rng, min, maxSum - 20);
  if (maxSum - a - 10 < min) return null;
  const b = randInt(rng, min, maxSum - a - 10);
  const first = a + b;
  if (first > maxSum - min) return null;
  const c = isAdd ? randInt(rng, min, maxSum - first) : randInt(rng, min, first);
  const regroups =
    countAddCarries(a, b) + (isAdd ? countAddCarries(first, c) : countSubBorrows(first, c));
  return regroups >= 1 ? { a, b, c } : null;
}

/** The last resort when no draw fits: in the skill's range, with the tier's
 *  regroups, and amounts that a collective of that size holds and moves. */
const LAST_RESORT: Readonly<Record<number, { readonly flat: Triple; readonly regroup: Triple }>> = {
  [RANGE_1000]: { flat: { a: 320, b: 150, c: 210 }, regroup: { a: 345, b: 165, c: 230 } },
  [RANGE_10000]: { flat: { a: 3200, b: 1500, c: 2100 }, regroup: { a: 3450, b: 1650, c: 2300 } },
  [RANGE_100000]: {
    flat: { a: 32000, b: 15000, c: 21000 },
    regroup: { a: 34500, b: 16500, c: 23000 },
  },
};

export function lastResortTriple(maxSum: number, tier: SkillTier): Triple {
  const row = LAST_RESORT[maxSum];
  if (!row) throw new Error(`no two-step story numbers up to ${maxSum}`);
  return tier === 3 ? row.regroup : row.flat;
}
