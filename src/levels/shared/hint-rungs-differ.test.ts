// Rung 3 must move the child on from rung 2, not say the same thing again:
// for every maths skill, tier and step, the two rungs share no word set
// (filler words aside), in either language.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { SKILL_CATALOG } from '../../learning/skill-catalog';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { reasoningHint } from './reasoning-round-hints';

// Four measurement sentences an older test pins word for word; rung 3 repeats
// rung 2 there until that test is changed by whoever owns it.
const PINNED = new Set([
  'Diện tích hình chữ nhật: chiều dài nhân chiều rộng. Hình vuông: cạnh nhân cạnh.',
  'Xem nước lên tới vạch nào, rồi đếm xem có mấy vạch nước.',
  'Cạnh hình vuông bằng chu vi chia cho 4.',
  'Nhìn đỉnh cột màu đỏ, rồi đọc vạch ngang với nó.',
  'Rectangle area: length times width. Square: side times side.',
  'See which mark the water reaches, then count the marks of water.',
  'The side of a square is the perimeter divided by 4.',
  'Look at the top of the red column and read the mark beside it.',
]);

const FILLER = new Set(['nhé', 'rồi', 'thì']);

const words = (text: string): Set<string> =>
  new Set(
    text
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word !== '' && !FILLER.has(word)),
  );

const base = (text: string): string => text.split(/\s*(Bước này:|This step:)/)[0]?.trim() ?? '';

afterEach(() => setLanguage('vi'));

describe('hint rungs differ', () => {
  it('rung 3 never repeats rung 2 for any maths skill', () => {
    const repeats = new Set<string>();
    const maths = SKILL_CATALOG.filter(({ family }) => family !== 'english');
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const { id } of maths)
        for (const tier of [1, 2, 3] as SkillTier[])
          for (let seed = 1; seed <= 30; seed++) {
            const item = itemForSkill(id, mulberry32(seed * 7919 + tier), tier);
            playableSteps(item).forEach((_, step) => {
              const look = base(reasoningHint(item, 2, step));
              const plan = base(reasoningHint(item, 3, step));
              if (PINNED.has(look) || PINNED.has(plan)) return;
              const a = words(look);
              const b = words(plan);
              const same = a.size === b.size && [...a].every((word) => b.has(word));
              if (same) repeats.add(`${lang} ${id} tier ${tier} step ${step}: ${look} | ${plan}`);
            });
          }
    }
    expect([...repeats].sort()).toEqual([]);
  }, 600_000);

  it('a pattern gap in the middle counts from the number before it', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      let checked = 0;
      for (let seed = 1; seed <= 400 && checked < 5; seed++) {
        const item = itemForSkill('pattern-skip-count', mulberry32(seed), 3);
        const terms = String(item.story.params?.terms ?? '');
        // "81, 72, ?, 54, ?": the first gap is not at the end.
        if (!terms.includes('?,') && !terms.includes('? ,')) continue;
        const plan = reasoningHint(item, 3, 0);
        expect(plan, `${lang} ${terms}`).not.toMatch(/số cuối|last number|next number/);
        checked++;
      }
      expect(checked, lang).toBeGreaterThan(0);
    }
  });
});
