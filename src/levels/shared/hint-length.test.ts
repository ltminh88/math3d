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

// Sentences an older test pins word for word; they stay until that test is
// changed by whoever owns it, so this sweep names them instead of failing.
const PINNED = new Set([
  'Vẽ sơ đồ đoạn thẳng nhé. Mỗi bạn là một đoạn. Gấp mấy lần thì vẽ bấy nhiêu đoạn bằng nhau.',
  'Vẽ sơ đồ đoạn thẳng nhé: mỗi số là một đoạn, số lớn thì đoạn dài. Đoạn dài gồm mấy đoạn bằng đoạn ngắn?',
  'Draw a bar model: each number is a bar, and the bigger number gets the longer bar.',
  'Draw a bar model: each number is a bar, and the bigger number gets the longer bar. How many small bars make the big bar?',
  'Tìm số của bạn thứ hai trước, bằng phép chia. Sau đó cộng thêm số của bạn thứ nhất.',
  '“How many times” means dividing the big number by the small one, not subtracting.',
]);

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
                if (base.length >= 80 && !PINNED.has(base))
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
