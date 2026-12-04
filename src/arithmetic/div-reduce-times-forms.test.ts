// div-reduce-times forms (Math plan Phase 9, B27 + B37): the legacy 3-digit item,
// giam-one-step (T1+, numbers ≤ 100 for B27) and bot-vs-giam (T2+).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { skillEntry } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { PracticeItem } from '../practice/practice-scene';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { allNumbers } from './arithmetic-test-oracles';
import { sweepArithmeticItem } from './arithmetic-test-sweep';

const ID = 'div-reduce-times';
const SEEDS = 2000;
const FORM_OF: Record<string, string> = {
  wpReduceTimes: 'calc',
  giamBare: 'giam',
  giamStory: 'giam',
  contrastStart: 'contrast',
};
const p = (item: PracticeItem, k: string): number => Number(item.story.params?.[k]);

function choiceOf(step: ReasoningStep | undefined): Extract<ReasoningStep, { kind: 'choice' }> {
  if (step?.kind !== 'choice') throw new Error('expected a choice step');
  return step;
}

describe('div-reduce-times forms', () => {
  it('is linked to B27 (giảm) as well as B37', () => {
    expect(skillEntry(ID)?.lessons).toEqual([{ book: 1, n: [27, 37] }]);
  });

  for (const tier of [1, 2, 3] as SkillTier[])
    it(`T${tier}: every form is exact; the B27 forms stay ≤ 100`, () => {
      const forms = new Set<string>();
      const prints = new Map<string, Set<number>>();
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = arithmeticItemForSkill(ID, mulberry32(seed), tier);
        const where = `t${tier} #${seed} ${item.story.key}`;
        const form = FORM_OF[item.story.key];
        expect(form, where).toBeDefined();
        forms.add(form as string);
        sweepArithmeticItem(item, ID, tier, seed);
        if (!prints.has(form as string)) prints.set(form as string, new Set());
        prints.get(form as string)?.add(itemFingerprint(item));
        if (form === 'calc') continue;
        for (const v of allNumbers(item)) expect(v <= 100, `${where}: ${v}`).toBe(true);
        const [a, n] = [p(item, 'a'), p(item, 'n')];
        expect(n, where).toBeGreaterThanOrEqual(2);
        if (tier === 1) expect(n, where).toBeLessThanOrEqual(5);
        expect(a % n, `${where} exact`).toBe(0);
        if (form === 'giam') {
          const step = item.steps[0];
          expect(step?.kind === 'number' ? step.answer : -1, where).toBe(a / n);
          expect(a / n, where).toBeGreaterThanOrEqual(2);
          continue;
        }
        const values = { them: a + n, gap: a * n, bot: a - n, giam: a / n };
        expect(new Set(Object.values(values)).size, where).toBe(4);
        expect(item.steps.map((s) => s.prompt.key).sort(), where).toEqual(['askBotN', 'askGiamN']);
        for (const step of item.steps.map(choiceOf)) {
          expect(step.options, where).toHaveLength(4);
          const asked = step.prompt.key === 'askBotN' ? 'bot' : 'giam';
          expect(step.options.filter((o) => o.correct).map((o) => o.label.params?.n)).toEqual([
            values[asked],
          ]);
          const tagOf = (v: number) =>
            step.options.find((o) => o.label.params?.n === v)?.misconception;
          if (asked === 'bot') {
            expect(tagOf(values.giam), where).toBe('giam-not-bot');
            expect(tagOf(values.them), where).toBe('wrong-inverse');
            expect(tagOf(values.gap), where).toBe('wrong-step');
          } else {
            expect(tagOf(values.bot), where).toBe('bot-not-giam');
            expect(tagOf(values.gap), where).toBe('wrong-inverse');
            expect(tagOf(values.them), where).toBe('wrong-step');
          }
        }
      }
      const want = tier === 1 ? ['calc', 'giam'] : ['calc', 'contrast', 'giam'];
      expect([...forms].sort()).toEqual(want);
      expect(prints.get('giam')?.size, `t${tier} giam pool`).toBeGreaterThanOrEqual(100);
    });
});
