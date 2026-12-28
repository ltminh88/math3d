// Which things a comparison of lengths lays side by side, and what it asks about them. First two
// things, clearly apart or just as long as each other; later three, the longest or shortest of
// them, the one as long as A, and a short thick thing beside a long thin one.
import { pick, type Rng, randInt, shuffle } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { LENGTH_THING_IDS, type LengthThingId, lengthsOf } from './length-things';

export type CompareAsk = 'Longer' | 'Shorter' | 'Longest' | 'Shortest' | 'EqualToFirst';

export interface CompareAsked {
  readonly things: readonly LengthThingId[];
  readonly lengths: readonly number[];
  readonly ask: CompareAsk;
  readonly builds?: readonly ('thick' | 'thin' | undefined)[];
}

const apart = (a: number, b: number, least: number): boolean =>
  Math.max(a, b) / Math.min(a, b) >= least;

/** Three lengths in a row, each clearly past the one before; null when the thing cannot. */
function threeApart(rng: Rng, thing: LengthThingId, least: number): readonly number[] | null {
  const lengths = lengthsOf(thing);
  const triples = lengths.flatMap((a) =>
    lengths.flatMap((b) =>
      lengths
        .filter((c) => apart(a, b, least) && apart(b, c, least) && a < b && b < c)
        .map((c) => [a, b, c] as const),
    ),
  );
  return triples.length ? pick(rng, triples) : null;
}

const pairApart = (
  rng: Rng,
  things: readonly [LengthThingId, LengthThingId],
  least: number,
  most = 99,
): readonly [number, number] => {
  for (let tries = 0; tries < 200; tries++) {
    const lengths: readonly [number, number] = [
      pick(rng, lengthsOf(things[0])),
      pick(rng, lengthsOf(things[1])),
    ];
    const ratio = Math.max(...lengths) / Math.min(...lengths);
    if (ratio >= least && ratio < most) return lengths;
  }
  throw new Error('longer-shorter: no pair apart');
};

const twoThings = (rng: Rng, same: boolean): readonly [LengthThingId, LengthThingId] => {
  const first = pick(rng, LENGTH_THING_IDS);
  return [
    first,
    same
      ? first
      : pick(
          rng,
          LENGTH_THING_IDS.filter((t) => t !== first),
        ),
  ];
};

function firstTier(rng: Rng): CompareAsked {
  const form = pick(rng, [
    'sameApart',
    'diffApart',
    'sameApart',
    'diffApart',
    'sameEqual',
    'diffEqual',
  ] as const);
  const ask = pick(rng, ['Longer', 'Shorter'] as const);
  if (form.endsWith('Equal')) {
    if (form === 'sameEqual') {
      const thing = pick(rng, LENGTH_THING_IDS);
      const length = pick(rng, lengthsOf(thing));
      return { things: [thing, thing], lengths: [length, length], ask };
    }
    const length = randInt(rng, 3, 15);
    const can = LENGTH_THING_IDS.filter((t) => lengthsOf(t).includes(length));
    return { things: shuffle(rng, can).slice(0, 2), lengths: [length, length], ask };
  }
  const things = twoThings(rng, form === 'sameApart');
  return { things, lengths: pairApart(rng, things, 1.25), ask };
}

function threeExtreme(rng: Rng, same: boolean, least: number): CompareAsked {
  const ask = pick(rng, ['Longest', 'Shortest'] as const);
  for (let tries = 0; tries < 200; tries++) {
    if (same) {
      const thing = pick(rng, LENGTH_THING_IDS);
      const lengths = threeApart(rng, thing, least);
      if (lengths) return { things: [thing, thing, thing], lengths: shuffle(rng, lengths), ask };
    } else {
      const things = shuffle(rng, LENGTH_THING_IDS).slice(0, 3);
      const lengths = things.map((thing) => pick(rng, lengthsOf(thing)));
      const sorted = [...lengths].sort((a, b) => a - b);
      if (
        apart(sorted[0] as number, sorted[1] as number, least) &&
        apart(sorted[1] as number, sorted[2] as number, least)
      )
        return { things, lengths, ask };
    }
  }
  throw new Error('longer-shorter: no three apart');
}

function threeEqual(rng: Rng, same: boolean, least: number): CompareAsked {
  for (let tries = 0; tries < 400; tries++) {
    const things = same
      ? (() => {
          const thing = pick(rng, LENGTH_THING_IDS);
          return [thing, thing, thing] as const;
        })()
      : shuffle(rng, LENGTH_THING_IDS).slice(0, 3);
    const first = pick(rng, lengthsOf(things[0] as LengthThingId));
    const other = pick(rng, lengthsOf(things[2] as LengthThingId));
    if (!lengthsOf(things[1] as LengthThingId).includes(first)) continue;
    if (!apart(first, other, least)) continue;
    // The one as long as A stands second or third, never always in the same place.
    const lengths = rng() < 0.5 ? [first, first, other] : [first, other, first];
    const placed = lengths[1] === first ? things : [things[0], things[2], things[1]];
    if (lengths.every((length, i) => lengthsOf(placed[i] as LengthThingId).includes(length)))
      return { things: placed, lengths, ask: 'EqualToFirst' };
  }
  throw new Error('longer-shorter: no equal to A');
}

function laterTier(rng: Rng, tier: SkillTier): CompareAsked {
  const least = tier === 2 ? 1.18 : 1.12;
  const form = pick(rng, [
    'threeSame',
    'threeDiff',
    'threeSame',
    'threeDiff',
    'equalSame',
    'equalDiff',
    'trap',
    'trap',
    'close',
    'close',
  ] as const);
  if (form === 'threeSame') return threeExtreme(rng, true, least);
  if (form === 'threeDiff') return threeExtreme(rng, false, least);
  if (form === 'equalSame') return threeEqual(rng, true, least);
  if (form === 'equalDiff') return threeEqual(rng, false, least);
  // Thick or thin says nothing about long: the thick one is the shorter, the longer or just as long.
  const alike = form === 'trap' && rng() < 1 / 3;
  let things = twoThings(rng, rng() < 0.5);
  let lengths: readonly [number, number] | null = null;
  for (let tries = 0; tries < 50 && !lengths; tries++) {
    things = twoThings(rng, rng() < 0.5);
    if (alike) {
      const both = lengthsOf(things[0]).filter((length) => lengthsOf(things[1]).includes(length));
      if (both.length === 0) continue;
      const length = pick(rng, both);
      lengths = [length, length];
      continue;
    }
    try {
      lengths = pairApart(rng, things, least, form === 'close' ? 1.25 : 99);
    } catch {
      lengths = null;
    }
  }
  if (!lengths) throw new Error('longer-shorter: no close pair');
  const ask = pick(rng, ['Longer', 'Shorter'] as const);
  if (form === 'close') return { things, lengths, ask };
  const shortAt = lengths.indexOf(Math.min(...lengths));
  const thickAt = rng() < (alike ? 0.5 : 0.65) ? shortAt : 1 - shortAt;
  return {
    things,
    lengths,
    ask,
    builds: lengths.map((_, i) => (i === thickAt ? 'thick' : 'thin')),
  };
}

/** The things, lengths and question of one comparison, before colours and buttons. */
export const askedCompare = (rng: Rng, tier: SkillTier): CompareAsked =>
  tier === 1 ? firstTier(rng) : laterTier(rng, tier);
