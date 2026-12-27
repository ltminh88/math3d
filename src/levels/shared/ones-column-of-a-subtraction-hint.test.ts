// Whether to borrow is asked before the digits, so the ones column of a subtraction already shows
// its top number with the ten in it ("12 − 7"). Its hint says so and names no lent 1; the columns
// to its left keep the hint about the 1 they lent.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { reasoningHint } from './reasoning-round-hints';

const ONES = {
  vi: 'Chỉ tính ở hàng này. Nếu đã vay, số trên đã thêm một chục rồi, cứ thế trừ nhé.',
  en: 'Only this column. If you borrowed, the top number already has ten more.',
} as const;

afterEach(() => setLanguage('vi'));

describe('the hint of the ones column of a subtraction', () => {
  for (const lang of ['vi', 'en'] as const)
    it(`says that the borrowed ten is in the number, the other columns do not (${lang})`, () => {
      setLanguage(lang);
      const wrong: string[] = [];
      const seen = { borrowed: 0, enough: 0, others: 0 };
      for (const id of ['sub-4digit', 'sub-5digit', 'add-sub-column'])
        for (const tier of [1, 2, 3] as SkillTier[])
          for (let seed = 1; seed <= 60; seed++) {
            const item = itemForSkill(id, mulberry32(seed), tier);
            if (item.story.params?.op !== '−') continue;
            playableSteps(item).forEach((step, index) => {
              if (!step.prompt.key.startsWith('columnDigit')) return;
              const hint = reasoningHint(item, 2, index);
              const ones = step.prompt.key === 'columnDigitOnes';
              const [top, ...taken] = String(step.prompt.params?.text).split(' − ').map(Number);
              if (!ones) seen.others++;
              else seen[(top ?? 0) >= 10 ? 'borrowed' : 'enough']++;
              if ((hint === ONES[lang]) !== ones) wrong.push(`${step.prompt.key}: ${hint}`);
              if (ones && taken.length !== 1)
                wrong.push(`${step.prompt.params?.text} in the ones column`);
            });
          }
      expect(wrong.slice(0, 5), `${wrong.length} hints`).toEqual([]);
      for (const count of Object.values(seen)) expect(count).toBeGreaterThan(30);
    });
});
