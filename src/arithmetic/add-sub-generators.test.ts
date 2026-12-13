// Arithmetic generators (phase 09): exact answers per story key, tier constraints
// (carries are the tier axis), ranges, deterministic per seed. RED-first: the
// generators, strings and ranges do not exist yet.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { dialogRenderable } from '../practice/item-for-skill';
import type { PracticeItem } from '../practice/practice-scene';
import { evalExpr } from '../reasoning/reasoning-test-oracles';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { columnsOf } from './add-sub-column-steps';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { renderArithmeticPrompt } from './arithmetic-strings';
import {
  equationMissingDigit,
  equationOperands,
  oracleAddCarries,
  oracleBorrowAcrossZero,
  oracleSubBorrows,
  stepValues,
  verdictTruth,
} from './arithmetic-test-oracles';
import { sweepArithmeticItem } from './arithmetic-test-sweep';

/** The phase-09 add/sub skills (the mul/div skills of phase 10 have their own test). */
const ADD_SUB_SKILLS = [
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
] as const;

const p = (i: PracticeItem, k: string): number => Number(i.story.params?.[k]);
const s = (i: PracticeItem, k: string): string => String(i.story.params?.[k]);
const values = (i: PracticeItem): number[] => stepValues(i);
const last = (i: PracticeItem): number | undefined => values(i).at(-1);

const stepAt = (i: PracticeItem, idx: number): ReasoningStep => {
  const step = i.steps[idx];
  if (!step) throw new Error(`missing step ${idx}`);
  return step;
};

const applyOp = (a: number, op: string, b: number): number => (op === '+' ? a + b : a - b);

/** Parse a missing-number expr ("a op b [op ?] = d"): the known part's value,
 *  the missing number, and the carries of the two-stage computation that finds
 *  it (first the known part, then d − first / first − d). */
function mentalMissingParts(expr: string): { first: number; missing: number; carries: number } {
  const [lhs, rhs] = expr.split(' = ');
  const d = Number(rhs);
  const tokens = (lhs ?? '').split(' ');
  const q = tokens.indexOf('?');
  if (q < 2) throw new Error(`mentalMissing: cannot parse ${expr}`);
  const opBefore = tokens[q - 1] as string;
  const known = tokens.slice(0, q - 1);
  let first = Number(known[0]);
  let carries = 0;
  for (let k = 1; k < known.length; k += 2) {
    const n = Number(known[k + 1]);
    carries += known[k] === '+' ? oracleAddCarries(first, n) : oracleSubBorrows(first, n);
    first = applyOp(first, known[k] as string, n);
  }
  const missing = opBefore === '+' ? d - first : first - d;
  carries += opBefore === '+' ? oracleSubBorrows(d, first) : oracleSubBorrows(first, d);
  return { first, missing, carries };
}

/** The unknown of a bare equation ("? + b = c" / "a − ? = c" / "? − b = c"),
 * with the pair behind it: [a, b, op]. */
function parseUnknown(text: string): [number, number, string] {
  const m1 = /^\? \+ (\d+) = (\d+)$/.exec(text);
  if (m1) return [Number(m1[2]) - Number(m1[1]), Number(m1[1]), '+'];
  const m2 = /^(\d+) − \? = (\d+)$/.exec(text);
  if (m2) return [Number(m2[1]), Number(m2[1]) - Number(m2[2]), '−'];
  const m3 = /^\? − (\d+) = (\d+)$/.exec(text);
  if (m3) return [Number(m3[1]) + Number(m3[2]), Number(m3[1]), '−'];
  throw new Error(`unknown equation does not parse: ${text}`);
}

/** The unknown's value: the first operand when it is the "?", else the second. */
function unknownAnswer(text: string): number {
  const [a, b] = parseUnknown(text);
  return text.startsWith('?') ? a : b;
}

/** M7 (T28): a classmate's claimed result — Đúng exactly when it is the true value. */
const checkClaim = (i: PracticeItem): void => {
  const step = stepAt(i, 0);
  if (step.kind !== 'verdict') throw new Error(`${i.story.key} step is not a verdict`);
  const truth = evalExpr(s(i, 'expr'));
  expect(step.answer).toBe(p(i, 'shown') === truth);
  if (!step.answer) expect(step.fix?.answer).toBe(truth);
};

/** M7 (T28): the second shape of a skill is checked as its first shape. */
const FIRST_SHAPE_KEY: Readonly<Record<string, string>> = {
  mentalCheck: 'mentalCalc',
  chainShopBuyBuy: 'chainCalc',
  chainShopBuySell: 'chainCalc',
  chainShopSellBuy: 'chainCalc',
  chainShopSellSell: 'chainCalc',
  missingDigitSmudge: 'missingDigit',
};

