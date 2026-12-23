// A hint is read by a seven-year-old on a phone: two short lines at most.
// Every skill, both languages, every step: rungs 2 and 3 stay under 80
// characters, not counting the "Bước này: …" operation appended after them.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { SKILL_CATALOG } from '../../learning/skill-catalog';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { reasoningHint } from './reasoning-round-hints';

afterEach(() => setLanguage('vi'));

describe('hint length', () => {
  it('keeps rungs 2 and 3 under 80 characters for every skill', () => {
    const long = new Set<string>();
    const maths = SKILL_CATALOG.filter(({ family }) => family !== 'english');
    const swept = new Set<string>();
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const { id } of maths) {
        swept.add(id);
        for (const tier of [1, 2, 3] as SkillTier[])
          for (let seed = 1; seed <= 30; seed++) {
            const item = itemForSkill(id, mulberry32(seed * 7919 + tier), tier);
            playableSteps(item).forEach((_, step) => {
              for (const rung of [2, 3]) {
                const base =
                  reasoningHint(item, rung, step)
                    .split(/\s*(Bước này:|This step:)/)[0]
                    ?.trim() ?? '';
                if (base.length >= 80)
                  long.add(`${lang} ${id} rung ${rung} (${base.length}): ${base}`);
              }
            });
          }
      }
    }
    expect(swept.size).toBe(maths.length);
    expect([...long].sort()).toEqual([]);
  }, 600_000);
});
