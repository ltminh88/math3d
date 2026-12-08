// mul-div-zero-one (Math plan Phase 8, B8): the ×1, :1, ×0, 0 : n rules in three
// forms — rule-calc (T1+), rule-true-false (T2+), missing (T3). Every answer is
// checked against an independent oracle; a missing-number item must have exactly
// one solution in 0..100, and no item ever divides by 0.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { PracticeItem } from '../practice/practice-scene';
import {
  ARITHMETIC_SKILLS,
  arithmeticItemForSkill,
  isArithmeticSkill,
} from './arithmetic-item-for-skill';
import { renderArithmeticPrompt } from './arithmetic-strings';
import { sweepArithmeticItem } from './arithmetic-test-sweep';

const ID = 'mul-div-zero-one';
/** M7 (T28): the plates form's story keys (one orange each, ring toss, one box). */
const STORY_KEYS = ['zeroOneOneBox', 'zeroOnePlatesOne', 'zeroOneRingToss'];
const TIERS = [1, 2, 3] as const;

const draw = (seed: number, tier: SkillTier): PracticeItem | undefined =>
  isArithmeticSkill(ID) ? arithmeticItemForSkill(ID, mulberry32(seed), tier) : undefined;

const calc = (a: number, op: string, b: number): number | undefined =>
  op === '×' ? a * b : b === 0 ? undefined : a % b === 0 ? a / b : undefined;

/** Every x in 0..100 that makes "expr" true, where expr holds one □. */
function solutions(expr: string): number[] {
  const m = /^(\S+) ([×:]) (\S+) = (\d+)$/.exec(expr);
  if (!m) throw new Error(`bad expr ${expr}`);
  const [, l = '', op = '', r = '', res = ''] = m;
  const out: number[] = [];
  for (let x = 0; x <= 100; x++) {
    const a = l === '□' ? x : Number(l);
    const b = r === '□' ? x : Number(r);
    if (calc(a, op, b) === Number(res)) out.push(x);
  }
  return out;
}

const textOf = (item: PracticeItem): string =>
  [item.story, ...item.steps.flatMap((s) => ('prompt' in s ? [s.prompt] : []))]
    .map(renderArithmeticPrompt)
    .join(' ');

