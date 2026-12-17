// Math plan Phase 9 forms inside the expression skills: `compare-expr` in expr-order
// and `convenient` in expr-brackets, both from T2. T1 keeps the legacy item only.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import { reasoningItemForSkill } from './reasoning-item-for-skill';
import { evalExpr, numbersOfItem } from './reasoning-test-oracles';
import type { ReasoningItem, ReasoningStep } from './reasoning-types';

const SEEDS = 2000;
const draw = (id: string, seed: number, tier: SkillTier): ReasoningItem =>
  reasoningItemForSkill(id, mulberry32(seed), tier);

function choiceOf(step: ReasoningStep | undefined): Extract<ReasoningStep, { kind: 'choice' }> {
  if (step?.kind !== 'choice') throw new Error('expected a choice step');
  return step;
}
const sign = (x: number, y: number): string => (x < y ? '<' : x === y ? '=' : '>');

/** Value of an expression read strictly left to right, brackets ignored. */
function leftToRight(text: string): number {
  const tokens = text.replace(/[()]/g, '').split(' ');
  let v = Number(tokens[0]);
  for (let i = 1; i < tokens.length; i += 2) {
    const y = Number(tokens[i + 1]);
    const op = tokens[i];
    v = op === '+' ? v + y : op === '−' ? v - y : op === '×' ? v * y : v / y;
  }
  return v;
}

/** Every partial result a child computes stays within 0..100. */
function partialsInRange(text: string, where: string): void {
  for (const m of text.match(/\d+ [×:] \d+|\([^)]*\)/g) ?? []) {
    const v = evalExpr(m);
    expect(Number.isInteger(v) && v >= 0 && v <= 100, `${where}: ${m}`).toBe(true);
  }
  const v = evalExpr(text);
  expect(Number.isInteger(v) && v >= 0 && v <= 100, `${where}: ${text}`).toBe(true);
}

describe('expr-order: compare-expr form', () => {
  for (const tier of [1, 2, 3] as SkillTier[])
    it(`T${tier}: ${tier === 1 ? 'legacy only' : 'compare two expressions, one right sign'}`, () => {
      const answers = new Set<string>();
      let compares = 0;
      let traps = 0;
      const prints = new Set<number>();
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = draw('expr-order', seed, tier);
        // M1: the check form is a third form at every tier; only compare-expr items count here.
        if (
          item.story.key === 'exprValue' ||
          item.story.key === 'exprCheck' ||
          item.story.key === 'exprFilterStory'
        )
          continue;
        compares++;
        const where = `t${tier} #${seed}`;
        expect(item.story.key, where).toBe('compareExpr');
        const left = String(item.story.params?.left);
        const right = String(item.story.params?.right);
        partialsInRange(left, where);
        partialsInRange(right, where);
        for (const v of numbersOfItem(item)) expect(v <= 100, where).toBe(true);
        const step = choiceOf(item.steps[0]);
        expect(
          step.options.map((o) => o.label.params?.text),
          where,
        ).toEqual(['<', '=', '>']);
        const want = sign(evalExpr(left), evalExpr(right));
        expect(step.options.filter((o) => o.correct).map((o) => o.label.params?.text)).toEqual([
          want,
        ]);
        answers.add(want);
        const ltr = sign(leftToRight(left), leftToRight(right));
        for (const o of step.options.filter((x) => !x.correct)) {
          const tag = o.label.params?.text === ltr ? 'left-to-right' : 'wrong-sign';
          expect(o.misconception, where).toBe(tag);
          if (tag === 'left-to-right') traps++;
        }
        prints.add(itemFingerprint(item));
      }
      if (tier === 1) {
        expect(compares).toBe(0);
        return;
      }
      expect(compares).toBeGreaterThan(tier === 3 ? SEEDS / 8 : SEEDS / 4);
      expect([...answers].sort()).toEqual(['<', '=', '>']);
      expect(traps).toBeGreaterThan(compares / 4);
      expect(prints.size).toBeGreaterThanOrEqual(compares * 0.8);
    });

  it('"the side with brackets is bigger" is no shortcut: it holds in 35–65% of bracket pairs', () => {
    for (const tier of [2, 3] as SkillTier[]) {
      let pairs = 0;
      let bracketBigger = 0;
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = draw('expr-order', seed, tier);
        if (item.story.key !== 'compareExpr') continue;
        const sides = [String(item.story.params?.left), String(item.story.params?.right)];
        const withBrackets = sides.find((s) => s.includes('('));
        const plain = sides.find((s) => !s.includes('('));
        if (withBrackets === undefined || plain === undefined) continue;
        pairs++;
        if (evalExpr(withBrackets) > evalExpr(plain)) bracketBigger++;
      }
      expect(pairs, `t${tier}`).toBeGreaterThan(tier === 3 ? SEEDS / 16 : SEEDS / 8);
      expect(bracketBigger / pairs, `t${tier}`).toBeGreaterThanOrEqual(0.35);
      expect(bracketBigger / pairs, `t${tier}`).toBeLessThanOrEqual(0.65);
    }
  });
});

