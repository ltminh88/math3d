// Wrong-answer feedback for the plain add/sub skills must keep the story's
// own sign: column/mental forms carry the sign in params.op, and the forms
// whose operands must not be restated (a hidden digit, three numbers, a
// bracket expression) fall back to the plain sentence instead of naming
// two operands with a guessed sign.
import { describe, expect, test } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { formatNumber } from '../numbers/numbers-format';
import type { StepAnswer } from '../reasoning/reasoning-step-answers';
import { itemForSkill } from './item-for-skill';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

const SKILLS = ['add-sub-1000', 'add-4digit', 'sub-4digit', 'add-5digit', 'sub-5digit'];
// Forms whose feedback must not restate the operands at all.
const PLAIN_ONLY = new Set([
  'missingDigitColumn',
  'threeSumCalc',
  'bracketExprAdd',
  'bracketExprSub',
]);

function storySign(key: string, params: Record<string, number | string> | undefined) {
  if (key === 'addCalc') return '+';
  if (key === 'subCalc') return '−';
  const op = params?.op;
  return op === '+' || op === '−' ? op : undefined;
}

describe('plain add/sub wrong-answer sign', () => {
  test('feedback sign matches the story and hidden digits stay hidden', () => {
    const violations: string[] = [];
    let checked = 0;
    for (const skillId of SKILLS)
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 200; seed++) {
          const item = itemForSkill(skillId, mulberry32(seed), tier);
          const { key, params } = item.story;
          const sign = storySign(key, params);
          item.steps.forEach((step, stepIndex) => {
            const wrongs: StepAnswer[] =
              step.kind === 'number'
                ? [step.answer + 1, step.answer + 10, step.answer + 100, step.answer - 1].filter(
                    (w) => w >= 0 && w !== step.answer,
                  )
                : step.kind === 'choice'
                  ? step.options.filter((o) => !o.correct).map((o) => o.id)
                  : step.kind === 'verdict'
                    ? [!step.answer]
                    : [];
            for (const answer of wrongs) {
              const out = explainWrongAnswer({
                skillId,
                tier,
                item,
                stepIndex,
                answer,
                missNumber: 1,
              });
              if (!out) continue;
              checked++;
              const where = `${skillId} t${tier} seed${seed} ${key} step${stepIndex}`;
              if (PLAIN_ONLY.has(key) && out.key !== 'carryFallbackPlain')
                violations.push(`${where}: ${key} explained as ${out.key}, want plain fallback`);
              const op = out.params?.op;
              if (sign && typeof op === 'string' && op !== sign)
                violations.push(`${where}: feedback op ${op}, story sign ${sign}`);
              if (sign === '+' && out.key === 'carryWrongOpSub')
                violations.push(`${where}: add story explained as subtraction`);
              if (sign === '−' && out.key === 'carryWrongOpAdd')
                violations.push(`${where}: sub story explained as addition`);
              if (key === 'missingDigitColumn') {
                const text = twa(out.key, out.params);
                for (const name of ['a', 'b'] as const) {
                  const v = params?.[name];
                  if (typeof v === 'number' && v >= 1000 && text.includes(formatNumber(v)))
                    violations.push(`${where}: feedback restates hidden operand ${name}`);
                }
              }
            }
          });
        }
    expect(checked).toBeGreaterThan(0);
    expect(violations.slice(0, 20), `${violations.length} violations`).toEqual([]);
    expect(violations).toEqual([]);
  });
});