const asFirstShape = (i: PracticeItem): PracticeItem => {
  const key = FIRST_SHAPE_KEY[i.story.key];
  return key ? { ...i, story: { ...i.story, key } } : i;
};

/** Independent answers per story key, from the story params. */
const ORACLE: Record<string, (i: PracticeItem) => void> = {
  addCalc: (i) => expect(last(i)).toBe(p(i, 'a') + p(i, 'b')),
  subCalc: (i) => expect(last(i)).toBe(p(i, 'a') - p(i, 'b')),
  mentalCalc: (i) => expect(last(i)).toBe(evalExpr(s(i, 'expr'))),
  mentalCheck: checkClaim,
  chainCalc: (i) => {
    const first = applyOp(p(i, 'a'), s(i, 'op1'), p(i, 'b'));
    expect(values(i)).toEqual([first, applyOp(first, s(i, 'op2'), p(i, 'c'))]);
    expect(i.work).toEqual([first]);
  },
  wpAddHave: (i) => expect(last(i)).toBe(p(i, 'a') + p(i, 'b')),
  wpSubGive: (i) => expect(last(i)).toBe(p(i, 'a') - p(i, 'b')),
  wpTwoStepAdd: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') + p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpTwoStepLeft: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') - p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  // Big-number "give away" variants: same maths as wpSubGive / wpTwoStepLeft,
  // only the wording changes (hand out at school, sell at home / at the market).
  wpSubGiveOut: (i) => expect(last(i)).toBe(p(i, 'a') - p(i, 'b')),
  wpSubGiveLend: (i) => expect(last(i)).toBe(p(i, 'a') - p(i, 'b')),
  wpSubGiveHandout: (i) => expect(last(i)).toBe(p(i, 'a') - p(i, 'b')),
  wpSubGiveSell: (i) => expect(last(i)).toBe(p(i, 'a') - p(i, 'b')),
  wpTwoStepLeftOut: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') - p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpTwoStepLeftLend: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') - p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpTwoStepLeftHandout: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') - p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpTwoStepLeftSell: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') - p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  // Phase 8 frames: the story hides the answer — the missing addend (c − a),
  // the start amount (c − b after buying more, c + b after giving away).
  wpMissingAddend: (i) => expect(last(i)).toBe(p(i, 'c') - p(i, 'a')),
  wpStartUnknownAdd: (i) => expect(last(i)).toBe(p(i, 'c') - p(i, 'b')),
  wpStartUnknownSub: (i) => expect(last(i)).toBe(p(i, 'c') + p(i, 'b')),
  wpStartUnknownSubHandout: (i) => expect(last(i)).toBe(p(i, 'c') + p(i, 'b')),
  wpStartUnknownSubSell: (i) => expect(last(i)).toBe(p(i, 'c') + p(i, 'b')),
  // Owner-range table: harvest / produce variants — same maths as the buy
  // frames, only the wording changes (a garden harvests, a factory produces).
  wpAddHaveHarvest: (i) => expect(last(i)).toBe(p(i, 'a') + p(i, 'b')),
  wpTwoStepAddHarvest: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') + p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpTwoStepLeftHarvest: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') - p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpStartUnknownAddHarvest: (i) => expect(last(i)).toBe(p(i, 'c') - p(i, 'b')),
  wpAddHaveProduce: (i) => expect(last(i)).toBe(p(i, 'a') + p(i, 'b')),
  wpTwoStepAddProduce: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') + p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpTwoStepLeftProduce: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') - p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpStartUnknownAddProduce: (i) => expect(last(i)).toBe(p(i, 'c') - p(i, 'b')),
  wpStartUnknownSubLend: (i) => expect(last(i)).toBe(p(i, 'c') + p(i, 'b')),
  wpStartUnknownSubOut: (i) => expect(last(i)).toBe(p(i, 'c') + p(i, 'b')),
  wpSubGiveUse: (i) => expect(last(i)).toBe(p(i, 'a') - p(i, 'b')),
  wpTwoStepLeftUse: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') - p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpStartUnknownSubUse: (i) => expect(last(i)).toBe(p(i, 'c') + p(i, 'b')),
  // A shop or a store gets its goods in, and a collective needs some number
  // in all: same maths as the buy frames, only the wording changes.
  wpAddHaveRestock: (i) => expect(last(i)).toBe(p(i, 'a') + p(i, 'b')),
  wpTwoStepAddRestock: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') + p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpTwoStepLeftRestockSell: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') - p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpTwoStepLeftRestockOut: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b'), p(i, 'a') + p(i, 'b') - p(i, 'c')]);
    expect(i.work).toEqual([p(i, 'a') + p(i, 'b')]);
  },
  wpStartUnknownAddRestock: (i) => expect(last(i)).toBe(p(i, 'c') - p(i, 'b')),
  wpMissingAddendNeed: (i) => expect(last(i)).toBe(p(i, 'c') - p(i, 'a')),
  mentalMissing: (i) => expect(last(i)).toBe(mentalMissingParts(s(i, 'expr')).missing),
  wpCompare: (i) => {
    expect(p(i, 'a')).toBeGreaterThan(p(i, 'b'));
    expect(last(i)).toBe(p(i, 'a') - p(i, 'b'));
  },
  errorAdd: (i) => checkError(i, '+'),
  errorSub: (i) => checkError(i, '−'),
  missingDigit: (i) => {
    const missing = equationMissingDigit(s(i, 'equation'));
    expect(missing, 'equation parses to one missing digit').not.toBeUndefined();
    expect(last(i)).toBe(missing);
  },
  // Math plan Phase 1: the column form's digit answers (least-significant
  // first) reconstruct the true result of a op b.
  columnCalc: (i) => {
    const digits = i.steps
      .filter((st): st is ReasoningStep & { kind: 'number' } => st.kind === 'number')
      .map((st) => st.answer);
    const result = digits.reduce((total, d, idx) => total + d * 10 ** idx, 0);
    expect(result).toBe(s(i, 'op') === '+' ? p(i, 'a') + p(i, 'b') : p(i, 'a') - p(i, 'b'));
  },
  // Math plan Phase 2: the four new large forms.
  mentalRoundCalc: (i) =>
    expect(last(i)).toBe(s(i, 'op') === '+' ? p(i, 'a') + p(i, 'b') : p(i, 'a') - p(i, 'b')),
  threeSumCalc: (i) =>
    expect(last(i)).toBe(
      s(i, 'op') === '+' ? p(i, 'a') + p(i, 'b') + p(i, 'c') : p(i, 'a') - p(i, 'b') - p(i, 'c'),
    ),
  compareResults: (i) => {
    const step = stepAt(i, 0);
    if (step.kind !== 'choice') throw new Error('compare-results step is not a choice');
    const correct = step.options.find((o) => o.correct);
    if (!correct) throw new Error('compare-results has no correct option');
    const left = s(i, 'op') === '+' ? p(i, 'a') + p(i, 'b') : p(i, 'a') - p(i, 'b');
    const right = s(i, 'op') === '+' ? p(i, 'c') + p(i, 'd') : p(i, 'c') - p(i, 'd');
    const want = left < right ? 'cmpLt' : left === right ? 'cmpEq' : 'cmpGt';
    expect(correct.label.key).toBe(want);
  },
  wpCompareLarge: (i) => checkPickExtreme(i),
  pickExtreme4: (i) => checkPickExtreme(i),
  // Math plan Phase 3: the four new large forms.
  unknownEq: (i) => expect(last(i)).toBe(unknownAnswer(s(i, 'text'))),
  unknownEqFind: (i) => expect(last(i)).toBe(unknownAnswer(s(i, 'text'))),
  missingDigitColumn: (i) => {
    const hidden = String(i.story.params?.hidden ?? '')
      .split(',')
      .filter(Boolean);
    const steps = i.steps.filter(
      (st): st is ReasoningStep & { kind: 'number' } => st.kind === 'number',
    );
    expect(steps).toHaveLength(hidden.length);
    const cols = columnsOf(p(i, 'a'), p(i, 'b'), s(i, 'op') === '+' ? '+' : '−');
    hidden.forEach((h, idx) => {
      const [row, col] = h.split(':');
      const c = cols[Number(col)];
      if (!c) throw new Error(`missing-digit-column: no column ${col}`);
      const want = row === 'top' ? c.topDigit : row === 'bottom' ? c.bottomDigit : c.digit;
      expect(steps[idx]?.answer).toBe(want);
    });
  },
  filterThresholdStory: (i) => {
    const step = stepAt(i, 0);
    if (step.kind !== 'multi') throw new Error('filter-threshold step is not multi');
    const greater = step.prompt.key === 'filterGreater';
    const x = Number(step.prompt.params?.x);
    for (const o of step.options) {
      const result = evalExpr(String(o.label.params?.expr ?? ''));
      expect(o.correct).toBe(greater ? result > x : result < x);
    }
  },
  bracketExprSub: (i) => expect(last(i)).toBe(p(i, 'a') - (p(i, 'b') + p(i, 'c'))),
  bracketExprAdd: (i) => expect(last(i)).toBe(p(i, 'a') - p(i, 'b') + p(i, 'c')),
};

