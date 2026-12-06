import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { lookUnitForStage } from '../../content/look/look-units';
import { unitForStage } from '../../content/units';
import { ENGLISH_SKILL_IDS } from '../../english-skill-entries';
import { LOOK_SKILL_IDS } from '../../look-skill-ids';
import { generateItem } from '../item-generators';
import { kindsForSkill } from '../kinds-for-skill';

/** FNV-1a over the JSON of every item, so any change to a plain fill shows as a new digest. */
function digest(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16);
}

const fillSkills = [...ENGLISH_SKILL_IDS, ...LOOK_SKILL_IDS].filter((id) =>
  kindsForSkill(id).includes('fill-pattern'),
);

describe('plain fill-pattern items (golden)', () => {
  it('stay byte-identical for every fill skill, tier and seed', () => {
    const items: unknown[] = [];
    for (const skillId of fillSkills) {
      const unit = skillId.startsWith('en-look-') ? lookUnitForStage(1) : unitForStage(1);
      for (const tier of [1, 2, 3] as SkillTier[]) {
        for (let seed = 1; seed <= 20; seed++) {
          items.push(generateItem(skillId, 'fill-pattern', tier, unit, mulberry32(seed)));
        }
      }
    }
    expect(items).toHaveLength(fillSkills.length * 60);
    expect(digest(JSON.stringify(items))).toBe('8bc29f7e'); // E4 PR a (R318+R320): gender-swapped jobs, U5 plural, Starter age questions
  });
});
