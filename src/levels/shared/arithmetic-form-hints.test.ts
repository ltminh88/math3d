// Arithmetic skills in the practice dialog: rungs 2-3 say the rule of the question on screen,
// never the neutral line and never the answer. One skill stays neutral on purpose (pinned by
// reasoning-round-family-hints.test.ts), so it is left out of the sweep.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { arithmeticFormHint } from './arithmetic-form-hints';
import { ARITHMETIC_HINT_STRINGS } from './arithmetic-hint-strings';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

const SKILLS = [
  'add-sub-mental-round',
  'add-sub-1000',
  'add-sub-1000-wp',
  'add-sub-1000-chain',
  'add-4digit',
  'sub-4digit',
  'add-sub-10000-wp',
  'add-5digit',
  'sub-5digit',
  'add-sub-100000-wp',
  'add-sub-find-error',
  'add-missing-digit',
  'mul-tens-mental',
  'mul-2d-1d-wp',
  'div-2d-1d',
  'div-2d-1d-remainder',
  'div-tens-mental',
  'div-2d-1d-wp',
  'mul-3d-1d',
  'mul-hundreds-mental',
  'mul-3d-1d-wp',
  'div-3d-1d',
  'div-3d-1d-remainder',
  'div-hundreds-mental',
  'div-reduce-times',
  'mul-div-find-error',
  'mul-4d-1d',
  'mul-thousands-mental',
  'div-4d-1d',
  'div-4d-1d-remainder',
  'div-thousands-mental',
  'mul-5d-1d',
  'div-5d-1d',
  'div-5d-1d-remainder',
  'mul-div-large-wp',
  'add-sub-bug-choice',
  'add-sub-true-false',
  'add-sub-compare-estimate',
  'add-sub-number-line',
  'add-sub-bar-model-wp',
  'add-sub-column',
  'add-sub-match',
  'add-sub-10000-bug-choice',
  'add-sub-100000-bug-choice',
  'mul-div-zero-one',
  'table-facts-compare',
];
const TIERS: readonly SkillTier[] = [1, 2, 3];

/** First item of the skill whose story and step prompt match, over tiers and seeds. */
function find(id: string, story: string, ask: string): [PracticeItem, number] {
  for (const tier of TIERS)
    for (let seed = 1; seed <= 200; seed++) {
      const item = itemForSkill(id, mulberry32(seed), tier);
      const index = playableSteps(item).findIndex((s) => s.prompt.key === ask);
      if (item.story.key === story && index >= 0) return [item, index];
    }
  throw new Error(`${id} ${story} ${ask}: never came up`);
}

