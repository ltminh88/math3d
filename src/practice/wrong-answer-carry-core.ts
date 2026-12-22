// Nhóm 9 (R35) — core diagnosis for one add/sub step, shared by the plain, word
// problem, chain and find-error matchers. Nothing on the item says where the carry
// sits — it is re-derived from the operands. A wrong answer that matches the full
// digit-by-digit "forgot the carry" / "no borrow" pattern (wrongAddByForgotCarry /
// wrongSubByNoBorrow) — or is off by a power of ten next to a real carry/borrow —
// gets a NON-assertive check-form (R38, Q2): the same number could be a slip, and
// a check reminder is never wrong. A slip in a column no regroup touches falls
// back instead of naming a column. No pattern match → the per-type fallback.

import { wrongAddByForgotCarry, wrongSubByNoBorrow } from '../arithmetic/arithmetic-distractors';
import { renderNumbersPrompt } from '../numbers/numbers-strings';
import type { WrongAnswerExplanation } from './wrong-answer-explanation';

const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'tenThousands'] as const;

const digitAt = (n: number, col: number): number => Math.floor(Math.abs(n) / 10 ** col) % 10;

/** Columns (0 = ones) where adding a and b generates a carry. */
function carryCols(a: number, b: number): number[] {
  const out: number[] = [];
  let carry = 0;
  for (let col = 0; col < 6; col++) {
    const sum = digitAt(a, col) + digitAt(b, col) + carry;
    if (sum >= 10) out.push(col);
    carry = sum >= 10 ? 1 : 0;
  }
  return out;
}

/** Columns (0 = ones) where subtracting b from a borrows. */
function borrowCols(a: number, b: number): number[] {
  const out: number[] = [];
  let borrow = 0;
  for (let col = 0; col < 6; col++) {
    const needs = digitAt(a, col) - borrow < digitAt(b, col);
    if (needs) out.push(col);
    borrow = needs ? 1 : 0;
  }
  return out;
}

/** The place name rendered in the current language ("chục"), or undefined past ten thousands. */
function renderPlace(col: number): string | undefined {
  const place = PLACES[col];
  if (place === undefined) return undefined;
  return renderNumbersPrompt({ key: `item_${place}` });
}

/** The column a power-of-ten slip sits in, or undefined when the difference is
 * not a power of ten ≥ 10. */
function powerOfTenCol(w: number, answer: number): number | undefined {
  const d = Math.abs(w - answer);
  let p = 10;
  for (let col = 1; p <= d; col++) {
    if (p === d) return col;
    p *= 10;
  }
  return undefined;
}

/** Shared diagnosis for one add/sub step. R38 (Q2): a wrong answer that matches
 * the full digit-by-digit "forgot the carry" / "no borrow" pattern gets the
 * NON-assertive check-form, not a claim that the child forgot the carry — the same
 * number could be a slip, and a check reminder is never wrong. The pattern check
 * still comes first: "no borrow" can coincide with the wrong-operation value
 * (100 − 59 = 41, but subtracting without borrowing gives 159 = 100 + 59).
 * `askedCol` is set on a one-digit column step: a two-digit answer, or a check
 * that would name another column, gets the one-digit sentence instead. */
export function explainCalcStep(
  a: number,
  b: number,
  isAdd: boolean,
  w: number,
  answer: number,
  opSymbol: string,
  askedCol?: number,
): WrongAnswerExplanation {
  const fallback: WrongAnswerExplanation = {
    key: 'carryFallback',
    params: { a, op: opSymbol, b },
  };
  if (askedCol !== undefined && w >= 10) return { key: 'digitStepOneColumn' };
  const check = (col: number, lent = false): WrongAnswerExplanation => {
    if (askedCol !== undefined && col !== askedCol) return { key: 'digitStepOneColumn' };
    const place = renderPlace(col);
    if (place === undefined) return fallback;
    const key = isAdd ? 'carryCheckAdd' : lent ? 'carryCheckSubLent' : 'carryCheckSub';
    return { key, params: { col: place } };
  };
  const regroups = isAdd ? carryCols(a, b) : borrowCols(a, b);
  const pattern = isAdd ? w === wrongAddByForgotCarry(a, b) : w === wrongSubByNoBorrow(a, b);
  if (pattern) {
    // The first regroup: a carried 1 lands in the next column; a borrow
    // happens in its own column.
    const first = regroups[0];
    return first === undefined ? fallback : check(isAdd ? first + 1 : first);
  }
  if (isAdd ? w === a - b : w === a + b)
    return { key: isAdd ? 'carryWrongOpAdd' : 'carryWrongOpSub', params: { a, b } };
  const slipCol = powerOfTenCol(w, answer);
  if (slipCol !== undefined) {
    // Only blame the regroup when one sits next to the slipped column: a slip
    // in a column no carry/borrow reaches is not a carry/borrow slip.
    if (isAdd) {
      // A carry into the slipped column, or out of it (the carried 1 lands
      // one column up) — either way that landing column is the one to check.
      if (regroups.includes(slipCol - 1)) return check(slipCol);
      if (regroups.includes(slipCol)) return check(slipCol + 1);
    } else if (w > answer && regroups.includes(slipCol - 1)) {
      // The slipped column lent 1 to its right neighbour and was not reduced:
      // too big by one unit of that column. This comes before the borrow in
      // the slipped column itself, which may also be real.
      return check(slipCol, true);
    } else if (regroups.includes(slipCol)) {
      return check(slipCol);
    } else if (regroups.includes(slipCol - 1)) {
      // Too small in the lending column points back at the borrow itself.
      return check(slipCol - 1);
    }
  }
  return fallback;
}
