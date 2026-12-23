// Hints of the dial-scale questions: each question has its own two sentences, short enough for a
// phone, and they hold no digit at all, so none of them can hand the child the answer.
import { afterEach, describe, expect, it } from 'vitest';
import type { GeoItem } from '../../geometry/geo-scene-types';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

const MOST_CHARACTERS = 79;

afterEach(() => setLanguage('vi'));

/** Hint pairs seen, by "dial/question". */
function hintsByQuestion(lang: 'vi' | 'en'): Map<string, Set<string>> {
  setLanguage(lang);
  const seen = new Map<string, Set<string>>();
  for (const tier of [1, 2, 3] as SkillTier[])
    for (let seed = 0; seed < 300; seed++) {
      const item = itemForSkill('meas-kg-read', mulberry32(seed), tier) as GeoItem;
      const max = item.scene.kind === 'balance' ? item.scene.dial?.max : undefined;
      playableSteps(item).forEach((step, i) => {
        const where = `${lang} tier ${tier} seed ${seed} step ${i}`;
        const [first, look, plan] = [1, 2, 3].map((rung) => reasoningHint(item, rung, i)) as [
          string,
          string,
          string,
        ];
        expect(first, where).toBe(trr('encourage'));
        for (const text of [look, plan]) {
          expect(text, where).not.toMatch(/\d|[{}]/);
          expect(text.length, `${where}: ${text}`).toBeLessThanOrEqual(MOST_CHARACTERS);
        }
        expect(look, where).not.toBe(plan);
        const question = `${max}/${step.prompt.key}`;
        seen.set(question, (seen.get(question) ?? new Set()).add(`${look}\n${plan}`));
      });
    }
  return seen;
}

describe('hints of the dial-scale questions', () => {
  for (const lang of ['vi', 'en'] as const)
    it(`${lang}: one pair of sentences per question, none of them the general ones`, () => {
      const seen = hintsByQuestion(lang);
      for (const [question, pairs] of seen) expect(pairs.size, question).toBe(1);
      const pairOf = (question: string) => [...(seen.get(question) ?? [])][0] ?? '';
      const [readShort] = [pairOf('10/askKg')];
      const [readLong] = [pairOf('20/askKg')];
      const [more, fruit, pet] = ['20/askKgMore', '20/askKgFruit', '40/askKgPet'].map(pairOf);
      const all = [readShort, readLong, more, fruit, pet];
      expect(all.every((pair) => pair)).toBe(true);
      expect(new Set(all).size).toBe(all.length);
      // The two readings of the harder dials are read the same way as any other dial of that kind.
      expect(pairOf('20/askKgBasket')).toBe(readLong);
      expect(pairOf('40/askKgBoth')).toBe(readLong);
    });

  it('tells a child to count on only where the dial leaves ticks without a number', () => {
    const seen = hintsByQuestion('vi');
    const planOf = (question: string) => [...(seen.get(question) ?? [])][0]?.split('\n')[1];
    expect(planOf('10/askKg')).not.toMatch(/đếm tiếp/i);
    expect(planOf('20/askKg')).toMatch(/đếm tiếp/i);
    expect(planOf('40/askKgBoth')).toMatch(/đếm tiếp/i);
  });
});
