// Two choose-sign misses that used to fall back to the generic sentence
// now get their own nudge naming the item's two numbers — a
// subtraction the first number cannot cover (a < b), and a division that
// does not share out evenly. Everything else is unchanged: a workable wrong
// sign still asks the child to try it, and out-of-scope misses (× or +
// over 100, the two-blank form) keep the generic sentence.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

afterEach(() => setLanguage('vi'));

const explain = (item: PracticeItem, answer: string) =>
  explainWrongAnswer({
    skillId: item.skillId,
    tier: item.tier,
    item,
    stepIndex: 0,
    answer,
    missNumber: 1,
  });

/** First real generated tier-1 item whose bare text is `text`. */
function itemWithText(text: string): PracticeItem {
  for (let seed = 0; seed < 20000; seed++) {
    const item = itemForSkill('expr-choose-sign', mulberry32(seed), 1);
    if (item.story.params?.text === text) return item;
  }
  throw new Error(`no generated item with text ${text}`);
}

function optionId(item: PracticeItem, op: string): string {
  const step = item.steps[0];
  if (step?.kind !== 'choice') throw new Error('choice');
  const found = step.options.find((o) => String(o.label.params?.text) === op);
  if (!found) throw new Error(`no ${op} option`);
  return found.id;
}

describe('sign-choice nudges', () => {
  it('2 ? 4 = 8 picking − asks whether 2 is enough to take 4 away (vi + en)', () => {
    const item = itemWithText('2 ? 4 = 8');
    const got = explain(item, optionId(item, '−'));
    expect(got).toEqual({ key: 'signSubInsufficient', params: { a: 2, b: 4 } });
    if (!got) throw new Error('explained');
    setLanguage('vi');
    expect(twa(got.key, got.params)).toBe('Thử nhìn nhé: 2 có đủ để bớt đi 4 không nhỉ?');
    setLanguage('en');
    expect(twa(got.key, got.params)).toBe('Look again: is 2 enough to take 4 away?');
  });

  it('13 ? 3 = 10 picking : asks whether 13 splits equally into 3 groups (vi + en)', () => {
    const item = itemWithText('13 ? 3 = 10');
    const got = explain(item, optionId(item, ':'));
    expect(got).toEqual({ key: 'signDivInexact', params: { a: 13, b: 3 } });
    if (!got) throw new Error('explained');
    setLanguage('vi');
    expect(twa(got.key, got.params)).toBe('Thử xem nhé: 13 có chia đều cho 3 được không nhỉ?');
    setLanguage('en');
    expect(twa(got.key, got.params)).toBe('Have a look: can 13 be split equally into 3 groups?');
  });

  it('sweep: the two nudges replace every generic fallback for their reasons', () => {
    // Only the in-scope counts are pinned, plus tier 1's null: 0 where no
    // generic fallback remains. Tier 2's generic remainder stays unpinned
    // so a later nudge for another reason does not redden this sweep.
    const expected: Record<number, Record<string, number>> = {
      1: { signMismatch: 46429, signSubInsufficient: 2799, signDivInexact: 10772, null: 0 },
      2: { signMismatch: 34567, signSubInsufficient: 2629, signDivInexact: 11871 },
    };
    for (const tier of [1, 2] as SkillTier[]) {
      const counts: Record<string, number> = {
        signMismatch: 0,
        signSubInsufficient: 0,
        signDivInexact: 0,
        null: 0,
      };
      let zeroDivisor = 0;
      for (let seed = 0; seed < 20000; seed++) {
        const item = itemForSkill('expr-choose-sign', mulberry32(seed), tier);
        const [lhs] = String(item.story.params?.text).split(' = ');
        const [, b] = (lhs ?? '').split(' ? ').map(Number) as [number, number];
        if (b === 0) zeroDivisor++;
        const step = item.steps[0];
        if (step?.kind !== 'choice') throw new Error('choice');
        for (const o of step.options.filter((x) => !x.correct)) {
          const got = explain(item, o.id);
          counts[got?.key ?? 'null'] = (counts[got?.key ?? 'null'] ?? 0) + 1;
        }
      }
      for (const [key, value] of Object.entries(expected[tier] ?? {})) {
        expect(counts[key], `tier ${tier} ${key}`).toBe(value);
      }
      // Choose-sign items never show b = 0, so the division nudge never has
      // to cover it; the explainer still keeps the generic sentence there.
      expect(zeroDivisor, `tier ${tier} b=0`).toBe(0);
    }
  }, 120_000);
});