describe('arithmetic form hints', () => {
  it('each kind of question gets its own pair of rungs', () => {
    const cases: [string, string, string, string, string][] = [
      // skill, story, prompt, rung 2 key, rung 3 key
      ['add-4digit', 'columnCalc', 'columnDigitOnes', 'lookColumnDigitAdd', 'planColumnDigitAdd'],
      ['sub-4digit', 'columnCalc', 'columnDigitOnes', 'lookColumnDigitSub', 'planColumnDigitSub'],
      ['add-4digit', 'columnCalc', 'askCarry', 'lookCarry', 'planCarry'],
      ['sub-4digit', 'columnCalc', 'askBorrowOnes', 'lookBorrow', 'planBorrow'],
      ['add-4digit', 'mentalRoundCalc', 'askSum', 'lookMentalRound', 'planMentalRound'],
      ['mul-tens-mental', 'mentalCalc', 'askResult', 'lookMentalMul', 'planMentalMul'],
      ['div-hundreds-mental', 'mentalCalc', 'askResult', 'lookMentalDiv', 'planMentalDiv'],
      ['mul-3d-1d', 'mulCalc', 'askProduct', 'lookMulColumn', 'planMulColumn'],
      ['div-3d-1d', 'divCalc', 'askQuotient', 'lookDivColumn', 'planDivColumn'],
      ['div-3d-1d-remainder', 'divRemainderCalc', 'askQuotient', 'lookDivRem', 'planDivRem'],
      ['div-3d-1d-remainder', 'divRemainderCalc', 'askRemainder', 'lookDivRem', 'planRemainder'],
      ['div-3d-1d-remainder', 'divRemPick', 'askRightResult', 'lookRemCheck', 'planRemCheck'],
      [
        'div-3d-1d',
        'divDigitsFirst',
        'askQuotientDigits',
        'lookQuotientDigits',
        'planQuotientDigits',
      ],
      [
        'mul-3d-1d',
        'checkFindDividend',
        'askDividend',
        'lookFindDividend',
        'planFindDividendShort',
      ],
      ['add-sub-find-error', 'errorAdd', 'isNameTrue', 'lookFindError', 'planFindError'],
      ['add-sub-find-error', 'errorAdd', 'askCorrect', 'lookColumnAdd', 'planColumnAdd'],
      [
        'add-missing-digit',
        'missingDigit',
        'askMissingDigit',
        'lookMissingDigit',
        'planMissingDigit',
      ],
      [
        'mul-3d-1d',
        'missingDigitEq',
        'askMissingDigit',
        'lookMissingDigitMul',
        'planMissingDigitMul',
      ],
      [
        'div-3d-1d',
        'missingDigitEq',
        'askMissingDigit',
        'lookMissingDigitDiv',
        'planMissingDigitDiv',
      ],
      ['add-sub-1000-wp', 'wpAddHave', 'askTotal', 'lookWpAdd', 'planWpAdd'],
      ['add-sub-1000-wp', 'wpSubGiveSell', 'askLeft', 'lookWpSub', 'planWpSub'],
      ['add-sub-1000-wp', 'wpCompare', 'askMore', 'lookWpCompare', 'planWpCompare'],
      ['add-sub-1000-wp', 'wpMissingAddendNeed', 'askNeedBuy', 'lookWpNeed', 'planWpNeed'],
      ['add-sub-1000-wp', 'wpStartUnknownAdd', 'askStart', 'lookWpStartAdd', 'planWpStartAdd'],
      ['add-sub-1000-wp', 'wpStartUnknownSubSell', 'askStart', 'lookWpStartSub', 'planWpStartSub'],
      ['add-sub-1000-wp', 'wpTwoStepAdd', 'askAfterFirstBuy', 'lookWpTwoFirst', 'planWpTwoFirst'],
      ['add-sub-1000-wp', 'wpTwoStepAdd', 'askFinalTotal', 'lookWpTwoSecond', 'planWpTwoSecond'],
      ['mul-2d-1d-wp', 'wpMulGroups', 'askTotal', 'lookWpMulGroups', 'planWpMulGroups'],
      ['mul-3d-1d-wp', 'wpMulTimesBooks', 'askTotalBooks', 'lookWpMulTimes', 'planWpMulTimes'],
      [
        'mul-3d-1d-wp',
        'wpMulThenSubBooks',
        'askTotalBoughtBooks',
        'lookWpMulGroups',
        'planWpMulGroups',
      ],
      [
        'mul-3d-1d-wp',
        'wpMulThenSubRice',
        'askFinalLeftBig',
        'lookWpMulThenSub',
        'planWpMulThenSub',
      ],
      ['mul-tens-mental', 'errorMul', 'askCorrect', 'lookMentalMul', 'planMentalMul'],
      ['div-tens-mental', 'errorDiv', 'askCorrect', 'lookMentalDiv', 'planMentalDiv'],
      ['div-2d-1d-wp', 'wpDivShare', 'askEach', 'lookWpDivShare', 'planWpDivShare'],
      ['div-2d-1d-wp', 'wpDivGroups', 'askFullGroups', 'lookWpDivGroups', 'planWpDivGroups'],
      ['div-2d-1d-wp', 'wpDivGroups', 'askLeftover', 'lookWpLeftover', 'planWpLeftover'],
      ['div-2d-1d-wp', 'wpDivBoxes', 'askFullBoxes', 'lookWpDivGroups', 'planWpDivGroups'],
      ['div-2d-1d-wp', 'wpDivBoxes', 'askBoxes', 'lookWpBoxesNeeded', 'planWpBoxesNeeded'],
      ['div-2d-1d-wp', 'wpDivGroups', 'askGroups', 'lookWpBoxesNeeded', 'planWpBoxesNeeded'],
      ['mul-div-large-wp', 'wpMoneyChange', 'askSpent', 'lookWpSpent', 'planWpSpent'],
      ['mul-div-large-wp', 'wpMoneyChange', 'askChange', 'lookWpChange', 'planWpChange'],
      [
        'add-4digit',
        'compareResults',
        'askCompareSign',
        'lookCompareResults',
        'planCompareResults',
      ],
      ['add-4digit', 'pickExtreme4', 'askMaxResult', 'lookPickExtreme', 'planPickBiggest'],
      ['add-4digit', 'pickExtreme4', 'askMinResult', 'lookPickExtreme', 'planPickSmallest'],
      ['add-4digit', 'filterThresholdStory', 'filterGreater', 'lookFilter', 'planFilter'],
      [
        'add-sub-compare-estimate',
        'estimateCalc',
        'askNearestHundred',
        'lookEstimate',
        'planEstimate',
      ],
      [
        'add-sub-compare-estimate',
        'compareCalc',
        'askCompareSign',
        'lookCompareCalc',
        'planCompareCalc',
      ],
      ['add-sub-number-line', 'numberLineJumps', 'askLanding', 'lookNumberLine', 'planNumberLine'],
      [
        'add-sub-bar-model-wp',
        'barModelTotal',
        'askUnknownBar',
        'lookBarUnknown',
        'planBarUnknown',
      ],
      ['add-sub-bar-model-wp', 'barModelTotal', 'askBarOpTotal', 'lookBarOp', 'planBarOp'],
      ['add-sub-bar-model-wp', 'barModelPart', 'askBarOpPart', 'lookBarOp', 'planBarOp'],
      ['add-sub-bar-model-wp', 'barModelPart', 'askUnknownPart', 'lookBarPart', 'planBarPart'],
      ['add-sub-match', 'matchAddSub', 'matchAddSubPrompt', 'lookMatch', 'planMatch'],
      ['add-sub-bug-choice', 'addCalc', 'askChooseResult', 'lookBugChoice', 'planBugChoice'],
      [
        'mul-div-zero-one',
        'zeroOnePlatesOne',
        'askPlatesOranges',
        'lookZeroOneMul',
        'planZeroOneMul',
      ],
      ['mul-div-zero-one', 'zeroOneOneBox', 'askOneBoxCakes', 'lookZeroOneDiv', 'planZeroOneDiv'],
      ['mul-div-zero-one', 'errorDiv', 'askCorrect', 'lookZeroOneDiv', 'planZeroOneDiv'],
      [
        'table-facts-compare',
        'tableCompare',
        'askCompareSign',
        'lookTableCompare',
        'planTableCompare',
      ],
      ['table-facts-compare', 'cmpCandyBags', 'askTeamMoreCandy', 'lookTableTeam', 'planTableTeam'],
      [
        'table-facts-compare',
        'factorPairStory',
        'askFactorPair',
        'lookFactorPair',
        'planFactorPair',
      ],
      ['table-facts-compare', 'gridReadStory', 'askGridCell', 'lookGridRead', 'planGridRead'],
      ['div-reduce-times', 'wpReduceTimes', 'askResult', 'lookReduceWp', 'planReduceWp'],
      ['div-reduce-times', 'reduceTimesOp', 'askWhichCalc', 'lookReduceTimes', 'planReduceTimes'],
      ['add-5digit', 'bracketExprAdd', 'askResult', 'lookBracket', 'planBracket'],
      ['add-4digit', 'threeSumCalc', 'askSum', 'lookThreeAdd', 'planThreeCalc'],
      ['sub-4digit', 'threeSumCalc', 'askResult', 'lookThreeSub', 'planThreeCalc'],
      [
        'add-sub-mental-round',
        'mentalCheck',
        'isNameMentalTrue',
        'lookMentalCheck',
        'planMentalCheck',
      ],
    ];
    for (const [id, story, ask, look, plan] of cases) {
      const [item, index] = find(id, story, ask);
      expect(arithmeticFormHint(item, index), `${id} ${story} ${ask}`).toEqual([look, plan]);
    }
  });

  it('a missing number gets the rule for the number that is missing', () => {
    const pairOf = (id: string, story: string, ask: string, text: string) => {
      for (const tier of TIERS)
        for (let seed = 1; seed <= 200; seed++) {
          const item = itemForSkill(id, mulberry32(seed), tier);
          const index = playableSteps(item).findIndex((s) => s.prompt.key === ask);
          if (
            item.story.key === story &&
            index >= 0 &&
            String(item.story.params?.expr ?? item.story.params?.text ?? '').includes(text)
          )
            return arithmeticFormHint(item, index);
        }
      throw new Error(`${id} ${text}: never came up`);
    };
    expect(pairOf('add-4digit', 'unknownEq', 'askUnknown', '? +')).toEqual([
      'lookMissingAddend',
      'planMissingAddend',
    ]);
    expect(pairOf('sub-4digit', 'unknownEq', 'askUnknown', '− ? =')).toEqual([
      'lookMissingSubtrahend',
      'planMissingSubtrahend',
    ]);
    expect(pairOf('mul-tens-mental', 'mentalCalc', 'askMissingNumber', '□ ×')).toEqual([
      'lookUnknown',
      'planTryBox',
    ]);
    expect(pairOf('div-tens-mental', 'mentalCalc', 'askMissingNumber', '□ :')).toEqual([
      'lookFindDividend',
      'planTryBox',
    ]);
    expect(pairOf('div-tens-mental', 'mentalCalc', 'askMissingDigit', ': □')).toEqual([
      'lookFindDivisor',
      'planTryBox',
    ]);
  });

  it('no skill in the group falls back to the neutral line, and no hint states the answer', () => {
    // A fixed law may name 0, 1 or 10 (the carry, the zero-one rules, the extra
    // box): only these keys, and only when the answer is that fixed number.
    const FIXED_NUMBER_KEYS = new Set([
      'lookColumnAdd',
      'lookColumnSub',
      'planColumnSub',
      'lookCarry',
      'planCarry',
      'lookBorrow',
      'lookColumnDigitAdd',
      'planColumnDigitAdd',
      'lookColumnDigitSub',
      'planMentalRound',
      'planMentalMul',
      'planMentalDiv',
      'planDivColumn',
      'planWpBoxesNeeded',
      'lookZeroOneMul',
      'planZeroOneMul',
      'lookZeroOneDiv',
      'planZeroOneDiv',
      'planQuotientDigits',
    ]);
    const neutral = [trr('lookAny'), trr('planAny')];
    const wrong: string[] = [];
    for (const id of SKILLS)
      for (const tier of TIERS)
        for (let seed = 1; seed <= 200; seed++) {
          const item = itemForSkill(id, mulberry32(seed), tier);
          playableSteps(item).forEach((step, index) => {
            for (const rung of [2, 3]) {
              const text = reasoningHint(item, rung, index);
              if (neutral.includes(text))
                wrong.push(`${id} t${tier} s${seed} ${item.story.key} step ${index} rung ${rung}`);
              const key = arithmeticFormHint(item, index)?.[rung - 2];
              const fixedLaw =
                step.kind === 'number' &&
                [0, 1, 10].includes(step.answer) &&
                key !== undefined &&
                FIXED_NUMBER_KEYS.has(key);
              if (
                step.kind === 'number' &&
                !fixedLaw &&
                new RegExp(`(?<!\\d)${step.answer}(?!\\d)`).test(text)
              )
                wrong.push(
                  `${id} t${tier} s${seed} step ${index} rung ${rung} says ${step.answer}: ${text}`,
                );
            }
          });
        }
    expect(wrong.slice(0, 8)).toEqual([]);
  });

  it('“cần ít nhất” always gets the extra-box pair, at every step', () => {
    let seen = 0;
    let firstStep = 0;
    for (const tier of TIERS)
      for (let seed = 1; seed <= 200; seed++) {
        const item = itemForSkill('div-2d-1d-wp', mulberry32(seed), tier);
        playableSteps(item).forEach((step, index) => {
          if (step.prompt.key !== 'askBoxes' && step.prompt.key !== 'askGroups') return;
          seen++;
          if (index === 0) firstStep++;
          expect(arithmeticFormHint(item, index), `${item.story.key} step ${index}`).toEqual([
            'lookWpBoxesNeeded',
            'planWpBoxesNeeded',
          ]);
        });
      }
    expect(seen).toBeGreaterThan(0);
    expect(firstStep).toBeGreaterThan(0);
  });

  it('a three-number mental missing gets its own pair, not the two-number rule', () => {
    let seen = 0;
    for (const tier of TIERS)
      for (let seed = 1; seed <= 200; seed++) {
        const item = itemForSkill('add-sub-mental-round', mulberry32(seed), tier);
        if (item.story.key !== 'mentalMissing') continue;
        const expr = String(item.story.params?.expr ?? '');
        if (expr.split(' ').length < 7) continue;
        seen++;
        expect(arithmeticFormHint(item, 0), expr).toEqual([
          'lookMentalMissingThree',
          'planMentalMissingThree',
        ]);
      }
    expect(seen).toBeGreaterThan(0);
  });

  it('the bar sign choice names no operation in either rung', () => {
    for (const [story, ask] of [
      ['barModelTotal', 'askBarOpTotal'],
      ['barModelPart', 'askBarOpPart'],
    ] as const) {
      const [item, index] = find('add-sub-bar-model-wp', story, ask);
      expect(arithmeticFormHint(item, index)).toEqual(['lookBarOp', 'planBarOp']);
      for (const rung of [2, 3])
        expect(reasoningHint(item, rung, index)).not.toMatch(/cộng|trừ|nhân|chia/);
    }
  });

  it('no sentence writes 0 or 1 as a word, and none has a double full stop', () => {
    const bad: string[] = [];
    for (const [key, text] of Object.entries(ARITHMETIC_HINT_STRINGS.vi))
      for (const banned of ['số không', 'với không', 'với một', '..'])
        if (text.includes(banned)) bad.push(`${key}: ${text}`);
    expect(bad).toEqual([]);
  });

  it('the column digit step gets the pair for its operation', () => {
    const [addItem, addIndex] = find('add-4digit', 'columnCalc', 'columnDigitHundreds');
    expect(arithmeticFormHint(addItem, addIndex)).toEqual([
      'lookColumnDigitAdd',
      'planColumnDigitAdd',
    ]);
    const [subItem, subIndex] = find('sub-4digit', 'columnCalc', 'columnDigitHundreds');
    expect(arithmeticFormHint(subItem, subIndex)).toEqual([
      'lookColumnDigitSub',
      'planColumnDigitSub',
    ]);
  });

  it('zero-one missing picks the rule by the sign in the question', () => {
    const pairFor = (sign: string) => {
      for (const tier of TIERS)
        for (let seed = 1; seed <= 200; seed++) {
          const item = itemForSkill('mul-div-zero-one', mulberry32(seed), tier);
          if (
            item.story.key === 'zeroOneMissing' &&
            String(item.story.params?.expr ?? '').includes(sign)
          )
            return arithmeticFormHint(item, 0);
        }
      throw new Error(`zeroOneMissing ${sign}: never came up`);
    };
    expect(pairFor('×')).toEqual(['lookZeroOneMul', 'planZeroOneMissing']);
    expect(pairFor(':')).toEqual(['lookZeroOneDiv', 'planZeroOneMissing']);
  });

  it('every sentence fits a low landscape phone, in both languages', () => {
    const long: string[] = [];
    for (const lang of ['vi', 'en'] as const)
      for (const [key, text] of Object.entries(ARITHMETIC_HINT_STRINGS[lang]))
        if (text.length > 79) long.push(`${lang} ${key} ${text.length}: ${text}`);
    expect(long).toEqual([]);
  });
});
