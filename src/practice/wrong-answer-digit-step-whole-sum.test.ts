// A column digit step asks for one digit ("8 + 3. Viết chữ số nào?"); a child
// who types the whole column sum (11) needs feedback naming that exact slip,
// not the generic carry check. The sentence says to carry the ten, so it only
// fits addition columns whose sum really is the typed two-digit number:
// subtraction columns have no column sum to type, and a hidden-digit step is
// not a column sum either.
import { afterEach, describe, expect, test } from 'vitest';
import { columnsOf } from '../arithmetic/add-sub-column-steps';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemForSkill } from './item-for-skill';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

afterEach(() => setLanguage('vi'));

const ADD_SKILLS = ['add-4digit', 'add-5digit', 'add-sub-column'];
const SUB_SKILLS = ['sub-4digit', 'sub-5digit', 'add-sub-column'];

interface DigitStep {
  readonly skillId: string;
  readonly tier: SkillTier;
  readonly seed: number;
  readonly stepIndex: number;
  readonly answer: number;
  readonly sumValue: number;
  readonly item: ReturnType<typeof itemForSkill>;
}

/** Every column digit step of one operation, across skills, tiers and seeds. */
function digitSteps(skills: string[], op: '+' | '−'): DigitStep[] {
  const out: DigitStep[] = [];
  for (const skillId of skills)
    for (const tier of [1, 2, 3] as SkillTier[])
      for (let seed = 1; seed <= 200; seed++) {
        const item = itemForSkill(skillId, mulberry32(seed), tier);
        if (item.story.key !== 'columnCalc' || item.story.params?.op !== op) continue;
        const a = item.story.params?.a;
        const b = item.story.params?.b;
        if (typeof a !== 'number' || typeof b !== 'number') continue;
        const cols = columnsOf(a, b, op);
        let col = 0;
        item.steps.forEach((step, stepIndex) => {
          if (step.kind !== 'number' || !step.prompt.key.startsWith('columnDigit')) return;
          const column = cols[col++];
          if (!column) return;
          out.push({
            skillId,
            tier,
            seed,
            stepIndex,
            answer: step.answer,
            sumValue: column.sumValue,
            item,
          });
        });
      }
  return out;
}

function explain(d: DigitStep, answer: number) {
  return explainWrongAnswer({
    skillId: d.skillId,
    tier: d.tier,
    item: d.item,
    stepIndex: d.stepIndex,
    answer,
    missNumber: 1,
  });
}

describe('column digit step, whole sum typed', () => {
  test('typing the whole column sum gets the one-digit feedback', () => {
    const carrying = digitSteps(ADD_SKILLS, '+').filter((d) => d.sumValue >= 10);
    for (const skillId of ADD_SKILLS)
      expect(
        carrying.filter((d) => d.skillId === skillId).length,
        `${skillId} carrying digit steps swept`,
      ).toBeGreaterThan(0);
    const violations = carrying
      .filter((d) => explain(d, d.sumValue)?.key !== 'digitStepWholeSum')
      .map(
        (d) =>
          `${d.skillId} t${d.tier} seed${d.seed} step${d.stepIndex}: typed ${d.sumValue}, ` +
          `want digitStepWholeSum, got ${explain(d, d.sumValue)?.key ?? 'null'}`,
      );
    expect(violations.slice(0, 20), `${violations.length} violations`).toEqual([]);
    expect(violations).toEqual([]);
  });

  test('a two-digit number that is not the column sum never gets it', () => {
    // answer + 20 keeps the ones digit but is never the column sum (≤ 19).
    const violations = digitSteps(ADD_SKILLS, '+')
      .filter((d) => explain(d, d.answer + 20)?.key === 'digitStepWholeSum')
      .map((d) => `${d.skillId} t${d.tier} seed${d.seed} step${d.stepIndex}`);
    expect(violations).toEqual([]);
  });

  test('subtraction columns never get the carry sentence', () => {
    const steps = digitSteps(SUB_SKILLS, '−');
    expect(steps.length).toBeGreaterThan(0);
    const violations = steps
      .filter((d) => explain(d, d.answer + 10)?.key === 'digitStepWholeSum')
      .map((d) => `${d.skillId} t${d.tier} seed${d.seed} step${d.stepIndex}`);
    expect(violations).toEqual([]);
  });

  test('hidden-digit steps never get it', () => {
    let checked = 0;
    const violations: string[] = [];
    for (const skillId of ['add-4digit', 'sub-4digit', 'add-5digit', 'sub-5digit'])
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 200; seed++) {
          const item = itemForSkill(skillId, mulberry32(seed), tier);
          if (item.story.key !== 'missingDigitColumn') continue;
          item.steps.forEach((step, stepIndex) => {
            if (step.kind !== 'number') return;
            checked++;
            const out = explainWrongAnswer({
              skillId,
              tier,
              item,
              stepIndex,
              answer: step.answer + 10,
              missNumber: 1,
            });
            if (out?.key === 'digitStepWholeSum')
              violations.push(`${skillId} t${tier} seed${seed} step${stepIndex}`);
          });
        }
    expect(checked).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });

  test('the sentence names the one-digit box and the carried ten, vi and en', () => {
    setLanguage('vi');
    expect(twa('digitStepWholeSum')).toBe(
      'Ô này chỉ viết một chữ số. Bạn viết chữ số cuối của tổng vừa tính, rồi nhớ 1 sang hàng bên trái nhé.',
    );
    setLanguage('en');
    expect(twa('digitStepWholeSum')).toBe(
      'This box takes one digit. Write the last digit of the sum you found and carry the 1 to the next column.',
    );
  });
});
