// Large add/sub column pairs (Math plan Phase 1, extracted in Phase 3 so the
// missing-digit-column form can reuse the same pair sampling): a pair for the
// column form whose layout stays within the skill's columns (4 for 10 000,
// 5 for 100 000) — a result of exactly 10 000 / 100 000 would need one
// column more. Same tier distribution as the calc form.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { pickAddPair, pickSubPair } from './add-sub-pair-pickers';
import { RANGE_100000 } from './arithmetic-ranges';

/** Column counts of a pair and its result (operands and result, digits). */
const columnCount = (a: number, b: number, result: number): number =>
  Math.max(String(a).length, String(b).length, String(result).length);

/** One valid column pair per skill and tier when sampling misses. */
const COLUMN_FALLBACK: Readonly<Record<string, Record<SkillTier, [number, number]>>> = {
  'add-4digit': { 1: [1000, 1000], 2: [1500, 1500], 3: [4567, 3789] },
  'sub-4digit': { 1: [8765, 2341], 2: [4567, 1238], 3: [9876, 137] },
  'add-5digit': { 1: [10000, 10000], 2: [15000, 15000], 3: [45678, 37890] },
  'sub-5digit': { 1: [87654, 23412], 2: [45678, 12349], 3: [98765, 137] },
};

export function largeColumnPair(
  rng: Rng,
  tier: SkillTier,
  skillId: string,
  maxSum: number,
  op: 'add' | 'sub',
): { a: number; b: number } {
  const n = maxSum >= RANGE_100000 ? 5 : 4;
  for (let t = 0; t < 500; t++) {
    const [a, b] = op === 'add' ? pickAddPair(rng, maxSum, tier) : pickSubPair(rng, maxSum, tier);
    const result = op === 'add' ? a + b : a - b;
    if (columnCount(a, b, result) <= n) return { a, b };
  }
  const fallback = COLUMN_FALLBACK[skillId]?.[tier] ?? [1000, 1000];
  return { a: fallback[0], b: fallback[1] };
}
