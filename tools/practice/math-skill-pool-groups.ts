// Math pool groups for the last-run overlap report (no-repeat plan, phase 01):
// which pool a math signature draws from, and how big a skill + tier pool is.
import type { SkillTier } from '../../src/learning/skill-tiers';
import { countSkill } from './pool-counting';
import { REPEAT_SEED } from './repeat-metrics';

/** Pools at or past this many distinct items never force an overlap here. */
export const POOL_STOP = 100;

/** Pool group of a math signature: the table facts of one op, else skill + tier. */
export function mathGroupOf(signature: string): string {
  const [head = '', tier = ''] = signature.split('|');
  if (head.includes(':')) return `${head.split(':')[0]} facts`;
  return `${head}|${tier}`;
}

const skillPools = new Map<string, number>();

/** Distinct items of a `skill|tN` group in 2000 draws, stopping at POOL_STOP. */
export function skillPool(group: string): number {
  const known = skillPools.get(group);
  if (known !== undefined) return known;
  const [skill = '', tier = 't1'] = group.split('|');
  const opts = { draws: 2000, trials: 0, seed: REPEAT_SEED, stopAt: POOL_STOP };
  const n = countSkill(skill, Number(tier.slice(1)) as SkillTier, opts).distinct;
  skillPools.set(group, n);
  return n;
}
