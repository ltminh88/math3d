// M4 object variety (review N1): across 2000 draws of a length skill × tier,
// no single object names more than MAX_SHARE of the story objects — the long
// flexible things (thread, rope, yarn, ribbon) fit almost any length, so they
// must not crowd out the rest.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { lengthItemForSkill } from './length-item-for-skill';

const MAX_SHARE = 0.35;
const SEEDS = 2000;
const SKILLS = [
  'meas-len-ladder',
  'meas-len-convert',
  'meas-len-convert-far',
  'meas-len-compare',
  'meas-len-order',
  'meas-len-choose-unit',
  'meas-len-mixed',
];

/** Object keys a story names (`item`, or the three `x`/`y`/`z` of an order story). */
function namedObjects(params: Record<string, unknown>): string[] {
  return ['item', 'x', 'y', 'z']
    .map((k) => params[k])
    .filter((v): v is string => typeof v === 'string' && v.startsWith('i:'));
}

describe('M4 length object variety', () => {
  for (const skillId of SKILLS)
    for (const tier of [1, 2, 3] as SkillTier[])
      it(`${skillId} tier ${tier}: no object above ${MAX_SHARE * 100}%`, () => {
        const counts = new Map<string, number>();
        let total = 0;
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = lengthItemForSkill(skillId, mulberry32(seed), tier);
          for (const obj of namedObjects(item.story.params ?? {})) {
            counts.set(obj, (counts.get(obj) ?? 0) + 1);
            total++;
          }
        }
        expect(total, `${skillId} t${tier} names objects`).toBeGreaterThan(0);
        const [top, n] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? ['', 0];
        expect(n / total, `${skillId} t${tier}: ${top}`).toBeLessThanOrEqual(MAX_SHARE);
      });
});
