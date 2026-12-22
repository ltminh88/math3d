// Explanations must fit the step the child is on: a one-digit column step
// never names another column, a subtraction regroup is a borrow (not a carry),
// column wording stays off number-line/match/compare steps, and the
// value-matched sentences below only fire on the value they describe.
import { afterEach, describe, expect, test } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { StepAnswer } from '../reasoning/reasoning-step-answers';
import type { Misconception, PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

afterEach(() => setLanguage('vi'));

const explain = (it: PracticeItem, stepIndex: number, answer: StepAnswer) =>
  explainWrongAnswer({
    skillId: it.skillId,
    tier: it.tier,
    item: it,
    stepIndex,
    answer,
    missNumber: 1,
  });

const item = (
  skillId: string,
  story: PromptRef,
  steps: ReasoningStep[],
  work: number[] = [],
  scene?: PracticeItem['scene'],
): PracticeItem => ({ skillId, tier: 2, story, steps, work, ...(scene ? { scene } : {}) });

const num = (key: string, answer: number): ReasoningStep => ({
  kind: 'number',
  prompt: { key },
  answer,
});

const bugChoice = (
  skillId: string,
  story: PromptRef,
  bug: Misconception,
  wrong: number,
  right: number,
  promptKey = 'askChooseResult',
) =>
  item(skillId, story, [
    {
      kind: 'choice',
      prompt: { key: promptKey },
      options: [
        {
          id: 'w',
          label: { key: 'num', params: { n: wrong } },
          correct: false,
          misconception: bug,
        },
        { id: 'r', label: { key: 'num', params: { n: right } }, correct: true },
      ],
    },
  ]);

describe('digit steps name no other column', () => {
  const ASKED: Record<string, string> = {
    columnDigitOnes: 'đơn vị',
    columnDigitTens: 'chục',
    columnDigitHundreds: 'trăm',
    columnDigitThousands: 'nghìn',
    columnDigitTenThousands: 'chục nghìn',
  };
  const PLACES = ['chục nghìn', 'đơn vị', 'nghìn', 'trăm', 'chục'];

  test('sweep: explanation names only the asked column', () => {
    const violations: string[] = [];
    let checked = 0;
    for (const skillId of [
      'add-4digit',
      'sub-4digit',
      'add-5digit',
      'sub-5digit',
      'add-sub-column',
    ])
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 100; seed++) {
          const it = itemForSkill(skillId, mulberry32(seed), tier);
          it.steps.forEach((step, stepIndex) => {
            const asked = ASKED[step.prompt.key];
            if (step.kind !== 'number' || asked === undefined) return;
            for (const wrong of [step.answer + 10, step.answer + 20, (step.answer + 1) % 10]) {
              const out = explain(it, stepIndex, wrong);
              if (!out) continue;
              checked++;
              // digitStepWholeSum is pinned verbatim by its own test and names
              // the ones/tens; it is the one exempt sentence.
              if (out.key === 'digitStepWholeSum') continue;
              const text = twa(out.key, out.params).split(asked).join('');
              const other = PLACES.find((place) => place !== asked && text.includes(place));
              if (other)
                violations.push(
                  `${skillId} t${tier} seed${seed} step${stepIndex} asked ${asked}: ` +
                    `${out.key} names ${other} in "${twa(out.key, out.params)}"`,
                );
              if (wrong >= 10 && out.key !== 'digitStepOneColumn')
                violations.push(
                  `${skillId} t${tier} seed${seed} step${stepIndex}: two-digit ${wrong} got ${out.key}`,
                );
            }
          });
        }
    expect(checked).toBeGreaterThan(0);
    expect(violations.slice(0, 20), `${violations.length} violations`).toEqual([]);
  });

  test('carry check names the differing column, or falls back', () => {
    const sub = item('add-sub-1000', { key: 'subCalc', params: { a: 951, b: 319 } }, [
      num('askDiff', 632),
    ]);
    // The tens column lent 1 to the ones and was not reduced: too big by 10.
    expect(explain(sub, 0, 642)).toEqual({ key: 'carryCheckSubLent', params: { col: 'chục' } });
    const lent = item('add-sub-1000', { key: 'subCalc', params: { a: 202, b: 63 } }, [
      num('askDiff', 139),
    ]);
    expect(explain(lent, 0, 239)).toEqual({ key: 'carryCheckSubLent', params: { col: 'trăm' } });
    // Too small in the borrowing column itself: that column had to borrow.
    const borrow = item('add-sub-1000', { key: 'subCalc', params: { a: 908, b: 485 } }, [
      num('askDiff', 423),
    ]);
    expect(explain(borrow, 0, 413)).toEqual({ key: 'carryCheckSub', params: { col: 'chục' } });
    // 5 435 + 1 644 carries out of the hundreds; a tens slip is not that carry.
    const add = item('add-4digit', { key: 'addCalc', params: { a: 5435, b: 1644 } }, [
      num('askSum', 7079),
    ]);
    expect(explain(add, 0, 7089)?.key).toBe('carryFallback');
  });
});

