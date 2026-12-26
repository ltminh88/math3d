// One wrong digit in a column sum is a slip in that one column. The remark speaks of this column:
// it does not send the child back to setting out the whole sum, and when the digit is off by the
// 1 that was carried in or lent away, it says so.
import { afterEach, describe, expect, it } from 'vitest';
import { columnsOf } from '../arithmetic/add-sub-column-steps';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemForSkill } from './item-for-skill';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

const SKILLS = ['add-4digit', 'sub-4digit', 'add-5digit', 'sub-5digit', 'add-sub-column'];
const COLUMN: Record<string, string> = {
  columnDigitOnes: 'đơn vị',
  columnDigitTens: 'chục',
  columnDigitHundreds: 'trăm',
  columnDigitThousands: 'nghìn',
  columnDigitTenThousands: 'chục nghìn',
};

interface Miss {
  where: string;
  text: string;
  column: string;
  /** The 1 carried into this column (addition) or lent by it (subtraction) was forgotten. */
  forgotOne: boolean;
  sign: '+' | '−';
}

/** Every wrong digit 0–9 of every digit step of the five column skills. */
function misses(): Miss[] {
  const out: Miss[] = [];
  for (const skillId of SKILLS)
    for (const tier of [1, 2, 3] as SkillTier[])
      for (let seed = 1; seed <= 60; seed++) {
        const item = itemForSkill(skillId, mulberry32(seed), tier);
        const { a, b, op } = item.story.params ?? {};
        if (item.story.key !== 'columnCalc' || (op !== '+' && op !== '−')) continue;
        const columns = columnsOf(Number(a), Number(b), op);
        let col = 0;
        item.steps.forEach((step, stepIndex) => {
          const column = COLUMN[step.prompt.key];
          if (step.kind !== 'number' || column === undefined) return;
          const facts = columns[col++];
          for (let wrong = 0; wrong <= 9; wrong++) {
            if (wrong === step.answer) continue;
            const said = explainWrongAnswer({
              skillId,
              tier,
              item,
              stepIndex,
              answer: wrong,
              missNumber: 1,
            });
            const without1 = op === '+' ? (step.answer + 9) % 10 : (step.answer + 1) % 10;
            out.push({
              where: `${skillId} t${tier} seed ${seed} ${a} ${op} ${b}, ${column}: ${wrong}`,
              text: said ? twa(said.key, said.params) : '',
              column,
              forgotOne: facts?.carryIn === 1 && wrong === without1,
              sign: op,
            });
          }
        });
      }
  return out;
}

afterEach(() => setLanguage('vi'));

describe('one wrong digit in a column sum', () => {
  const all = misses();

  it('is met in both operations, with and without a forgotten 1', () => {
    for (const sign of ['+', '−'])
      for (const forgotOne of [true, false])
        expect(
          all.filter((m) => m.sign === sign && m.forgotOne === forgotOne).length,
        ).toBeGreaterThan(20);
  });

  it('gets a remark about its own column, never "set out the sum again"', () => {
    const wrong = all.filter(
      (m) => !m.text.toLowerCase().includes(`hàng ${m.column}`) || /đặt tính/.test(m.text),
    );
    expect(wrong.slice(0, 5)).toEqual([]);
  });

  it('is told about the 1 exactly when the digit is off by that 1', () => {
    const wrong = all.filter((m) => /(nhớ|bớt) 1/.test(m.text) !== m.forgotOne);
    expect(wrong.slice(0, 5)).toEqual([]);
  });

  it('never reads the right digit out', () => {
    // The only number a remark may name is the 1 that moves between the columns.
    const wrong = all.filter((m) => /\d/.test(m.text.replace(/(nhớ|bớt|vay) 1/g, '')));
    expect(wrong.slice(0, 5)).toEqual([]);
  });

  it('has an English sentence with the column in it', () => {
    setLanguage('en');
    expect(twa('digitStepThisColumn', { col: 'tens' })).toBe(
      'Look closely at the tens column and work it out again.',
    );
    // Two lines on the narrowest phone: under a hint, a third one was cut off there.
    expect(twa('digitStepThisColumn', { col: 'ten thousands' }).length).toBeLessThan(70);
  });
});