describe('mul-div-zero-one', () => {
  it('is an arithmetic skill', () => {
    expect(ARITHMETIC_SKILLS).toContain(ID);
  });

  it('forms by tier: T1 calc only, T2 adds true/false, T3 adds missing', () => {
    const keys = (tier: SkillTier) => {
      const set = new Set<string>();
      for (let seed = 0; seed < 300; seed++) set.add(draw(seed, tier)?.story.key ?? 'none');
      return [...set].sort();
    };
    expect(keys(1)).toEqual(['zeroOneCalc', ...STORY_KEYS]);
    expect(keys(2)).toEqual(['errorDiv', 'errorMul', 'zeroOneCalc', ...STORY_KEYS]);
    expect(keys(3)).toEqual([
      'errorDiv',
      'errorMul',
      'zeroOneCalc',
      'zeroOneMissing',
      ...STORY_KEYS,
    ]);
  });

  it('every answer matches the oracle; 3 options, exactly one right', () => {
    for (const tier of TIERS)
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw(seed, tier);
        expect(item, `t${tier} #${seed}`).toBeDefined();
        if (!item) return;
        sweepArithmeticItem(item, ID, tier, seed);
        const p = item.story.params ?? {};
        const step = item.steps[0];
        if (item.story.key === 'zeroOneCalc' || STORY_KEYS.includes(item.story.key)) {
          const want = calc(Number(p.a), String(p.op), Number(p.b));
          expect(want, `t${tier} #${seed}`).toBeDefined();
          expect(step?.kind).toBe('choice');
          if (step?.kind !== 'choice') return;
          expect(step.options).toHaveLength(3);
          const right = step.options.filter((o) => o.correct);
          expect(right.map((o) => o.label.params?.n)).toEqual([want]);
          for (const o of step.options.filter((x) => !x.correct))
            expect(o.misconception).toBe(want === 0 ? 'zero-rule' : 'one-rule');
          expect([p.a, p.b]).toContain(want === 0 ? 0 : 1);
        } else if (item.story.key === 'zeroOneMissing') {
          const sols = solutions(String(p.expr));
          expect(sols, `${p.expr}`).toHaveLength(1);
          expect(step?.kind).toBe('number');
          if (step?.kind === 'number') expect(step.answer).toBe(sols[0]);
        } else {
          const want = calc(Number(p.a), item.story.key === 'errorMul' ? '×' : ':', Number(p.b));
          expect(want).toBeDefined();
          expect(step?.kind).toBe('verdict');
          if (step?.kind !== 'verdict') return;
          expect(step.answer).toBe(p.shown === want);
          if (!step.answer) expect(step.fix?.answer).toBe(want);
          expect([p.a, p.b]).toContain(want === 0 ? 0 : 1);
        }
      }
  });

  it('every item uses a 0 or a 1 and numbers up to 11 (factors up to 10, a slip may add 1)', () => {
    for (const tier of TIERS)
      for (let seed = 0; seed < 500; seed++) {
        const item = draw(seed, tier);
        const text = textOf(item as PracticeItem);
        const step = item?.steps[0];
        const hiddenAnswer = step?.kind === 'number' ? step.answer : undefined;
        expect(/\b[01]\b/.test(text) || hiddenAnswer === 0 || hiddenAnswer === 1, text).toBe(true);
        for (const n of text.match(/\d+/g) ?? []) expect(Number(n), text).toBeLessThanOrEqual(11);
      }
  });

  it('never divides by 0 (2000 seeds per tier)', () => {
    for (const tier of TIERS)
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw(seed, tier) as PracticeItem;
        const text = textOf(item);
        expect(/ : 0(?!\d)/.test(text), text).toBe(false);
        if (item.story.key === 'zeroOneMissing' && /: □/.test(String(item.story.params?.expr))) {
          const step = item.steps[0];
          if (step?.kind === 'number') expect(step.answer).not.toBe(0);
        }
      }
  });

  it('the three forms never share a fingerprint and each has a wide pool', () => {
    const byForm = new Map<string, Set<number>>();
    for (const tier of TIERS)
      for (let seed = 0; seed < 600; seed++) {
        const item = draw(seed, tier) as PracticeItem;
        const key = item.story.key;
        const form = key.startsWith('error') ? 'tf' : STORY_KEYS.includes(key) ? 'story' : key;
        const set = byForm.get(form) ?? new Set<number>();
        set.add(itemFingerprint(item));
        byForm.set(form, set);
      }
    const sets = [...byForm.values()];
    expect(sets).toHaveLength(4);
    for (let i = 0; i < sets.length; i++)
      for (let j = i + 1; j < sets.length; j++)
        for (const f of sets[i] as Set<number>) expect((sets[j] as Set<number>).has(f)).toBe(false);
    expect(byForm.get('zeroOneCalc')?.size).toBeGreaterThanOrEqual(40);
    expect(byForm.get('tf')?.size).toBeGreaterThanOrEqual(60);
    expect(byForm.get('zeroOneMissing')?.size).toBeGreaterThanOrEqual(40);
    expect(byForm.get('story')?.size).toBeGreaterThanOrEqual(40);
  });

  it('true/false items are true about half the time and a false one shows a real slip', () => {
    let truths = 0;
    let total = 0;
    for (let seed = 0; seed < 1000; seed++) {
      const item = draw(seed, 2) as PracticeItem;
      const step = item.steps[0];
      if (step?.kind !== 'verdict') continue;
      total++;
      if (step.answer) truths++;
      else {
        const p = item.story.params ?? {};
        const want = step.fix?.answer as number;
        const slips = want === 0 ? [Number(p.a) || Number(p.b), 1] : [1, want + 1, want - 1, 0];
        expect(slips, `${p.a} ${p.b} ${p.shown}`).toContain(p.shown);
      }
    }
    expect(truths / total).toBeGreaterThan(0.35);
    expect(truths / total).toBeLessThan(0.65);
  });
});
