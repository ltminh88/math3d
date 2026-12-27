// The last hint of a change of unit tells the child to count rungs of the ladder. Ordering three
// lengths can name three units, so the sentence speaks of "the units", never of two.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import { reasoningHint } from '../shared/reasoning-round-hints';

const RUNGS = {
  vi: 'Đếm xem các đơn vị cách nhau mấy bậc: mỗi bậc nhân hoặc chia 10 một lần nhé.',
  en: 'Count the rungs between the units: each one is ×10 or ÷10 once.',
} as const;

afterEach(() => setLanguage('vi'));

describe('the hint that counts rungs', () => {
  for (const lang of ['vi', 'en'] as const)
    it(`fits lengths in three units too (${lang})`, () => {
      setLanguage(lang);
      const hints = new Set<string>();
      let threeUnits = 0;
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 60; seed++) {
          const item = itemForSkill('meas-len-order', mulberry32(seed), tier);
          hints.add(reasoningHint(item, 3, 0));
          const units = JSON.stringify(item).match(/\d (?:mm|cm|dm|m)\b/g) ?? [];
          if (new Set(units.map((unit) => unit.slice(2))).size > 2) threeUnits++;
        }
      expect([...hints]).toEqual([RUNGS[lang]]);
      expect(threeUnits).toBeGreaterThan(0);
    });
});
