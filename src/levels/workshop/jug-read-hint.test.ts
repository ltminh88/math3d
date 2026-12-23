import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { workshopItemForSkill } from '../../measurement/measurement-item-for-skill';
import { workshopHintStrings } from './workshop-hint-strings';
import { workshopHintText } from './workshop-hint-text';
import { workshopHint } from './workshop-hints';

const hs = workshopHintStrings(defineStrings);
const shown = (item: Parameters<typeof workshopHintText>[0], rung: number, i: number) =>
  workshopHintText(item, rung, i, (ref) => hs(ref.key as never, ref.params));
afterEach(() => setLanguage('vi'));

describe('reading the jug', () => {
  it('rung 2 says how a mark is worked out, vi and en', () => {
    const item = workshopItemForSkill('meas-ml', mulberry32(9), 2);
    expect(workshopHint(item, 2, 1).key).toBe('h2JugRead');
    expect(shown(item, 2, 1)).toBe(
      'Chia số mi-li-lít của bình cho số vạch, rồi đếm số vạch có nước.',
    );
    setLanguage('en');
    expect(shown(item, 2, 1)).toBe(
      'Divide the jug’s millilitres by its marks, then count the marks of water.',
    );
  });

  it('rung 3 still says more than rung 2 when its numbers name the answer', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const item = workshopItemForSkill('meas-ml', mulberry32(9), 2);
      expect(shown(item, 3, 1)).not.toBe(shown(item, 2, 1));
      expect(shown(item, 3, 1)).not.toContain('10');
      expect(shown(item, 3, 1).length).toBeLessThanOrEqual(79);
      expect(shown(item, 2, 1).length).toBeLessThanOrEqual(79);
    }
  });
});
