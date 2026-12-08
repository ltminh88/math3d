// M7 (question variety): the second shape of mul-chain-operators (a classmate's
// chain result to judge), mul-div-zero-one (plates, ring toss, a box, from T1) and
// table-facts-compare (two class groups' bags/plates/vases, from T1).
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { explainWrongAnswer } from '../practice/wrong-answer-explanation';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { renderArithmeticPrompt } from './arithmetic-strings';
import { tablesOfTier } from './table-fact-pickers';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const SEEDS = 400;

const drawAll = (id: string, tier: SkillTier): PracticeItem[] =>
  Array.from({ length: SEEDS }, (_, seed) => arithmeticItemForSkill(id, mulberry32(seed), tier));

const num = (item: PracticeItem, name: string): number => Number(item.story.params?.[name]);
const step = (item: PracticeItem): ReasoningStep => item.steps[0] as ReasoningStep;

const textVi = (item: PracticeItem): string => {
  setLanguage('vi');
  return [item.story, ...item.steps.map((s) => s.prompt)].map(renderArithmeticPrompt).join(' ');
};

/** "a × b + c", "a × b − c" or "a + b × c" with × first. */
const evalChain = (expr: string): number => {
  const [x, o1, y, o2, z] = expr.split(' ');
  const [a, b, c] = [Number(x), Number(y), Number(z)];
  if (o1 === '×') return o2 === '+' ? a * b + c : a * b - c;
  return a + b * c;
};

const PLATES = ['zeroOnePlatesOne', 'zeroOneRingToss', 'zeroOneOneBox'];
const TEAMS = ['cmpCandyBags', 'cmpCakePlates', 'cmpFlowerVases'];

describe('M7 table and chain second shapes', () => {
  it('each skill shows its old and its new shape at every tier', () => {
    const cases: [string, string, readonly string[]][] = [
      ['mul-chain-operators', 'chainCalc', ['chainCheck']],
      ['mul-div-zero-one', 'zeroOneCalc', PLATES],
      ['table-facts-compare', 'tableCompare', TEAMS],
    ];
    for (const [id, oldKey, newKeys] of cases)
      for (const tier of TIERS) {
        const keys = new Set(drawAll(id, tier).map((i) => i.story.key));
        expect(keys.has(oldKey), `${id} t${tier}`).toBe(true);
        expect(
          newKeys.some((k) => keys.has(k)),
          `${id} t${tier}`,
        ).toBe(true);
      }
  });

  it('mul-chain check: the claim is the result or a real slip, the fix is the result', () => {
    for (const tier of TIERS)
      for (const item of drawAll('mul-chain-operators', tier)) {
        if (item.story.key !== 'chainCheck') continue;
        const s = step(item);
        if (s.kind !== 'verdict') throw new Error('chainCheck needs a verdict step');
        const expr = String(item.story.params?.expr);
        const truth = evalChain(expr);
        const shown = num(item, 'shown');
        expect(s.answer).toBe(shown === truth);
        expect(s.statement.params).toEqual({ text: expr, value: shown });
        expect(shown).toBeGreaterThan(0);
        expect(shown).toBeLessThanOrEqual(tier === 1 ? 10000 : 100000);
        if (!s.answer) expect(s.fix?.answer).toBe(truth);
        expect(textVi(item)).toMatch(/^\S+ tính: .+ = [\d\u202f]+\. Bạn \S+ tính đúng hay sai\?/);
      }
  });

  it('mul-div-zero-one plates: one orange each, 0 points a turn, one box', () => {
    for (const tier of TIERS)
      for (const item of drawAll('mul-div-zero-one', tier)) {
        if (!PLATES.includes(item.story.key)) continue;
        const n = num(item, 'n');
        expect(n).toBeGreaterThanOrEqual(2);
        expect(n).toBeLessThanOrEqual(10);
        const s = step(item);
        if (s.kind !== 'choice') throw new Error('plates need a choice step');
        const expected = item.story.key === 'zeroOneRingToss' ? 0 : n;
        const right = s.options.filter((o) => o.correct).map((o) => o.label.params?.n);
        expect(right).toEqual([expected]);
        const wrong = s.options.filter((o) => !o.correct);
        expect(wrong.length).toBeGreaterThanOrEqual(1);
        for (const o of wrong) expect(o.label.params?.n).not.toBe(expected);
      }
  });

  it('mul-div-zero-one ring toss reads naturally in Vietnamese', () => {
    const item = drawAll('mul-div-zero-one', 1).find(
      (i) => i.story.key === 'zeroOneRingToss',
    ) as PracticeItem;
    const name = item.story.params?.name;
    expect(textVi(item)).toBe(
      `Chơi ném vòng, ${name} ném ${num(item, 'n')} lượt, lượt nào cũng được 0 điểm. ` +
        `Hỏi ${name} được tất cả bao nhiêu điểm?`,
    );
  });

  it('table-facts-compare teams: the right team wins, tables follow the tier', () => {
    for (const tier of TIERS)
      for (const item of drawAll('table-facts-compare', tier)) {
        if (!TEAMS.includes(item.story.key)) continue;
        const [g1, p1, g2, p2] = ['g1', 'p1', 'g2', 'p2'].map((k) => num(item, k)) as number[];
        for (const per of [p1, p2]) expect(tablesOfTier(tier)).toContain(per);
        for (const g of [g1, g2]) {
          expect(g).toBeGreaterThanOrEqual(2);
          expect(g).toBeLessThanOrEqual(10);
        }
        const s = step(item);
        if (s.kind !== 'choice') throw new Error('teams need a choice step');
        const one = (g1 as number) * (p1 as number);
        const two = (g2 as number) * (p2 as number);
        const want = one > two ? 'optTeamOne' : one < two ? 'optTeamTwo' : 'optTeamsEqual';
        expect(s.options.filter((o) => o.correct).map((o) => o.label.key)).toEqual([want]);
        expect(s.options).toHaveLength(3);
        const naive =
          g1 === g2
            ? 'optTeamsEqual'
            : (g1 as number) > (g2 as number)
              ? 'optTeamOne'
              : 'optTeamTwo';
        for (const o of s.options)
          if (!o.correct && o.label.key === naive) expect(o.misconception).toBe('compare-factors');
        expect(textVi(item)).toMatch(/^Tổ Một .+ Tổ Hai .+ Tổ nào .+ hơn, hay hai tổ bằng nhau\?$/);
      }
  });

  it('a wrong plate answer is explained with the rule of its story', () => {
    const RULE: Record<string, string> = {
      zeroOnePlatesOne: 'ruleOneTimes',
      zeroOneRingToss: 'ruleZeroTimes',
      zeroOneOneBox: 'ruleDividedByOne',
    };
    const seen = new Set<string>();
    for (const item of drawAll('mul-div-zero-one', 1)) {
      const want = RULE[item.story.key];
      const s = step(item);
      if (!want || s.kind !== 'choice') continue;
      for (const o of s.options.filter((x) => !x.correct)) {
        const got = explainWrongAnswer({
          skillId: item.skillId,
          tier: item.tier,
          item,
          stepIndex: 0,
          answer: o.id,
          missNumber: 1,
        });
        expect(got).toEqual({ key: want, params: { n: num(item, 'n') } });
        seen.add(item.story.key);
      }
    }
    expect([...seen].sort()).toEqual(Object.keys(RULE).sort());
  });
});
