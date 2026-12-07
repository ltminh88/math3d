// M8 second shapes of the large mul/div skills: "tìm số bị chia" for ×, "thương có
// mấy chữ số" for exact :, "bốn bạn ra bốn kết quả" for : with a remainder, and
// "chọn phép tính" for giảm n lần. Every shape keeps the skill's pair picker, so
// the numbers stay in the lesson range and the arithmetic is the skill's own.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import type { ChoiceOption, ReasoningStep } from '../reasoning/reasoning-types';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { renderArithmeticPrompt } from './arithmetic-strings';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const SEEDS = 400;

const MUL = { 'mul-3d-1d': 999, 'mul-4d-1d': 10000, 'mul-5d-1d': 100000 } as const;
const DIV = { 'div-3d-1d': 3, 'div-4d-1d': 4, 'div-5d-1d': 5 } as const;
const REM = {
  'div-2d-1d-remainder': 99,
  'div-3d-1d-remainder': 999,
  'div-4d-1d-remainder': 10000,
  'div-5d-1d-remainder': 100000,
} as const;

/** Items of the new shape for a skill and tier, over many seeds. */
function drawShape(skillId: string, tier: SkillTier, key: string): PracticeItem[] {
  const out: PracticeItem[] = [];
  for (let seed = 0; seed < SEEDS; seed++) {
    const item = arithmeticItemForSkill(skillId, mulberry32(seed), tier);
    if (item.story.key === key) out.push(item);
  }
  return out;
}

const num = (v: unknown): number => {
  if (typeof v !== 'number') throw new Error(`not a number: ${String(v)}`);
  return v;
};
const choice = (step: ReasoningStep | undefined) => {
  if (step?.kind !== 'choice') throw new Error('expected a choice step');
  return step;
};
const correctOf = (options: readonly ChoiceOption[]) => options.filter((o) => o.correct);

describe('M8 tìm số bị chia (mul skills)', () => {
  for (const [id, cap] of Object.entries(MUL))
    for (const tier of TIERS)
      it(`${id} t${tier}: □ : b = a, one right dividend a × b, wrong options in range`, () => {
        const items = drawShape(id, tier, 'checkFindDividend');
        expect(items.length).toBeGreaterThan(SEEDS / 6);
        for (const item of items) {
          const a = num(item.story.params?.a);
          const b = num(item.story.params?.b);
          const step = choice(item.steps[0]);
          expect(item.steps.length).toBe(1);
          expect(step.prompt.key).toBe('askDividend');
          const right = correctOf(step.options);
          expect(right.map((o) => o.label.params?.n)).toEqual([a * b]);
          expect(a * b).toBeLessThanOrEqual(cap);
          expect(step.options.length).toBe(4);
          for (const o of step.options) {
            expect(num(o.label.params?.n)).toBeGreaterThanOrEqual(0);
            expect(num(o.label.params?.n)).toBeLessThanOrEqual(cap);
          }
        }
      });

  it('reads like a teacher set it (vi)', () => {
    const item = drawShape('mul-3d-1d', 1, 'checkFindDividend')[0] as PracticeItem;
    const { a, b } = item.story.params as { a: number; b: number };
    expect(renderArithmeticPrompt(item.story)).toBe(`Tìm số bị chia: □ : ${b} = ${a}.`);
    expect(renderArithmeticPrompt(choice(item.steps[0]).prompt)).toBe('Số bị chia là số nào?');
  });
});

describe('M8 thương có mấy chữ số (exact div skills)', () => {
  for (const [id, digits] of Object.entries(DIV))
    for (const tier of TIERS)
      it(`${id} t${tier}: digit count first, then the same quotient`, () => {
        const items = drawShape(id, tier, 'divDigitsFirst');
        expect(items.length).toBeGreaterThan(SEEDS / 6);
        for (const item of items) {
          const a = num(item.story.params?.a);
          const b = num(item.story.params?.b);
          expect(String(a).length).toBe(digits);
          expect(a % b).toBe(0);
          const first = choice(item.steps[0]);
          const q = a / b;
          expect(correctOf(first.options).map((o) => o.label.params?.n)).toEqual([
            String(q).length,
          ]);
          expect(first.options.map((o) => num(o.label.params?.n)).sort((x, y) => x - y)).toEqual([
            digits - 2,
            digits - 1,
            digits,
          ]);
          expect(item.steps[1]).toEqual({
            kind: 'number',
            prompt: { key: 'askQuotientNow' },
            answer: q,
          });
        }
      });

  it('reads like a teacher set it (vi)', () => {
    const item = drawShape('div-3d-1d', 2, 'divDigitsFirst')[0] as PracticeItem;
    const { a, b } = item.story.params as { a: number; b: number };
    expect(renderArithmeticPrompt(item.story)).toBe(`Cho phép chia ${a} : ${b}.`);
    expect(renderArithmeticPrompt(choice(item.steps[0]).prompt)).toBe(
      'Chưa cần tính hết, thương có mấy chữ số?',
    );
    const step1 = item.steps[1] as ReasoningStep;
    expect(renderArithmeticPrompt(step1.prompt)).toBe(
      'Bây giờ bạn tính xem thương bằng bao nhiêu?',
    );
  });
});

