// Column steps (Math plan Phase 1 — split from add-sub-column-generator.ts,
// no behaviour change): the column-by-column computation of `a op b` and the
// steps the child works through, one digit at a time.
//
// The regroup question sits at a different point for each operation (R121):
// addition asks it AFTER the digit ("5 + 7 = 12, viết 2 nhớ 1"), subtraction
// asks it BEFORE ("3 không trừ được 8, vay 1 → 13 − 8 = 5"). Asking the
// borrow after the digit would show the child "3 − 8 = ?" for an answer of 5,
// a wrong calculation on screen. The borrow question names its column and
// shows the raw column ("3 − 8", "0 − 1 − 5"); the digit prompt then shows
// the calculation as the child performs it, borrowed top included ("13 − 8",
// "10 − 1 − 5") — never the result. The scene likewise never pre-draws the
// true carry marks (see column-calc-scene-types.ts). The regroup question is
// a choice, not a verdict: a verdict would ask the child to call a correct
// calculation "Sai" whenever the column does not regroup (R119.1).
//
// A choice follows EVERY column but the last, whether it regroups or not. A
// choice only after regrouping columns would teach the child that
// "choice ⟺ carry" and answer itself. No choice follows the most significant
// column: the capped result never regroups out of it, so the question would
// always be "Không".
import type { ChoiceOption, Misconception, ReasoningStep } from '../reasoning/reasoning-types';
import type { AddSubOp } from './add-sub-bug-catalogue';
import { ref } from './arithmetic-distractors';

/** One column's computed facts, least-significant-first (col 0 = units). */
export interface ColumnStep {
  readonly col: number;
  readonly topDigit: number;
  readonly bottomDigit: number;
  readonly carryIn: 0 | 1;
  /** The result digit the child writes in this column. */
  readonly digit: number;
  /** Whether this column regroups out (carry for +, borrow for −). */
  readonly carryOut: boolean;
  /** The column's computation as the child performs it ("5 + 7", "13 − 8"). */
  readonly sumText: string;
  /** The column's computed value (the sum for +, the borrowed difference for −). */
  readonly sumValue: number;
}

const digitAt = (n: number, col: number): number => Math.floor(n / 10 ** col) % 10;

/** The column-by-column computation of `a op b`, units first. */
export function columnsOf(a: number, b: number, op: AddSubOp): readonly ColumnStep[] {
  const result = op === '+' ? a + b : a - b;
  const n = Math.max(String(a).length, String(b).length, String(result).length);
  const out: ColumnStep[] = [];
  let carry = 0;
  for (let col = 0; col < n; col++) {
    const topDigit = digitAt(a, col);
    const bottomDigit = digitAt(b, col);
    const carryIn = carry as 0 | 1;
    if (op === '+') {
      const sum = topDigit + bottomDigit + carryIn;
      out.push({
        col,
        topDigit,
        bottomDigit,
        carryIn,
        digit: sum % 10,
        carryOut: sum >= 10,
        sumText: carryIn ? `${topDigit} + ${bottomDigit} + 1` : `${topDigit} + ${bottomDigit}`,
        sumValue: sum,
      });
      carry = sum >= 10 ? 1 : 0;
    } else {
      const raw = topDigit - carryIn - bottomDigit;
      const borrow = raw < 0;
      const top = borrow ? topDigit + 10 : topDigit;
      out.push({
        col,
        topDigit,
        bottomDigit,
        carryIn,
        digit: borrow ? raw + 10 : raw,
        carryOut: borrow,
        // The digit prompt shows the calculation as the child performs it,
        // AFTER the borrow was decided (R121): the borrowed top ("13 − 8"),
        // never the raw column ("3 − 8" would ask for 5, a wrong
        // calculation). The carry-in shows as "− 1" (R119.3).
        sumText: carryIn ? `${top} − 1 − ${bottomDigit}` : `${top} − ${bottomDigit}`,
        sumValue: borrow ? raw + 10 : raw,
      });
      carry = borrow ? 1 : 0;
    }
  }
  return out;
}

const PLACE_KEYS = [
  'columnDigitOnes',
  'columnDigitTens',
  'columnDigitHundreds',
  'columnDigitThousands',
  'columnDigitTenThousands',
] as const;
const PLACE_BORROW_KEYS = [
  'askBorrowOnes',
  'askBorrowTens',
  'askBorrowHundreds',
  'askBorrowThousands',
  'askBorrowTenThousands',
] as const;

/**
 * The carry/borrow question as a two-option choice, yes first, always in that
 * order (R119.1): the kit renders options in the order given, so the child
 * cannot learn the answer from the position. A verdict would ask the child to
 * call a correct calculation "Sai" whenever the column does not regroup. The
 * wrong option carries the bug it matches, when one fits: missing a carry is
 * 'forgot-carry', subtracting without borrowing is 'smaller-from-larger';
 * claiming a regroup that is not there is a near-miss.
 */
const carryOptions = (op: AddSubOp, carryOut: boolean): readonly ChoiceOption[] => {
  const missed: Misconception = op === '+' ? 'forgot-carry' : 'smaller-from-larger';
  const yes: ChoiceOption = {
    id: 'yes',
    label: ref(op === '+' ? 'carryYes' : 'borrowYes'),
    correct: carryOut,
    ...(!carryOut ? { misconception: 'near-miss' as const } : {}),
  };
  const no: ChoiceOption = {
    id: 'no',
    label: ref(op === '+' ? 'carryNo' : 'borrowNo'),
    correct: !carryOut,
    ...(carryOut ? { misconception: missed } : {}),
  };
  return [yes, no];
};

/** The steps for `a op b`: one digit step per column; a regroup choice after
 *  every column but the last for addition, before every column but the last
 *  for subtraction (R121 — the borrow must be decided before the digit is
 *  computed). At most five columns (Math plan Phase 1: the 4/5-digit skills);
 *  the three-column `add-sub-column` skill stays inside this cap. */
export function buildColumnSteps(a: number, b: number, op: AddSubOp): ReasoningStep[] {
  const cols = columnsOf(a, b, op);
  if (cols.length > 5) throw new Error(`column-calc: ${a} ${op} ${b} has ${cols.length} columns`);
  const steps: ReasoningStep[] = [];
  cols.forEach((c, i) => {
    if (op === '−' && i < cols.length - 1) {
      // The borrow question names its column and shows the raw column
      // ("3 − 8", "0 − 1 − 5"): the child decides the borrow from this,
      // before computing the digit.
      const rawText = c.carryIn
        ? `${c.topDigit} − 1 − ${c.bottomDigit}`
        : `${c.topDigit} − ${c.bottomDigit}`;
      steps.push({
        kind: 'choice',
        prompt: ref(PLACE_BORROW_KEYS[i] as string, { text: rawText }),
        options: carryOptions(op, c.carryOut),
      });
    }
    steps.push({
      kind: 'number',
      prompt: ref(PLACE_KEYS[i] as string, { text: c.sumText }),
      answer: c.digit,
    });
    if (op === '+' && i < cols.length - 1) {
      steps.push({
        kind: 'choice',
        prompt: ref('askCarry'),
        options: carryOptions(op, c.carryOut),
      });
    }
  });
  return steps;
}