/** A pick-extreme item: the correct option is the asked extreme of the shown expressions. */
function checkPickExtreme(i: PracticeItem): void {
  const step = stepAt(i, 0);
  if (step.kind !== 'choice') throw new Error('pick-extreme step is not a choice');
  const correct = step.options.find((o) => o.correct);
  if (!correct) throw new Error('pick-extreme has no correct option');
  const exprs = ['expr1', 'expr2', 'expr3', 'expr4']
    .map((k) => i.story.params?.[k])
    .filter((e): e is string => typeof e === 'string' && e !== '');
  const results = exprs.map((e) => evalExpr(e));
  const want = step.prompt.key === 'askMaxResult' ? Math.max(...results) : Math.min(...results);
  expect(correct.label.key).toBe('num');
  expect(Number(correct.label.params?.n)).toBe(want);
}

/** A find-error item: the statement's truth is the answer; a false claim carries the fix. */
function checkError(i: PracticeItem, op: string): void {
  const correct = applyOp(p(i, 'a'), op, p(i, 'b'));
  const step = stepAt(i, 0);
  if (step.kind !== 'verdict') throw new Error('find-error step is not a verdict');
  expect(verdictTruth(step)).toBe(step.answer);
  if (step.answer) expect(p(i, 'shown')).toBe(correct);
  else {
    expect(p(i, 'shown')).not.toBe(correct);
    expect(step.fix?.answer).toBe(correct);
  }
}

