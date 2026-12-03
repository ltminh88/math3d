// Math plan Phase 7 (KNTT B46 / B60): compare a sum of places with a number
// (4 000 + 300 + 5 ☐ 4 350, T2+ of num-compare-10000) and pick every digit that
// makes a comparison true (52 ?17 > 52 817, T3 of num-compare-100000).
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { ref } from '../reasoning/reasoning-distractors';
import type { ChoiceOption } from '../reasoning/reasoning-types';
import { numberItem, signChoiceStep, swappedDigits } from './numbers-distractors';
import { GROUP_SEP } from './numbers-format';
import { digitsOf, fromDigits } from './numbers-ranges';
import { kindFor, pickNumber } from './place-value-generators';

/** The non-zero place terms of `n`, most significant first: 4305 → [4000, 300, 5]. */
const placeTerms = (n: number): number[] =>
  digitsOf(n)
    .map((d, i, ds) => d * 10 ** (ds.length - 1 - i))
    .filter((t) => t !== 0);

/** A zero digit swapped with the non-zero digit right after it: 4305 → 4350. */
function slidIntoZero(n: number): number | undefined {
  const ds = digitsOf(n);
  for (let i = 1; i + 1 < ds.length; i++)
    if (ds[i] === 0 && ds[i + 1] !== 0) {
      const out = [...ds];
      [out[i], out[i + 1]] = [ds[i + 1] as number, 0];
      return fromDigits(out);
    }
  return undefined;
}

/**
 * Compare with a sum (T2+): the sum of a 4-digit number's places against a near
 * trap — the digits read in the wrong place, two digits swapped, ±10 / ±100 /
 * ±1 000 — or, a quarter of the time, the number itself. T3 may list the terms
 * out of order (5 + 4 000 + 300).
 */
export function compareWithSum(rng: Rng, tier: SkillTier, skillId: string): PracticeItem {
  let n = pickNumber(rng, 4, kindFor(tier));
  while (placeTerms(n).length < 2) n = pickNumber(rng, 4, kindFor(tier));
  const terms = placeTerms(n);
  const shown = tier === 3 && rng() < 0.5 ? shuffle(rng, terms) : terms;
  const traps = [
    slidIntoZero(n),
    swappedDigits(n),
    ...[10, 100, 1000].flatMap((d) => [n + d, n - d]),
  ].filter((v): v is number => v !== undefined && v !== n && v >= 1000 && v <= 9999);
  const b = rng() < 0.25 || traps.length === 0 ? n : pick(rng, traps);
  return numberItem(skillId, tier, ref('compareSum', { expr: shown.join(' + '), b }), [
    signChoiceStep(rng, ref('askCompare'), n, b),
  ]);
}

/** Digits with one '?', grouped by three from the right: 52?17 → "52 ?17". */
function groupedWithGap(cells: readonly string[]): string {
  const groups: string[] = [];
  for (let i = cells.length; i > 0; i -= 3)
    groups.unshift(cells.slice(Math.max(0, i - 3), i).join(''));
  return groups.join(GROUP_SEP);
}

const holds = (a: number, sign: '>' | '<', b: number) => (sign === '>' ? a > b : a < b);

/**
 * Missing digit that makes a comparison true (T3): `a` shares `b`'s digits
 * before the gap, so the gap digit decides — against `b`'s own digit there the
 * rest of the number decides (the trap). Four digit chips, ascending, the
 * trap digit always among them; every chip that works is correct, at least one
 * works and at least one does not. A leading gap never offers 0.
 */
export function missingDigitCompare(rng: Rng, tier: SkillTier, skillId: string): PracticeItem {
  for (;;) {
    const b = pickNumber(rng, 5, 'plain');
    const bd = digitsOf(b);
    const at = randInt(rng, 0, 4);
    const tail = Array.from({ length: 4 - at }, () => randInt(rng, 0, 9));
    if (tail.length > 0 && fromDigits(tail) === fromDigits(bd.slice(at + 1))) continue;
    const sign = pick(rng, ['>', '<'] as const);
    const valueWith = (d: number) => fromDigits([...bd.slice(0, at), d, ...tail]);
    const works = (d: number) => holds(valueWith(d), sign, b);
    const domain = [1, 2, 3, 4, 5, 6, 7, 8, 9].concat(at === 0 ? [] : [0]);
    const trap = bd[at] as number;
    const chips = [
      trap,
      ...shuffle(
        rng,
        domain.filter((d) => d !== trap),
      ).slice(0, 3),
    ];
    if (chips.every(works) || !chips.some(works)) continue;
    chips.sort((x, y) => x - y);
    const options: ChoiceOption[] = chips.map((d, i) => ({
      id: `o${i}`,
      label: ref('num', { n: d }),
      correct: works(d),
      ...(works(d) ? {} : { misconception: d === trap ? 'near-miss' : 'wrong-sign' }),
    }));
    const cells = [...bd.slice(0, at).map(String), '?', ...tail.map(String)];
    return numberItem(
      skillId,
      tier,
      ref('missingDigitCompare', { a: groupedWithGap(cells), sign, b }),
      [{ kind: 'multi', prompt: ref('askAllDigits'), options }],
    );
  }
}
