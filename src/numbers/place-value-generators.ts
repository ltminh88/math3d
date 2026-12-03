// KNTT B1 / B45: place value of numbers to 1 000 / 10 000, and the number picker every
// numbers generator shares. Tiers raise the traps (zero digits, the tricky "mốt / tư / lăm"
// readings), never the size. Tier 1 is scene-free; from tier 2 the place-value items carry
// their picture as plain data. Reading/writing and the 1 000 neighbours/sequences were
// split out (Math plan Phase 7), seed-equal.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import { expandedChoiceStep, numberItem, placeValueScene } from './numbers-distractors';
import {
  digitAt,
  digitsOf,
  fromDigits,
  PLACES_OF_RANGE,
  RANGE_1000,
  RANGE_10000,
} from './numbers-ranges';
import type { PlaceName } from './numbers-scene-types';

type NumKind = 'noZero' | 'hasZero' | 'tricky' | 'plain';

/** A number with `digits` digits of the requested kind (leading digit never zero). */
export function pickNumber(rng: Rng, digits: 3 | 4 | 5, kind: NumKind): number {
  const ds: number[] = [randInt(rng, 1, 9)];
  if (kind === 'noZero') {
    for (let i = 1; i < digits; i++) ds.push(randInt(rng, 1, 9));
  } else if (kind === 'hasZero') {
    const zeroAt = randInt(rng, 1, digits - 1);
    for (let i = 1; i < digits; i++) ds.push(i === zeroAt ? 0 : randInt(rng, 1, 9));
    if (rng() < 0.2) ds[randInt(rng, 1, digits - 1)] = 0;
  } else if (kind === 'tricky') {
    for (let i = 1; i < digits - 2; i++) ds.push(randInt(rng, 0, 9));
    // Weighted by pool size (24 vs 1 tens/ones combos) so the tricky readings cover
    // uniformly instead of drilling "mười lăm" on 40% of draws.
    if (rng() < 0.96) {
      ds.push(randInt(rng, 2, 9));
      ds.push(pick(rng, [1, 4, 5]));
    } else {
      ds.push(1);
      ds.push(5);
    }
  } else {
    for (let i = 1; i < digits; i++) ds.push(randInt(rng, 0, 9));
  }
  return fromDigits(ds);
}

/** T1 no zero, T2 a zero digit, T3 the tricky readings. */
export const kindFor = (tier: SkillTier): NumKind =>
  tier === 1 ? 'noZero' : tier === 2 ? 'hasZero' : 'tricky';

/** Place value for one range: match the parts, name the digit at a place, expand (T3). */
const makePlaceValue =
  (skillId: string, digits: 3 | 4 | 5, range: number) =>
  (rng: Rng, tier: SkillTier): PracticeItem => {
    const n = pickNumber(rng, digits, kindFor(tier));
    const scene = tier === 1 ? undefined : placeValueScene(n, range);
    const form =
      tier === 3
        ? pick(rng, ['matchParts', 'digitAtPlace', 'expandSum'] as const)
        : pick(rng, ['matchParts', 'digitAtPlace'] as const);
    if (form === 'matchParts') {
      const ds = digitsOf(n);
      const at = (i: number): number => {
        const d = ds[i];
        if (d === undefined) throw new Error(`no digit ${i} in ${n}`);
        return d;
      };
      const params: Record<string, number> =
        digits === 3
          ? { a: at(0), b: at(1), c: at(2) }
          : digits === 4
            ? { a: at(0), b: at(1), c: at(2), d: at(3) }
            : { a: at(0), b: at(1), c: at(2), d: at(3), e: at(4) };
      return numberItem(
        skillId,
        tier,
        ref(`matchParts${digits}`, params),
        [numberStep(ref('askWrite'), n)],
        scene,
      );
    }
    if (form === 'digitAtPlace') {
      const place = pick(rng, PLACES_OF_RANGE[range] ?? []) as PlaceName;
      return numberItem(
        skillId,
        tier,
        ref('digitAtPlace', { n, place: `i:${place}` }),
        [numberStep(ref('askDigit'), digitAt(n, place))],
        scene,
      );
    }
    return numberItem(
      skillId,
      tier,
      ref('expandSum', { n }),
      [expandedChoiceStep(rng, ref('askExpanded'), n, range)],
      scene,
    );
  };

export const numPlaceValue1000 = makePlaceValue('num-place-value-1000', 3, RANGE_1000);
export const numPlaceValue10000 = makePlaceValue('num-place-value-10000', 4, RANGE_10000);