/** First real generated item at `tier` whose bare text is `text`. */
function itemWithTextTier(tier: SkillTier, text: string): PracticeItem {
  for (let seed = 0; seed < 20000; seed++) {
    const item = itemForSkill('expr-choose-sign', mulberry32(seed), tier);
    if (item.story.params?.text === text) return item;
  }
  throw new Error(`no generated tier ${tier} item with text ${text}`);
}

function optionIdAt(item: PracticeItem, stepIndex: number, op: string): string {
  const step = item.steps[stepIndex];
  if (step?.kind !== 'choice') throw new Error('choice');
  const found = step.options.find((o) => String(o.label.params?.text) === op);
  if (!found) throw new Error(`no ${op} option`);
  return found.id;
}

const explainAt = (item: PracticeItem, stepIndex: number, answer: string) =>
  explainWrongAnswer({
    skillId: item.skillId,
    tier: item.tier,
    item,
    stepIndex,
    answer,
    missNumber: 1,
  });

/** The explanation for picking `op` at `stepIndex`, rendered in both languages. */
function pick(item: PracticeItem, stepIndex: number, op: string) {
  const got = explainAt(item, stepIndex, optionIdAt(item, stepIndex, op));
  if (!got) return { got, vi: undefined, en: undefined };
  setLanguage('vi');
  const vi = twa(got.key, got.params);
  setLanguage('en');
  const en = twa(got.key, got.params);
  return { got, vi, en };
}

