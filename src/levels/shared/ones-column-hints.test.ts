// In the ones column of a sum nothing has been carried and nothing lent yet, so its hint names the
// two digits and no third number. The other columns keep the hint about the extra 1.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { reasoningHint } from './reasoning-round-hints';

const ONES = {
  vi: {
    add: 'Chỉ tính ở hàng này: cộng hai chữ số của hàng đơn vị, chưa có số nhớ nào.',
    sub: 'Chỉ tính ở hàng này: lấy chữ số trên trừ chữ số dưới, thiếu thì vay 1 bên trái.',
  },
  en: {
    add: 'Only this column: add the two ones digits. Nothing has been carried yet.',
    sub: 'Only this column: top minus bottom. If stuck, borrow 1 from the left.',
  },
} as const;

afterEach(() => setLanguage('vi'));

describe('the hint of the ones column', () => {
  for (const lang of ['vi', 'en'] as const)
    it(`names its two digits and no carried 1, the other columns do (${lang})`, () => {
      setLanguage(lang);
      const wrong: string[] = [];
      const seen = { add: 0, sub: 0, others: 0 };
      for (const id of ['add-4digit', 'add-5digit', 'sub-4digit', 'sub-5digit', 'add-sub-column'])
        for (const tier of [1, 2, 3] as SkillTier[])
          for (let seed = 1; seed <= 60; seed++) {
            const item = itemForSkill(id, mulberry32(seed), tier);
            const kind = item.story.params?.op === '−' ? 'sub' : 'add';
            playableSteps(item).forEach((step, index) => {
              if (!step.prompt.key.startsWith('columnDigit')) return;
              const hint = reasoningHint(item, 2, index);
              const ones = step.prompt.key === 'columnDigitOnes';
              seen[ones ? kind : 'others']++;
              if ((hint === ONES[lang][kind]) !== ones) wrong.push(`${step.prompt.key}: ${hint}`);
              const digits = String(step.prompt.params?.text).split(/ [+−] /).length;
              if (ones && digits !== 2)
                wrong.push(`${step.prompt.params?.text} in the ones column`);
            });
          }
      expect(wrong.slice(0, 5), `${wrong.length} hints`).toEqual([]);
      for (const count of Object.values(seen)) expect(count).toBeGreaterThan(50);
    });
});