/** Carries of the operation a story key's params describe (add or sub). */
function carriesOf(i: PracticeItem): number {
  const key = i.story.key;
  if (key === 'addCalc' || key === 'errorAdd') return oracleAddCarries(p(i, 'a'), p(i, 'b'));
  if (key === 'subCalc' || key === 'errorSub') return oracleSubBorrows(p(i, 'a'), p(i, 'b'));
  if (key === 'wpAddHave') return oracleAddCarries(p(i, 'a'), p(i, 'b'));
  if (key === 'wpTwoStepAdd')
    return (
      oracleAddCarries(p(i, 'a'), p(i, 'b')) + oracleAddCarries(p(i, 'a') + p(i, 'b'), p(i, 'c'))
    );
  if (key === 'wpTwoStepLeft')
    return (
      oracleAddCarries(p(i, 'a'), p(i, 'b')) + oracleSubBorrows(p(i, 'a') + p(i, 'b'), p(i, 'c'))
    );
  if (
    key === 'wpTwoStepLeftOut' ||
    key === 'wpTwoStepLeftLend' ||
    key === 'wpTwoStepLeftHandout' ||
    key === 'wpTwoStepLeftSell'
  )
    return (
      oracleAddCarries(p(i, 'a'), p(i, 'b')) + oracleSubBorrows(p(i, 'a') + p(i, 'b'), p(i, 'c'))
    );
  if (key === 'wpSubGive' || key === 'wpCompare') return oracleSubBorrows(p(i, 'a'), p(i, 'b'));
  if (
    key === 'wpSubGiveOut' ||
    key === 'wpSubGiveLend' ||
    key === 'wpSubGiveHandout' ||
    key === 'wpSubGiveSell'
  )
    return oracleSubBorrows(p(i, 'a'), p(i, 'b'));
  // Phase 8 frames: the carries of the hidden operation — a + b for the missing
  // addend and the start-unknown add, a − b for the start-unknown sub.
  if (key === 'wpMissingAddend') return oracleAddCarries(p(i, 'a'), p(i, 'c') - p(i, 'a'));
  if (key === 'wpStartUnknownAdd') return oracleAddCarries(p(i, 'c') - p(i, 'b'), p(i, 'b'));
  if (
    key === 'wpStartUnknownSub' ||
    key === 'wpStartUnknownSubHandout' ||
    key === 'wpStartUnknownSubSell'
  )
    return oracleSubBorrows(p(i, 'c') + p(i, 'b'), p(i, 'b'));
  // Owner-range table: harvest / produce variants, same carries as the buy frames.
  if (key === 'wpAddHaveHarvest' || key === 'wpAddHaveProduce')
    return oracleAddCarries(p(i, 'a'), p(i, 'b'));
  if (key === 'wpTwoStepAddHarvest' || key === 'wpTwoStepAddProduce')
    return (
      oracleAddCarries(p(i, 'a'), p(i, 'b')) + oracleAddCarries(p(i, 'a') + p(i, 'b'), p(i, 'c'))
    );
  if (key === 'wpTwoStepLeftHarvest' || key === 'wpTwoStepLeftProduce')
    return (
      oracleAddCarries(p(i, 'a'), p(i, 'b')) + oracleSubBorrows(p(i, 'a') + p(i, 'b'), p(i, 'c'))
    );
  if (key === 'wpStartUnknownAddHarvest' || key === 'wpStartUnknownAddProduce')
    return oracleAddCarries(p(i, 'c') - p(i, 'b'), p(i, 'b'));
  if (key === 'wpStartUnknownSubLend' || key === 'wpStartUnknownSubOut')
    return oracleSubBorrows(p(i, 'c') + p(i, 'b'), p(i, 'b'));
  if (key === 'wpSubGiveUse') return oracleSubBorrows(p(i, 'a'), p(i, 'b'));
  if (key === 'wpTwoStepLeftUse')
    return (
      oracleAddCarries(p(i, 'a'), p(i, 'b')) + oracleSubBorrows(p(i, 'a') + p(i, 'b'), p(i, 'c'))
    );
  if (key === 'wpStartUnknownSubUse') return oracleSubBorrows(p(i, 'c') + p(i, 'b'), p(i, 'b'));
  // Restock and need variants: the carries of the buy frames they reword.
  if (key === 'wpAddHaveRestock') return oracleAddCarries(p(i, 'a'), p(i, 'b'));
  if (key === 'wpTwoStepAddRestock')
    return (
      oracleAddCarries(p(i, 'a'), p(i, 'b')) + oracleAddCarries(p(i, 'a') + p(i, 'b'), p(i, 'c'))
    );
  if (key === 'wpTwoStepLeftRestockSell' || key === 'wpTwoStepLeftRestockOut')
    return (
      oracleAddCarries(p(i, 'a'), p(i, 'b')) + oracleSubBorrows(p(i, 'a') + p(i, 'b'), p(i, 'c'))
    );
  if (key === 'wpStartUnknownAddRestock') return oracleAddCarries(p(i, 'c') - p(i, 'b'), p(i, 'b'));
  if (key === 'wpMissingAddendNeed') return oracleAddCarries(p(i, 'a'), p(i, 'c') - p(i, 'a'));
  if (key === 'mentalMissing') return mentalMissingParts(s(i, 'expr')).carries;
  if (key === 'chainCalc') {
    const first = applyOp(p(i, 'a'), s(i, 'op1'), p(i, 'b'));
    const c1 =
      s(i, 'op1') === '+'
        ? oracleAddCarries(p(i, 'a'), p(i, 'b'))
        : oracleSubBorrows(p(i, 'a'), p(i, 'b'));
    const c2 =
      s(i, 'op2') === '+' ? oracleAddCarries(first, p(i, 'c')) : oracleSubBorrows(first, p(i, 'c'));
    return c1 + c2;
  }
  if (key === 'mentalCalc') {
    const nums = s(i, 'expr')
      .split(' ')
      .filter((t) => /^\d+$/.test(t))
      .map(Number);
    let total = 0;
    let acc = nums[0] ?? 0;
    const ops = s(i, 'expr')
      .split(' ')
      .filter((t) => t === '+' || t === '−');
    for (let k = 0; k < ops.length; k++) {
      const n = nums[k + 1] as number;
      total += ops[k] === '+' ? oracleAddCarries(acc, n) : oracleSubBorrows(acc, n);
      acc = applyOp(acc, ops[k] as string, n);
    }
    return total;
  }
  if (key === 'missingDigit') {
    const pair = equationOperands(s(i, 'equation'));
    if (!pair) throw new Error('missing-digit equation does not parse');
    const [a, b] = pair;
    return s(i, 'equation').includes('−') ? oracleSubBorrows(a, b) : oracleAddCarries(a, b);
  }
  // Math plan Phase 1: the column form's carries are the pair's carries.
  if (key === 'columnCalc') {
    return s(i, 'op') === '+'
      ? oracleAddCarries(p(i, 'a'), p(i, 'b'))
      : oracleSubBorrows(p(i, 'a'), p(i, 'b'));
  }
  // Math plan Phase 2: the new forms' carries are their expressions'
  // carries. tierCheck does not apply the ladder rule to these keys (the
  // form itself is the difficulty axis; the tier gates which forms appear).
  if (key === 'mentalRoundCalc') {
    return s(i, 'op') === '+'
      ? oracleAddCarries(p(i, 'a'), p(i, 'b'))
      : oracleSubBorrows(p(i, 'a'), p(i, 'b'));
  }
  if (key === 'threeSumCalc') {
    if (s(i, 'op') === '+') {
      return (
        oracleAddCarries(p(i, 'a'), p(i, 'b')) + oracleAddCarries(p(i, 'a') + p(i, 'b'), p(i, 'c'))
      );
    }
    return (
      oracleSubBorrows(p(i, 'a'), p(i, 'b')) + oracleSubBorrows(p(i, 'a') - p(i, 'b'), p(i, 'c'))
    );
  }
  if (key === 'compareResults') {
    const side = (x: number, y: number): number =>
      s(i, 'op') === '+' ? oracleAddCarries(x, y) : oracleSubBorrows(x, y);
    return side(p(i, 'a'), p(i, 'b')) + side(p(i, 'c'), p(i, 'd'));
  }
  if (key === 'wpCompareLarge' || key === 'pickExtreme4') {
    const exprs = ['expr1', 'expr2', 'expr3', 'expr4']
      .map((k) => i.story.params?.[k])
      .filter((e): e is string => typeof e === 'string' && e !== '');
    let total = 0;
    for (const expr of exprs) {
      const nums = expr
        .split(' ')
        .filter((t) => /^\d+$/.test(t))
        .map(Number);
      const op = expr.includes('+') ? '+' : '−';
      const a = nums[0] ?? 0;
      const b = nums[1] ?? 0;
      total += op === '+' ? oracleAddCarries(a, b) : oracleSubBorrows(a, b);
    }
    return total;
  }
  // Math plan Phase 3: the unknown's pair (parsed from the equation), the
  // missing-digit pair (its own params, like the column form), the four
  // threshold expressions, and the bracket's two operations.
  if (key === 'unknownEq' || key === 'unknownEqFind') {
    const [a, b, op] = parseUnknown(s(i, 'text'));
    return op === '+' ? oracleAddCarries(a, b) : oracleSubBorrows(a, b);
  }
  if (key === 'missingDigitColumn') {
    return s(i, 'op') === '+'
      ? oracleAddCarries(p(i, 'a'), p(i, 'b'))
      : oracleSubBorrows(p(i, 'a'), p(i, 'b'));
  }
  if (key === 'filterThresholdStory') {
    const exprs = ['expr1', 'expr2', 'expr3', 'expr4']
      .map((k) => i.story.params?.[k])
      .filter((e): e is string => typeof e === 'string' && e !== '');
    let total = 0;
    for (const expr of exprs) {
      const nums = expr
        .split(' ')
        .filter((t) => /^\d+$/.test(t))
        .map(Number);
      const op = expr.includes('+') ? '+' : '−';
      const a = nums[0] ?? 0;
      const b = nums[1] ?? 0;
      total += op === '+' ? oracleAddCarries(a, b) : oracleSubBorrows(a, b);
    }
    return total;
  }
  if (key === 'bracketExprSub') {
    return (
      oracleAddCarries(p(i, 'b'), p(i, 'c')) + oracleSubBorrows(p(i, 'a'), p(i, 'b') + p(i, 'c'))
    );
  }
  if (key === 'bracketExprAdd') {
    return (
      oracleSubBorrows(p(i, 'a'), p(i, 'b')) + oracleAddCarries(p(i, 'a') - p(i, 'b'), p(i, 'c'))
    );
  }
  throw new Error(`no carry rule for ${key}`);
}