describe('bug wording fits the format and the operation', () => {
  test('second regroup: subtraction borrows, addition carries', () => {
    const sub = bugChoice(
      'add-sub-bug-choice',
      { key: 'subCalc', params: { a: 476, b: 399 } },
      'second-regroup-dropped',
      177,
      77,
    );
    expect(explain(sub, 0, 'w')).toEqual({ key: 'bugSecondRegroupDroppedSub' });
    const add = bugChoice(
      'add-sub-bug-choice',
      { key: 'addCalc', params: { a: 385, b: 247 } },
      'second-regroup-dropped',
      532,
      632,
    );
    expect(explain(add, 0, 'w')).toEqual({ key: 'bugSecondRegroupDropped' });
  });

  test('number line / match / compare get their own sentence', () => {
    const story = { key: 'addCalc', params: { a: 385, b: 247 } };
    expect(
      explain(bugChoice('add-sub-number-line', story, 'forgot-carry', 522, 632), 0, 'w'),
    ).toEqual({ key: 'bugNumberLine' });
    expect(explain(bugChoice('add-sub-match', story, 'forgot-carry', 522, 632), 0, 'w')).toEqual({
      key: 'bugMatch',
    });
    expect(
      explain(
        bugChoice('add-sub-compare-estimate', story, 'forgot-carry', 522, 632, 'askCompareSign'),
        0,
        'w',
      ),
    ).toEqual({ key: 'bugCompareEstimate' });
    expect(
      explain(
        bugChoice('add-sub-compare-estimate', story, 'forgot-carry', 500, 600, 'askNearestHundred'),
        0,
        'w',
      ),
    ).toEqual({ key: 'bugEstimateHundred' });
  });
});

describe('value-matched sentences', () => {
  test('wp-divide-then-sub: writing the first number is not multiplying', () => {
    const it = item(
      'wp-divide-then-sub',
      { key: 'wpDivideThenSub', params: { a: 12, n: 3 } },
      [num('askOther', 4), num('askLeftOver', 8)],
      [4],
    );
    expect(explain(it, 1, 12)).toEqual({ key: 'wp2FirstNumberDivide' });
    // At n = 2 the first number is also a * n - a, so it keeps the
    // multiply-instead sentence (pinned by wrong-answer-reworded-stories).
    const two = item(
      'wp-divide-then-sub',
      { key: 'wpDivideThenSub', params: { a: 10, n: 2 } },
      [num('askOther', 5), num('askLeftOver', 5)],
      [5],
    );
    expect(explain(two, 1, 10)).toEqual({
      key: 'wp2MulInsteadDivide',
      params: { a: 10, n: 2 },
    });
  });

  test('remainder: at least three shares left keeps dividing', () => {
    const div = item('div-2d-1d-remainder', { key: 'remainderDiv', params: { a: 25, b: 3 } }, [
      num('askQuotient', 8),
      num('askRemainder', 1),
    ]);
    expect(explain(div, 1, 11)).toEqual({ key: 'remRemainderTooBigMany' });
    expect(explain(div, 1, 4)?.key).toBe('remRemainderTooBig');
    const floor = item('div-rem-floor', { key: 'divRemFloor', params: { total: 8, per: 5 } }, [
      num('askBoxes', 1),
      num('askLeft', 3),
    ]);
    expect(explain(floor, 1, 13)).toEqual({ key: 'remFloorLeftTooBigMany' });
    expect(explain(floor, 1, 6)?.key).toBe('remFloorLeftTooBig');
  });

  test('unknown wp: per-box number is the divisor, bare quotient stays', () => {
    const wp = item('unknown-mul-div-wp', { key: 'unknownWpDivBoxes', params: { p: 12, q: 4 } }, [
      num('askBoxesFilled', 3),
    ]);
    expect(explain(wp, 0, 4)).toEqual({ key: 'unknownGivenPerBoxWp' });
    const bare = item('unknown-mul-div', { key: 'unknownBare', params: { text: '12 : ? = 4' } }, [
      num('askUnknown', 3),
    ]);
    expect(explain(bare, 0, 4)?.key).toBe('unknownGivenNumberDivBoxes');
  });

  test('money: zero change and one dong over', () => {
    const it = item(
      'money-change-back',
      {
        key: 'changeStory',
        params: { name: 'An', count: 3, item: 'i:pen', price: '5 000', paid: '20 000' },
      },
      [num('askChange', 5000)],
      [5000],
    );
    expect(explain(it, 0, 0)).toEqual({ key: 'moneyChangeZero' });
    expect(explain(it, 0, 5001)).toEqual({ key: 'moneyPlusOne' });
  });
});