describe('M8 bốn bạn, bốn kết quả (div with a remainder)', () => {
  for (const [id, cap] of Object.entries(REM))
    for (const tier of TIERS)
      it(`${id} t${tier}: exactly one option checks out (q × b + r = a and r < b)`, () => {
        const items = drawShape(id, tier, 'divRemPick');
        expect(items.length).toBeGreaterThan(SEEDS / 6);
        for (const item of items) {
          const a = num(item.story.params?.a);
          const b = num(item.story.params?.b);
          expect(a).toBeLessThanOrEqual(cap);
          const step = choice(item.steps[0]);
          expect(step.options.length).toBe(4);
          const checks = (o: ChoiceOption) => {
            const q = num(o.label.params?.q);
            const r = num(o.label.params?.r);
            return q * b + r === a && r < b;
          };
          expect(step.options.filter(checks)).toEqual(correctOf(step.options));
          expect(correctOf(step.options).length).toBe(1);
          const right = correctOf(step.options)[0] as ChoiceOption;
          expect(right.label.params).toEqual({ q: Math.floor(a / b), r: a % b });
          expect(a % b).toBeGreaterThan(0);
          const tooBig = step.options.find((o) => o.misconception === 'remainder-too-big');
          expect(tooBig?.label.params).toEqual({ q: Math.floor(a / b) - 1, r: (a % b) + b });
          for (const o of step.options) {
            expect(num(o.label.params?.q)).toBeGreaterThan(0);
            expect(num(o.label.params?.r)).toBeGreaterThan(0);
          }
        }
      });

  it('reads like a teacher set it (vi)', () => {
    const item = drawShape('div-2d-1d-remainder', 1, 'divRemPick')[0] as PracticeItem;
    const { a, b } = item.story.params as { a: number; b: number };
    expect(renderArithmeticPrompt(item.story)).toBe(
      `Bốn bạn cùng tính ${a} : ${b} và ra bốn kết quả khác nhau.`,
    );
    const step = choice(item.steps[0]);
    expect(renderArithmeticPrompt(step.prompt)).toBe('Kết quả nào đúng?');
    const right = correctOf(step.options)[0] as ChoiceOption;
    const { q, r } = right.label.params as { q: number; r: number };
    expect(renderArithmeticPrompt(right.label)).toBe(`${q} (dư ${r})`);
  });
});

describe('M8 giảm n lần: chọn phép tính rồi tính', () => {
  for (const tier of TIERS)
    it(`div-reduce-times t${tier}: the division is the one right calculation`, () => {
      const items = drawShape('div-reduce-times', tier, 'reduceTimesOp');
      expect(items.length).toBeGreaterThan(SEEDS / 6);
      for (const item of items) {
        const a = num(item.story.params?.a);
        const b = num(item.story.params?.b);
        expect(a).toBeLessThanOrEqual(999);
        expect(a % b).toBe(0);
        const first = choice(item.steps[0]);
        expect(correctOf(first.options).map((o) => o.label.params?.text)).toEqual([`${a} : ${b}`]);
        expect(first.options.map((o) => o.label.params?.text).sort()).toEqual(
          [`${a} : ${b}`, `${a} − ${b}`, `${a} × ${b}`, `${a} + ${b}`].sort(),
        );
        const minus = first.options.find((o) => o.label.params?.text === `${a} − ${b}`);
        expect(minus?.misconception).toBe('bot-not-giam');
        expect(item.steps[1]).toMatchObject({ kind: 'number', answer: a / b });
      }
    });

  it('reads like a teacher set it (vi)', () => {
    const item = drawShape('div-reduce-times', 1, 'reduceTimesOp')[0] as PracticeItem;
    const story = renderArithmeticPrompt(item.story);
    expect(story).toMatch(/^Giảm \d+ (phút|m|ml|g) đi \d lần thì được bao nhiêu (phút|m|ml|g)\?$/);
    expect(renderArithmeticPrompt(choice(item.steps[0]).prompt)).toBe(
      'Để tìm kết quả, ta làm phép tính nào?',
    );
    const unit = story.split(' ')[2];
    const step1 = item.steps[1] as ReasoningStep;
    expect(renderArithmeticPrompt(step1.prompt)).toBe(`Kết quả là bao nhiêu ${unit}?`);
  });
});
