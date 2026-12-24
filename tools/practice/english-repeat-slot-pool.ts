// English slot pools (question-bank E2): which questions one round slot (skill +
// kind + unit + tier + variant) can make, so the meter can tell a forced in-run
// repeat from one the draw should have avoided. Two slots can share questions
// (letters and sounds of A–D both ask "dog → d"), so forced repeats come from a
// matching of the run's rounds to questions, not from pool sizes alone.
// Sampled; cached per slot.
import { englishItemFingerprint } from '../../src/english/engine/english-item-fingerprint';
import { generateItem } from '../../src/english/engine/item-generators';
import { mulberry32 } from '../../src/learning/seeded-rng';
import type { EnglishDrawInput } from './english-repeat-run-simulator';

/** Samples per slot: well above every small pool (the ones that force repeats). */
const POOL_SAMPLES = 400;
const POOL_SEED = 4242;

const cache = new Map<string, ReadonlySet<number>>();

export function slotKey({ planned, tier, unit }: EnglishDrawInput): string {
  return [
    planned.skillId,
    planned.kind,
    unit.id,
    tier,
    planned.pictureFill === true,
    planned.trueFalseLayout ?? '',
    planned.ownFallback?.skillId ?? '',
    planned.ownFallback?.kind ?? '',
    planned.extraKind ?? '',
  ].join('|');
}

/** Distinct fingerprints the slot made over `POOL_SAMPLES` draws. */
export function slotPool(input: EnglishDrawInput): ReadonlySet<number> {
  const key = slotKey(input);
  const known = cache.get(key);
  if (known !== undefined) return known;
  const { planned, tier, unit } = input;
  const rng = mulberry32(POOL_SEED);
  const fps = new Set<number>();
  for (let i = 0; i < POOL_SAMPLES; i++) {
    const own = planned.ownFallback ?? planned;
    const item = generateItem(own.skillId, own.kind, tier, unit, rng, {
      pictureFill: planned.ownFallback ? false : planned.pictureFill === true,
      trueFalseLayout: planned.trueFalseLayout,
      extraKind: planned.extraKind,
    });
    fps.add(englishItemFingerprint(item));
  }
  cache.set(key, fps);
  return fps;
}

/**
 * In-run repeats no draw can avoid: the run's rounds minus the most rounds that
 * can each get a different question (bipartite matching, Kuhn's augmenting paths).
 */
export function forcedInRunRepeats(slots: readonly EnglishDrawInput[]): number {
  const pools = slots.map((input) => [...slotPool(input)]);
  const owner = new Map<number, number>();
  const assign = (round: number, visited: Set<number>): boolean => {
    for (const fp of pools[round] ?? []) {
      if (visited.has(fp)) continue;
      visited.add(fp);
      const other = owner.get(fp);
      if (other === undefined || assign(other, visited)) {
        owner.set(fp, round);
        return true;
      }
    }
    return false;
  };
  let matched = 0;
  for (let round = 0; round < slots.length; round++) {
    if (assign(round, new Set())) matched += 1;
  }
  return slots.length - matched;
}