/** The tier's carry rule, per skill family. */
function tierCheck(skillId: string, item: PracticeItem, tier: SkillTier): void {
  const where = `${skillId} t${tier}`;
  const carries = carriesOf(item);
  // Math plan Phase 2: the new large forms are not ladder-picked — their
  // operands do not follow the tier's carry profile (a round-thousand sum
  // carries at most once; a three-sum groups a round pair). The tier gates
  // which forms appear (see the LARGE_FORMS table test), and each form's
  // own test file verifies its invariants; the sweep still oracle-checks
  // every item below. Phase 3 adds the same early return for the
  // filter-threshold (four expressions) and bracket (two operations) forms.
  if (
    item.story.key === 'mentalRoundCalc' ||
    item.story.key === 'threeSumCalc' ||
    item.story.key === 'compareResults' ||
    item.story.key === 'wpCompareLarge' ||
    item.story.key === 'pickExtreme4' ||
    item.story.key === 'filterThresholdStory' ||
    item.story.key === 'bracketExprSub' ||
    item.story.key === 'bracketExprAdd'
  ) {
    return;
  }
  if (skillId === 'add-sub-mental-round') {
    const nums = s(item, 'expr')
      .split(' ')
      .filter((t) => /^\d+$/.test(t))
      .map(Number);
    if (tier === 1) {
      expect(nums.length, where).toBe(2);
      for (const n of nums) expect(n % 100, where).toBe(0);
    } else if (tier === 2) {
      expect(nums.length, where).toBe(2);
      for (const n of nums) expect(n % 10, where).toBe(0);
    } else {
      expect(nums.length, where).toBe(3);
      for (const n of nums) expect(n % 50, where).toBe(0);
    }
    return;
  }
  if (skillId === 'add-sub-1000-chain') {
    if (tier === 1) expect(carries, where).toBe(0);
    else if (tier === 2) expect(carries, where).toBe(1);
    else expect(carries, where).toBeGreaterThanOrEqual(2);
    return;
  }
  if (
    skillId === 'add-sub-1000-wp' ||
    skillId === 'add-sub-10000-wp' ||
    skillId === 'add-sub-100000-wp'
  ) {
    if (tier === 1) {
      expect(item.steps.length, where).toBe(1);
      expect(carries, where).toBe(0);
    } else if (tier === 2) {
      if (item.steps.length === 1) expect(carries, where).toBe(1);
      else expect(carries, where).toBe(0);
    } else if (item.steps.length === 1) {
      expect(carries, where).toBeGreaterThanOrEqual(2);
    } else {
      expect(carries, where).toBeGreaterThanOrEqual(1);
    }
    return;
  }
  if (skillId === 'add-sub-find-error' || skillId === 'add-missing-digit') {
    const isSub =
      item.story.key === 'subCalc' ||
      item.story.key === 'errorSub' ||
      (item.story.key === 'missingDigit' && s(item, 'equation').includes('−'));
    const pair =
      item.story.key === 'missingDigit'
        ? equationOperands(s(item, 'equation'))
        : [p(item, 'a'), p(item, 'b')];
    if (!pair) throw new Error(`${where}: no operands`);
    const [pa, pb] = pair as [number, number];
    if (tier === 1) expect(carries, where).toBe(0);
    else if (tier === 2) expect(carries, where).toBe(1);
    else if (isSub) expect(oracleBorrowAcrossZero(pa, pb), where).toBe(true);
    else expect(carries, where).toBeGreaterThanOrEqual(2);
    if (skillId === 'add-missing-digit') {
      const equation = s(item, 'equation').replace(/[\u202F ]/g, '');
      const [lhs, rhs] = equation.split('=');
      const op = (lhs ?? '').includes('+') ? '+' : '−';
      const [left, right] = (lhs ?? '').split(op);
      const blankIn = (right ?? '').includes('?')
        ? 'second'
        : (left ?? '').includes('?')
          ? 'first'
          : 'result';
      expect(blankIn, where).toBe(tier === 1 ? 'result' : tier === 2 ? 'second' : 'first');
      expect(rhs, where).toBeDefined();
    }
    return;
  }
  // Math plan Phase 3: the unknown's pair is ladder-picked, but its story
  // carries only the equation text — resolve the pair from the text and
  // apply the plain rule to it (the missing-digit form carries a and b as
  // params, so the plain rule below reads it directly).
  if (item.story.key === 'unknownEq' || item.story.key === 'unknownEqFind') {
    const [pa, pb, op] = parseUnknown(s(item, 'text'));
    const isSubPair = op === '−';
    if (tier === 1) expect(carries, where).toBe(0);
    else if (tier === 2) expect(carries, where).toBe(1);
    else if (isSubPair) expect(oracleBorrowAcrossZero(pa, pb), where).toBe(true);
    else expect(carries, where).toBeGreaterThanOrEqual(2);
    return;
  }
  // Plain add/sub skills: T1 no carries, T2 exactly one, T3 two carries (add) or a
  // borrow across a zero (sub).
  const isSub = item.story.key === 'subCalc';
  if (tier === 1) expect(carries, where).toBe(0);
  else if (tier === 2) expect(carries, where).toBe(1);
  else if (isSub) expect(oracleBorrowAcrossZero(p(item, 'a'), p(item, 'b')), where).toBe(true);
  else expect(carries, where).toBeGreaterThanOrEqual(2);
}

