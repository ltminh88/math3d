import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemForSkill } from '../../practice/item-for-skill';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

afterEach(() => setLanguage('vi'));

describe('cars: the full-cars step', () => {
  it('rung 3 counts full cars only there, and everyone on the need step', () => {
    for (const [lang, full, need] of [
      [
        'vi',
        'Bước này chỉ tính xe đầy thôi; bạn còn thừa để bước sau nhé.',
        'Còn thừa dù chỉ một bạn thì cũng cần thêm một xe nữa đấy!',
      ],
      [
        'en',
        'This step: count only full cars; leftovers come next.',
        'Even one child left over needs one more car!',
      ],
    ] as const) {
      setLanguage(lang);
      const item = itemForSkill('div-rem-ceil', mulberry32(3), 1);
      expect(reasoningHint(item, 3, 0)).toBe(full);
      expect(reasoningHint(item, 3, 1)).toBe(need);
      expect(full.length).toBeLessThanOrEqual(79);
      expect(trr('planFull' as never)).toBe(full);
    }
  });
});