describe('expr-brackets: convenient form', () => {
  for (const tier of [1, 2, 3] as SkillTier[])
    it(`T${tier}: ${tier === 1 ? 'legacy only' : 'one grouping makes a round number'}`, () => {
      let convenient = 0;
      let mul = 0;
      const prints = new Set<number>();
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = draw('expr-brackets', seed, tier);
        // M1: the story-pick form is a third form at every tier; only convenient items count.
        if (
          item.story.key === 'exprValue' ||
          item.story.key === 'exprFilterStory' ||
          item.story.key.startsWith('exprBracketsStory')
        )
          continue;
        convenient++;
        const where = `t${tier} #${seed} ${item.story.params?.text}`;
        expect(item.story.key, where).toBe('convenientCalc');
        const text = String(item.story.params?.text);
        const terms = text.split(/ [+×] /).map(Number);
        expect(terms, where).toHaveLength(3);
        if (text.includes('×')) mul++;
        const value = evalExpr(text);
        expect(value <= 100, where).toBe(true);
        const way = choiceOf(item.steps[0]);
        expect(way.options, where).toHaveLength(3);
        const rounds = way.options.filter((o) => {
          const inside = /\(([^)]*)\)/.exec(String(o.label.params?.text))?.[1] ?? '';
          return evalExpr(inside) % 10 === 0;
        });
        expect(rounds, `${where} exactly one round pair`).toHaveLength(1);
        expect(rounds[0]?.correct, where).toBe(true);
        for (const o of way.options) {
          expect(evalExpr(String(o.label.params?.text)), where).toBe(value);
          if (!o.correct) expect(o.misconception, where).toBe('not-round-pair');
        }
        const last = item.steps[1];
        expect(last?.kind === 'number' ? last.answer : -1, where).toBe(value);
        prints.add(itemFingerprint(item));
      }
      if (tier === 1) {
        expect(convenient).toBe(0);
        return;
      }
      expect(convenient).toBeGreaterThan(tier === 3 ? SEEDS / 8 : SEEDS / 4);
      expect(mul).toBeGreaterThan(convenient / 10);
      expect(prints.size).toBeGreaterThanOrEqual(300);
    });
});

describe('Phase 9 expression forms keep the legacy item', () => {
  it('T2 and T3 still draw the legacy exprValue item for both skills', () => {
    // M1: ORDER_FORMS/BRACKET_FORMS now have 3 eligible forms at T2/T3
    // (value + compare-expr/convenient + check/story), so the legacy share is
    // ~1/3 of 200 draws (mean ~67, sd ~6.7) instead of ~1/2. R319: the
    // threshold stays 50 — the M1 change to 40 edited a test outside the
    // approved table, so it is reverted here.
    for (const id of ['expr-order', 'expr-brackets'])
      for (const tier of [2, 3] as SkillTier[]) {
        let legacy = 0;
        for (let seed = 0; seed < 200; seed++)
          if (draw(id, seed, tier).story.key === 'exprValue') legacy++;
        expect(legacy, `${id} t${tier}`).toBeGreaterThan(tier === 3 ? 35 : 50);
      }
  });
});
