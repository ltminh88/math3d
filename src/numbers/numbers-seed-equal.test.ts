// Seed-equal guard (Math plan Phase 7): splitting the number generator files must
// not move a single draw. Each skill's items for tiers 1–3 and seeds 0–199 are
// hashed; the pins were measured on main before the split. A skill that gains a
// form (one pickForm draw) changes its pin in the same commit, on purpose.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { NUMBER_SKILLS, numberItemForSkill } from './number-item-for-skill';

function digest(skillId: string): string {
  let h = 0x811c9dc5;
  for (const tier of [1, 2, 3] as SkillTier[])
    for (let seed = 0; seed < 200; seed++) {
      const text = JSON.stringify(numberItemForSkill(skillId, mulberry32(seed), tier));
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    }
  return (h >>> 0).toString(16).padStart(8, '0');
}

const PINS: Readonly<Record<string, string>> = {
  'num-read-write-1000': 'cfc5a46f',
  'num-place-value-1000': '2ce632e7',
  'num-neighbors-1000': '5ad0b1c9',
  'num-compare-1000': 'a424b4ef',
  'num-order-1000': 'a2112b76',
  'num-sequence-1000': '304d3b1c',
  'num-read-write-10000': 'eb78c40a',
  'num-place-value-10000': 'ab4e6332',
  'num-compare-10000': 'b06fab65',
  'num-order-10000': '189a9a6d',
  'num-read-write-100000': '72733d54',
  'num-expand-100000': 'dca17c18',
  'num-compare-100000': '57015f86',
  'num-order-100000': '04feb34a',
  'round-tens': 'a7b50bf7',
  'round-hundreds': '818093fa',
  'round-thousands': 'a4d47359',
  'round-ten-thousands': '5589ea56',
  'round-which-place': '27ad9a6c',
  'roman-to-number': '13d724c2',
  'number-to-roman': '6c2b0c49',
  'roman-sequence': 'b203b136',
};

describe('numbers seed-equal', () => {
  it('pins every number skill', () => {
    expect(Object.keys(PINS).sort()).toEqual([...NUMBER_SKILLS].sort());
  });

  for (const skillId of NUMBER_SKILLS)
    it(`${skillId}: same seed, same items`, () => {
      expect(digest(skillId)).toBe(PINS[skillId]);
    });
});
