// The two new table-question forms (phase 04): which-fact (box ≥ 2) and
// compare-sign (box ≥ 3). Pure builders: the adapters pick the form, these
// build its answer + 3 options; the templates render the prompt. Every number
// a child sees stays ≤ 100. Decision (a): 3 × 7 and 7 × 3 are the same fact,
// so the three which-fact choices are three different facts of one table
// (never the same fact twice, swapped or not).
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import type { AnswerOption } from './question-types';
import { type CompareSign, compareSignCode } from './table-question-forms';

export interface BuiltNewTableForm {
  answer: number;
  options: AnswerOption[];
  /** The number the fact's result is compared against (compare-sign only). */
  compareTo?: number;
}

/**
 * which-fact: "Which expression equals the result?" Three operations of the
 * table being learned (`table` × k, or (table × k) : table), exactly one of
 * them with the asked result, the other two with different results.
 */
export function buildWhichFact(
  op: 'mul' | 'div',
  table: number,
  other: number,
  rng: Rng,
): BuiltNewTableForm {
  const wrong = shuffle(
    rng,
    Array.from({ length: 10 }, (_, i) => i + 1).filter((k) => k !== other),
  ).slice(0, 2);
  const operands = shuffle(rng, [other, ...wrong]);
  const options = operands.map((k) =>
    op === 'mul'
      ? { value: table * k, label: `${table} × ${k}` }
      : { value: k, label: `${table * k} : ${table}` },
  );
  return { answer: op === 'mul' ? table * other : other, options };
}

const SIGNS: CompareSign[] = ['<', '=', '>'];

/**
 * compare-sign: "Pick the sign: a × b ☐ n". The sign is drawn first, evenly
 * across the three, then the comparison number follows it (±1..±3, or equal).
 * Every sign must be reachable: '>' needs a comparison number ≥ 1 below the
 * result, so a result of 1 can only be '<' or '='; '<' needs one above the
 * result but at most 100, so a result of 100 (10 × 10) can only be '=' or '>'.
 */
export function buildCompareSign(result: number, rng: Rng): BuiltNewTableForm {
  const feasible: CompareSign[] = [];
  if (result < 100) feasible.push('<');
  feasible.push('=');
  if (result > 1) feasible.push('>');
  const sign = pick(rng, feasible);
  let compareTo: number;
  if (sign === '=') compareTo = result;
  else if (sign === '<') compareTo = result + randInt(rng, 1, Math.min(3, 100 - result));
  else compareTo = result - randInt(rng, 1, Math.min(3, result - 1));
  const options = shuffle(
    rng,
    SIGNS.map((s) => ({ value: compareSignCode(s), label: s })),
  );
  return { answer: compareSignCode(sign), options, compareTo };
}
