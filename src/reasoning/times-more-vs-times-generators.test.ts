// times-more-vs-times (Math plan Phase 9, B24 + B27; B29 through its mix): gap-one-step and
// giam-one-step (T1+), them-vs-gap and bot-vs-giam (T2+), chain (T3). Every answer is recomputed from the visible numbers.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import { REASONING_SKILLS, reasoningItemForSkill } from './reasoning-item-for-skill';
import { numbersOfItem } from './reasoning-test-oracles';
import type { ReasoningItem, ReasoningStep } from './reasoning-types';

const ID = 'times-more-vs-times';
const SEEDS = 2000;
const FACTORS: Record<SkillTier, readonly number[]> = {
  1: [2, 3, 4, 5],
  2: [2, 3, 4, 5, 6, 7, 8, 9],
  3: [2, 3, 4, 5, 6, 7, 8, 9],
};
const FORM_OF: Record<string, string> = {
  gapBare: 'gap',
  gapStory: 'gap',
  giamBare: 'giam',
  giamStory: 'giam',
  contrastStart: 'contrast',
  chainGapThem: 'chain',
  chainGapBot: 'chain',
  chainGiamThem: 'chain',
  chainGiamBot: 'chain',
};

const draw = (seed: number, tier: SkillTier): ReasoningItem | undefined =>
  REASONING_SKILLS.includes(ID) ? reasoningItemForSkill(ID, mulberry32(seed), tier) : undefined;
const p = (item: ReasoningItem, k: string): number => Number(item.story.params?.[k]);

function choiceOf(step: ReasoningStep | undefined): Extract<ReasoningStep, { kind: 'choice' }> {
  if (step?.kind !== 'choice') throw new Error('expected a choice step');
  return step;
}
const numberAt = (item: ReasoningItem, i: number): number => {
  const step = item.steps[i];
  if (step?.kind !== 'number') throw new Error('expected a number step');
  return step.answer;
};

function checkGap(item: ReasoningItem, tier: SkillTier, where: string): void {
  const [a, n] = [p(item, 'a'), p(item, 'n')];
  expect(FACTORS[tier], where).toContain(n);
  expect(a, where).toBeGreaterThanOrEqual(2);
  expect(item.steps).toHaveLength(1);
  expect(numberAt(item, 0), where).toBe(a * n);
  if (item.story.key === 'gapStory') {
    expect(item.story.params?.who1, where).not.toBe(item.story.params?.who2);
    expect(item.steps[0]?.prompt.params?.who, where).toBe(item.story.params?.who2);
  }
}

const ASKED: Record<string, string> = {
  askThemN: 'them',
  askGapN: 'gap',
  askBotN: 'bot',
  askGiamN: 'giam',
};
const TAGS: Record<string, Record<string, string>> = {
  them: { gap: 'gap-not-them', bot: 'wrong-inverse', giam: 'wrong-step' },
  gap: { them: 'them-not-gap', giam: 'wrong-inverse', bot: 'wrong-step' },
  bot: { giam: 'giam-not-bot', them: 'wrong-inverse', gap: 'wrong-step' },
  giam: { bot: 'bot-not-giam', gap: 'wrong-inverse', them: 'wrong-step' },
};

function checkContrast(item: ReasoningItem, tier: SkillTier, where: string): void {
  const [a, n] = [p(item, 'a'), p(item, 'n')];
  expect(FACTORS[tier], where).toContain(n);
  expect(a % n, where).toBe(0);
  const values = { them: a + n, gap: a * n, bot: a - n, giam: a / n };
  expect(new Set(Object.values(values)).size, `${where} four distinct values`).toBe(4);
  expect(values.bot, where).toBeGreaterThanOrEqual(1);
  const keys = item.steps.map((s) => s.prompt.key).sort();
  const gapPair = keys.includes('askGapN');
  expect(keys, where).toEqual(gapPair ? ['askGapN', 'askThemN'] : ['askBotN', 'askGiamN']);
  for (const step of item.steps.map(choiceOf)) {
    expect(step.options, where).toHaveLength(4);
    const shown = step.options.map((o) => Number(o.label.params?.n)).sort((x, y) => x - y);
    expect(shown, where).toEqual(Object.values(values).sort((x, y) => x - y));
    const asked = ASKED[step.prompt.key] as keyof typeof values;
    const correct = step.options.filter((o) => o.correct);
    expect(
      correct.map((o) => o.label.params?.n),
      where,
    ).toEqual([values[asked]]);
    const tagOf = (v: number) => step.options.find((o) => o.label.params?.n === v)?.misconception;
    for (const [op, tag] of Object.entries(TAGS[asked] ?? {}))
      expect(tagOf(values[op as keyof typeof values]), `${where} ${asked}/${op}`).toBe(tag);
  }
}