describe('arithmetic generators', () => {
  it('every skill generates a swept, oracle-checked item at every tier', () => {
    for (const id of ADD_SUB_SKILLS) {
      for (const tier of [1, 2, 3] as SkillTier[]) {
        for (let seed = 0; seed < 40; seed++) {
          const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
          sweepArithmeticItem(item, id, tier, seed);
          const check = ORACLE[item.story.key] ?? ORACLE[asFirstShape(item).story.key];
          expect(check, `${id} story ${item.story.key}`).toBeDefined();
          check?.(item.story.key in ORACLE ? item : asFirstShape(item));
          tierCheck(id, asFirstShape(item), tier);
        }
      }
    }
  });

  it('is deterministic per seed', () => {
    for (const id of ADD_SUB_SKILLS)
      for (const tier of [1, 2, 3] as SkillTier[])
        expect(arithmeticItemForSkill(id, mulberry32(7), tier)).toEqual(
          arithmeticItemForSkill(id, mulberry32(7), tier),
        );
  });

  it('renders in the dialog at every tier (scene-free items always render)', () => {
    for (const id of ADD_SUB_SKILLS)
      for (const tier of [1, 2, 3] as SkillTier[])
        expect(dialogRenderable(arithmeticItemForSkill(id, mulberry32(3), tier))).toBe(true);
  });

  it('a find-error item never shows a wrong result as true, nor a right one as false', () => {
    for (let seed = 0; seed < 200; seed++) {
      const item = arithmeticItemForSkill('add-sub-find-error', mulberry32(seed), 2);
      const step = stepAt(item, 0);
      if (step.kind !== 'verdict') throw new Error('not a verdict');
      expect(verdictTruth(step)).toBe(step.answer);
    }
  });
});

