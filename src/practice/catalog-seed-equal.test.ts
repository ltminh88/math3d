// Seed-equal guard for every family but arithmetic (pinned in
// arithmetic-seed-equal.test.ts) and English: each skill's items for tiers 1–3 and
// seeds 0–99 are hashed and compared with the pins measured before Math plan Phase 9.
// Only a skill that gains a form may move, and its pin changes in the same commit.
import { describe, expect, it } from 'vitest';
import { ARITHMETIC_SKILLS } from '../arithmetic/arithmetic-item-for-skill';
import { mulberry32 } from '../learning/seeded-rng';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import { CATALOG_SEED_PINS } from './catalog-seed-pins';
import { itemForSkill } from './item-for-skill';

function digest(skillId: string): string {
  let h = 0x811c9dc5;
  for (const tier of [1, 2, 3] as SkillTier[])
    for (let seed = 0; seed < 100; seed++) {
      const text = JSON.stringify(itemForSkill(skillId, mulberry32(seed), tier));
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    }
  return (h >>> 0).toString(16).padStart(8, '0');
}

const NEW_IN_PHASE_9 = ['times-more-vs-times', 'expr-choose-sign'];

describe('catalog seed-equal (all families but arithmetic and English)', () => {
  it('pins every such skill except the Phase 9 ones', () => {
    const pinned = SKILL_CATALOG.filter(
      (s) =>
        s.family !== 'english' &&
        !ARITHMETIC_SKILLS.includes(s.id) &&
        !NEW_IN_PHASE_9.includes(s.id),
    ).map((s) => s.id);
    expect(Object.keys(CATALOG_SEED_PINS).sort()).toEqual(pinned.sort());
  });

  for (const skillId of Object.keys(CATALOG_SEED_PINS))
    it(`${skillId}: same seed, same items`, () => {
      expect(digest(skillId)).toBe(CATALOG_SEED_PINS[skillId]);
    });
});
