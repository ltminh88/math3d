// Test-only helpers (imported by *.test.ts): collect every number of an item and recompute the
// truth of a statement or an expression text independently from the generators.

import { evalExpr } from './expression-eval';
import type { PromptRef, ReasoningItem } from './reasoning-types';

export { evalExpr };

/** Every number in a prompt's params, including numbers inside expression / pattern texts. */
export function numbersOfPrompt(ref: PromptRef | undefined): number[] {
  const out: number[] = [];
  for (const v of Object.values(ref?.params ?? {})) {
    if (typeof v === 'number') out.push(v);
    else if (!v.startsWith('i:')) for (const m of v.match(/\d+/g) ?? []) out.push(Number(m));
  }
  return out;
}

export function numbersOfItem(item: ReasoningItem): number[] {
  const out = [...numbersOfPrompt(item.story), ...item.work];
  for (const step of item.steps) {
    out.push(...numbersOfPrompt(step.prompt));
    if (step.kind === 'number') out.push(step.answer);
    if (step.kind === 'choice' || step.kind === 'multi')
      for (const o of step.options) out.push(...numbersOfPrompt(o.label));
    if (step.kind === 'order') for (const t of step.tiles) out.push(...numbersOfPrompt(t));
    if (step.kind === 'match') {
      for (const t of step.left) out.push(...numbersOfPrompt(t));
      for (const o of step.right) out.push(...numbersOfPrompt(o.label));
    }
    if (step.kind === 'verdict') {
      out.push(...numbersOfPrompt(step.statement));
      if (step.fix) out.push(step.fix.answer, ...numbersOfPrompt(step.fix.prompt));
    }
  }
  return out;
}

/** Truth of a statement label (stmtRem / stmtEq / stmtTimes / stmtMore, plus the M1
 * worded twins stmtRemWords / stmtEqWords / stmtTimesWords / stmtMoreWords, which carry
 * the same numbers), or undefined. */
export function statementTruth(ref: PromptRef): boolean | undefined {
  const p = ref.params ?? {};
  const n = (k: string) => Number(p[k]);
  if (ref.key === 'stmtRem' || ref.key === 'stmtRemWords')
    return n('q') * n('per') + n('r') === n('total') && n('r') < n('per');
  if (ref.key === 'stmtEq' || ref.key === 'stmtEqWords')
    return evalExpr(String(p.text)) === n('value');
  if (ref.key === 'stmtTimes' || ref.key === 'stmtTimesWords')
    return n('small') * n('n') === n('big');
  if (ref.key === 'stmtMore' || ref.key === 'stmtMoreWords')
    return n('big') - n('small') === n('d');
  return undefined;
}