/** Big-number word-problem contexts: a word problem with any number ≥ 1000 belongs
 *  to a place that can hold that many — a school, a library, a shop, a warehouse,
 *  a farm, a factory — never to one child's marbles or flowers. Small numbers keep
 *  the personal nouns. */
const WP_SKILLS = ['add-sub-1000-wp', 'add-sub-10000-wp', 'add-sub-100000-wp'] as const;
const BIG_MARKERS = [
  'Trường',
  'Thư viện',
  'Nhà sách',
  'Cửa hàng trái cây',
  'Siêu thị',
  'Kho',
  'Vựa trái cây',
  'Nông trại',
  'Nhà máy',
];
const PERSONAL_NOUNS = ['viên bi', 'bông hoa'];

/** The numbers in a rendered story (SGK grouping spaces stripped first). */
function renderedNumbers(text: string): number[] {
  return text.replace(/[  ]/g, '').match(/\d+/g)?.map(Number) ?? [];
}

/** Two-step stories with a single purchase: has a, buys b, then gives / sells / hands out c. */
const ONE_PURCHASE_KEYS = [
  'wpTwoStepLeft',
  'wpTwoStepLeftOut',
  'wpTwoStepLeftLend',
  'wpTwoStepLeftHandout',
  'wpTwoStepLeftSell',
] as const;