function checkChain(item: ReasoningItem, where: string): void {
  const [a, n, d] = [p(item, 'a'), p(item, 'n'), p(item, 'd')];
  const key = item.story.key;
  const first = key.startsWith('chainGap') ? a * n : a / n;
  expect(Number.isInteger(first), where).toBe(true);
  const second = key.endsWith('Them') ? first + d : first - d;
  expect(item.steps).toHaveLength(2);
  expect(numberAt(item, 0), where).toBe(first);
  expect(numberAt(item, 1), where).toBe(second);
  expect(second, where).toBeGreaterThanOrEqual(1);
  expect(d, where).toBeGreaterThanOrEqual(1);
  expect(n, where).toBeGreaterThanOrEqual(2);
}

describe('times-more-vs-times', () => {
  it('is a reasoning skill', () => {
    expect(REASONING_SKILLS).toContain(ID);
  });

  for (const tier of [1, 2, 3] as SkillTier[])
    it(`T${tier}: every form is exact, ≤ 100 and recomputed from what the child sees`, () => {
      const forms = new Set<string>();
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = draw(seed, tier);
        expect(item, `t${tier} #${seed}`).toBeDefined();
        if (!item) return;
        const where = `t${tier} #${seed} ${item.story.key}`;
        const form = FORM_OF[item.story.key];
        expect(form, where).toBeDefined();
        forms.add(form as string);
        for (const v of numbersOfItem(item)) {
          expect(Number.isInteger(v), `${where}: ${v}`).toBe(true);
          expect(v >= 0 && v <= 100, `${where}: ${v}`).toBe(true);
        }
        if (form === 'gap') checkGap(item, tier, where);
        if (form === 'contrast') checkContrast(item, tier, where);
        if (form === 'chain') checkChain(item, where);
      }
      const want =
        tier === 1
          ? ['gap', 'giam']
          : tier === 2
            ? ['contrast', 'gap', 'giam']
            : ['chain', 'contrast', 'gap', 'giam'];
      expect([...forms].sort()).toEqual(want);
    });

  it('both gấp wordings show up, and every chain shape is drawn', () => {
    const keys = new Set<string>();
    for (let seed = 0; seed < SEEDS; seed++) keys.add(String(draw(seed, 3)?.story.key));
    for (const k of Object.keys(FORM_OF)) expect(keys, k).toContain(k);
  });

  it('forms never share a fingerprint and each form has a wide pool', () => {
    const byForm = new Map<string, Set<number>>();
    for (const tier of [1, 2, 3] as SkillTier[])
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = draw(seed, tier);
        if (!item) throw new Error('no item');
        const form = FORM_OF[item.story.key] as string;
        if (!byForm.has(form)) byForm.set(form, new Set());
        byForm.get(form)?.add(itemFingerprint(item));
      }
    const sets = [...byForm.values()];
    for (let i = 0; i < sets.length; i++)
      for (let j = i + 1; j < sets.length; j++)
        for (const f of sets[i] as Set<number>) expect(sets[j]?.has(f)).toBe(false);
    expect(byForm.get('gap')?.size).toBeGreaterThanOrEqual(300);
    expect(byForm.get('contrast')?.size).toBeGreaterThanOrEqual(60);
    expect(byForm.get('chain')?.size).toBeGreaterThanOrEqual(300);
  });

  it('is deterministic per seed', () => {
    for (const tier of [1, 2, 3] as SkillTier[]) expect(draw(11, tier)).toEqual(draw(11, tier));
  });
});