describe('choose-sign nudges for results the child cannot work out', () => {
  it('tier 2: 27 ? 9 = 36 picking × asks whether 27 × 9 is bigger than 36 (vi + en)', () => {
    const { got, vi, en } = pick(itemWithTextTier(2, '27 ? 9 = 36'), 0, '×');
    expect(got).toEqual({ key: 'signTooBig', params: { a: 27, op: '×', b: 9, c: 36 } });
    expect(vi).toBe('Thử nhìn nhé: 27 × 9 có lớn hơn 36 không nhỉ?');
    expect(en).toBe('Have a look: is 27 × 9 bigger than 36?');
  });

  it('tier 2: 98 ? 3 = 95 picking + asks whether 98 + 3 is bigger than 95 (vi + en)', () => {
    const { got, vi, en } = pick(itemWithTextTier(2, '98 ? 3 = 95'), 0, '+');
    expect(got).toEqual({ key: 'signTooBig', params: { a: 98, op: '+', b: 3, c: 95 } });
    expect(vi).toBe('Thử nhìn nhé: 98 + 3 có lớn hơn 95 không nhỉ?');
    expect(en).toBe('Have a look: is 98 + 3 bigger than 95?');
  });

  it('tier 3 second blank, workable result: 4 ? 5 ? 6 = 15 picking − second asks to try it (vi + en)', () => {
    const { got, vi, en } = pick(itemWithTextTier(3, '4 ? 5 ? 6 = 15'), 1, '−');
    expect(got).toEqual({
      key: 'signTwoMismatch',
      params: { a: 4, o1: '+', b: 5, s: '−', c: 6, d: 15 },
    });
    expect(vi).toBe('Thử tính 4 + 5 − 6 xem được bao nhiêu. Có bằng 15 không nhỉ?');
    expect(en).toBe('Try 4 + 5 − 6: what do you get? Is it 15?');
  });

  it('tier 3 first blank: 4 ? 5 ? 6 = 15 picking : first asks whether 4 splits into 5 groups (vi + en)', () => {
    const { got, vi, en } = pick(itemWithTextTier(3, '4 ? 5 ? 6 = 15'), 0, ':');
    expect(got).toEqual({ key: 'signDivInexact', params: { a: 4, b: 5 } });
    expect(vi).toBe('Thử xem nhé: 4 có chia đều cho 5 được không nhỉ?');
    expect(en).toBe('Have a look: can 4 be split equally into 5 groups?');
  });

  it('tier 3 second blank : after +: 4 ? 5 ? 6 = 15 asks whether 5 splits into 6 groups (vi + en)', () => {
    const { got, vi, en } = pick(itemWithTextTier(3, '4 ? 5 ? 6 = 15'), 1, ':');
    expect(got).toEqual({ key: 'signDivInexact', params: { a: 5, b: 6 } });
    expect(vi).toBe('Thử xem nhé: 5 có chia đều cho 6 được không nhỉ?');
    expect(en).toBe('Have a look: can 5 be split equally into 6 groups?');
  });

  it('tier 3 second blank : after :: 15 ? 5 ? 9 = 12 asks to work out 15 : 5 first (vi + en)', () => {
    const { got, vi, en } = pick(itemWithTextTier(3, '15 ? 5 ? 9 = 12'), 1, ':');
    expect(got).toEqual({
      key: 'signTwoDivInexact',
      params: { a: 15, o1: ':', b: 5, c: 9 },
    });
    expect(vi).toBe('Thử tính 15 : 5 trước, rồi xem số đó có chia đều cho 9 được không nhỉ?');
    expect(en).toBe('Try 15 : 5 first, then see: can that number be split equally into 9 groups?');
  });

  it('tier 3 second blank over 100: 15 ? 6 ? 5 = 85 picking × second asks whether it beats 85 (vi + en)', () => {
    const { got, vi, en } = pick(itemWithTextTier(3, '15 ? 6 ? 5 = 85'), 1, '×');
    expect(got).toEqual({
      key: 'signTwoTooBig',
      params: { a: 15, o1: '×', b: 6, s: '×', c: 5, d: 85 },
    });
    expect(vi).toBe('Thử nhìn nhé: 15 × 6 × 5 có lớn hơn 85 không nhỉ?');
    expect(en).toBe('Have a look: is 15 × 6 × 5 bigger than 85?');
  });

  it('tier 3 second blank × below zero: 15 ? 8 ? 4 = 11 asks whether 8 × 4 is bigger than 15 (vi + en)', () => {
    const { got, vi, en } = pick(itemWithTextTier(3, '15 ? 8 ? 4 = 11'), 1, '×');
    expect(got).toEqual({ key: 'signTwoMulTooBig', params: { b: 8, c: 4, a: 15 } });
    expect(vi).toBe('Thử nhìn nhé: 8 × 4 có lớn hơn 15 không nhỉ?');
    expect(en).toBe('Have a look: is 8 × 4 bigger than 15?');
  });

  it('tier 3 second blank − below zero: 15 ? 5 ? 9 = 12 asks whether 15 : 5 covers taking 9 away (vi + en)', () => {
    const { got, vi, en } = pick(itemWithTextTier(3, '15 ? 5 ? 9 = 12'), 1, '−');
    expect(got).toEqual({
      key: 'signTwoSubInsufficient',
      params: { a: 15, o1: ':', b: 5, c: 9 },
    });
    expect(vi).toBe('Thử tính 15 : 5 trước, rồi xem số đó có đủ để bớt đi 9 không nhỉ?');
    expect(en).toBe('Try 15 : 5 first, then see: is that number enough to take 9 away?');
  });

  it('tier 3 second blank : where left-to-right hits the target: 12 ? 3 ? 3 = 3 keeps the generic sentence', () => {
    const { got } = pick(itemWithTextTier(3, '12 ? 3 ? 3 = 3'), 1, ':');
    expect(got).toBeNull();
  });

  it('sweep: the new nudges cover the measured counts at tiers 2 and 3', () => {
    // Only the new keys are pinned; the generic remainder stays unpinned
    // so a later nudge for another reason does not redden this sweep.
    const expected: Record<number, Record<string, number>> = {
      2: { signTooBig: 10933 },
      3: {
        signTwoMismatch: 40567,
        signDivInexact: 17876,
        signTwoDivInexact: 5476,
        signTwoTooBig: 2295,
        signTwoMulTooBig: 2735,
        signTwoSubInsufficient: 2657,
      },
    };
    for (const tier of [2, 3] as SkillTier[]) {
      const counts: Record<string, number> = {};
      for (let seed = 0; seed < 20000; seed++) {
        const item = itemForSkill('expr-choose-sign', mulberry32(seed), tier);
        item.steps.forEach((step, stepIndex) => {
          if (step.kind !== 'choice') throw new Error('choice');
          for (const o of step.options.filter((x) => !x.correct)) {
            const got = explainAt(item, stepIndex, o.id);
            if (got) counts[got.key] = (counts[got.key] ?? 0) + 1;
          }
        });
      }
      for (const [key, value] of Object.entries(expected[tier] ?? {})) {
        expect(counts[key], `tier ${tier} ${key}`).toBe(value);
      }
    }
  }, 120_000);
});