describe('arithmetic add/sub word-problem contexts', () => {
  it('a word problem with any number ≥ 1000 uses a big-number context, never a personal noun', () => {
    setLanguage('vi');
    for (const id of WP_SKILLS)
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 40; seed++) {
          const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
          const story = renderArithmeticPrompt(item.story);
          const hasBig = renderedNumbers(story).some((n) => n >= 1000);
          // The answers are numbers the child sees too: a big result needs the
          // big context even when every number printed in the story is small.
          const bigAnswer = stepValues(item).some((v) => v >= 1000);
          if (hasBig || bigAnswer) {
            expect(
              BIG_MARKERS.some((m) => story.includes(m)),
              `${story}: number ≥ 1000 without a big-number context`,
            ).toBe(true);
            for (const noun of PERSONAL_NOUNS)
              expect(story, `${story}: personal noun ${noun}`).not.toContain(noun);
          }
        }
  });

  it('a word problem with a personal noun shows only numbers < 1000', () => {
    setLanguage('vi');
    for (const id of WP_SKILLS)
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 40; seed++) {
          const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
          const story = renderArithmeticPrompt(item.story);
          if (PERSONAL_NOUNS.some((n) => story.includes(n))) {
            for (const n of renderedNumbers(story))
              expect(n, `${story}: personal noun with ${n} ≥ 1000`).toBeLessThan(1000);
            for (const v of stepValues(item))
              expect(v, `${story}: personal noun with answer ${v} ≥ 1000`).toBeLessThan(1000);
          }
        }
  });

  // "The first purchase" implies a second one, so only the buy-twice story may say it; a
  // story that buys once and then gives or sells keeps "after buying more".
  it('step 1 names the first purchase only when the story buys twice', () => {
    const seen = { twice: 0, once: 0 };
    for (const id of WP_SKILLS)
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 200; seed++) {
          const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
          const twice = item.story.key === 'wpTwoStepAdd';
          const once = (ONE_PURCHASE_KEYS as readonly string[]).includes(item.story.key);
          if (!twice && !once) continue;
          seen[twice ? 'twice' : 'once'] += 1;
          const step = stepAt(item, 0);
          const where = `${id} t${tier} #${seed} (${item.story.key})`;
          expect(step.prompt.key, where).toBe(twice ? 'askAfterFirstBuy' : 'askAfterBuy');
          setLanguage('vi');
          const vi = renderArithmeticPrompt(step.prompt);
          setLanguage('en');
          const en = renderArithmeticPrompt(step.prompt);
          if (twice) {
            expect(vi, where).toMatch(/^Sau lần mua thứ nhất, /);
            expect(en, where).toMatch(/^After the first purchase, /);
          } else {
            expect(vi, where).not.toMatch(/thứ nhất/);
            expect(en, where).not.toMatch(/first purchase/i);
            expect(vi, where).toMatch(/^Sau khi mua thêm, /);
          }
        }
    setLanguage('vi');
    expect(seen.twice, 'buy-twice stories sampled').toBeGreaterThan(50);
    expect(seen.once, 'one-purchase stories sampled').toBeGreaterThan(50);
  });
});
