// Which expression cave rung 3 shows on a step, and what it is for that
// step: its own calculation, the problem's first calculation, or a
// calculation to do before answering (judging a sentence, finishing a
// fence perimeter). On a later step the first calculation is already
// done, so rung 3 shows that step's own calculation when the generator
// knows it, and falls back to the rung-2 rule when it does not (asking
// for the unit has no calculation). The remainder fix step falls back
// too: its question already states the whole division. No rung shows
// the step's result.
import type { PromptParams, PromptRef } from '../../reasoning/reasoning-types';
import { stepOperation } from '../shared/step-operation';
import type { CaveChamber } from './cave-chamber-formats';
import { firstPart, LATER_STEP } from './cave-later-step-expression';

type Build = (p: Readonly<Record<string, number | string>>) => string | null;

/** A calculation per story or statement key, from the numbers the child already reads.
 * The two-step and compare word problems are not here: their operation follows
 * the step (stepOperation, shared with the reasoning round). The cut-corner
 * area is not here either: each of its steps has its own area (cutExpr). */
const FIRST_STEP: Readonly<Record<string, Build>> = {
  divRemFloor: (p) => `${p.total} : ${p.per}`,
  divRemFloorGroups: (p) => `${p.total} : ${p.per}`,
  divRemFloorRope: (p) => `${p.total} : ${p.per}`,
  divRemCeil: (p) => `${p.total} : ${p.per}`,
  divRemCeilCamp: (p) => `${p.total} : ${p.per}`,
  divRemCeilCinema: (p) => `${p.total} : ${p.per}`,
  exprValue: (p) => firstPart(String(p.text)),
  exprStoryEat: (p) => `${p.p} × ${p.n}`,
  exprStoryBox: (p) => `${p.p} × ${p.n}`,
  exprStoryShare: (p) => `${p.a} + ${p.b}`,
  exprStoryShareFriends: (p) => `${p.a} + ${p.b}`,
  rectPerim: (p) => `${p.a} + ${p.b}`,
  rectPerimBack: (p) => `${p.p} : 2`,
  rectArea: (p) => `${p.a} × ${p.b}`,
  fence: (p) => `${p.a} + ${p.b}`,
  fenceGate: (p) => `${p.a} + ${p.b}`,
  fenceWall: (p) => `${p.b} + ${p.b}`,
  circleR: (p) => `${p.r} + ${p.r}`,
  circleRow: (p) => `${p.r} + ${p.r}`,
  stmtRem: (p) => `${p.total} : ${p.per}`,
  stmtTimes: (p) => `${p.big} : ${p.small}`,
  stmtMore: (p) => `${p.big} − ${p.small}`,
  stmtEq: (p) => firstPart(String(p.text)),
};

const firstOf = (ref: PromptRef | undefined): string | null =>
  ref ? (FIRST_STEP[ref.key]?.(ref.params ?? ({} as PromptParams)) ?? null) : null;

export type HintRole = 'own' | 'first' | 'before';
export interface HintExpr {
  readonly expr: string;
  readonly role: HintRole;
  /** Division with a remainder still to find: the lead-in names it. */
  readonly rem?: boolean;
  /** Rung 3 shows a rule for this step instead of the expression: the
   * square rule on the cut square of side 1 ("1 × 1" states its
   * answer), the rung-2 rule on a later step with no calculation of its
   * own (asking for the unit) or on the remainder fix step, whose
   * question already states the whole division. */
  readonly fallback?: boolean;
}

const REMAINDER_KEYS: ReadonlySet<string> = new Set([
  'divRemFloor',
  'divRemFloorGroups',
  'divRemFloorRope',
  'divRemCeil',
  'divRemCeilCamp',
  'divRemCeilCinema',
]);
const BEFORE_KEYS: ReadonlySet<string> = new Set(['fence', 'fenceGate', 'fenceWall']);
/** Steps whose shown expression is the step's own calculation, by prompt key. */
const OWN_ASKS: ReadonlySet<string> = new Set([
  'askPart',
  'askHalfPerim',
  'askAreaRect',
  'askAreaRectNum',
  'askD',
]);

/** The cut-corner card/paper: each step's own area (the card, the cut square,
 * what is left), from the story numbers and the answers already given. */
function cutExpr(chamber: CaveChamber, stepIndex: number): HintExpr | null {
  const { a, b, c } = chamber.item.story.params ?? {};
  if (typeof a !== 'number' || typeof b !== 'number' || typeof c !== 'number') return null;
  const expr =
    stepIndex === 0 ? `${a} × ${b}` : stepIndex === 1 ? `${c} × ${c}` : `${a * b} − ${c * c}`;
  return { expr, role: 'own', fallback: stepIndex === 1 && c === 1 };
}

/** The expression rung 3 shows on this step, with its role, or null. */
export function hintExpression(chamber: CaveChamber, stepIndex: number): HintExpr | null {
  const first = chamber.steps[0];
  if (chamber.format === 'tf-explain' && first?.kind === 'verdict') {
    const expr = firstOf(first.statement);
    if (!expr) return null;
    // On the "how much more / how many times" fix step the shown
    // expression works out exactly that step's answer, so it is the
    // step's own calculation. Judging the sentence still does it before
    // answering: no earlier step has worked it out. The expression-value
    // fix step keeps do-first too: the shown part is which part of the
    // expression to work out first, never the whole expression. Only
    // the remainder fix question states the whole division, so a
    // lead-in repeating it would say it twice in one hint: rung 3
    // falls back to the rung-2 rule there.
    const ask = chamber.steps[stepIndex]?.prompt.key;
    if (ask === 'fixRem') return { expr, role: 'before', fallback: true };
    return { expr, role: ask === 'fixMore' || ask === 'fixTimes' ? 'own' : 'before' };
  }
  const op = stepOperation(chamber.item, stepIndex);
  if (op) {
    const pick = chamber.steps[stepIndex]?.prompt.key === 'pickExpr';
    return { expr: op, role: pick ? 'first' : 'own' };
  }
  const key = chamber.item.story.key;
  if (key === 'rectCut' || key === 'rectPaperCut') return cutExpr(chamber, stepIndex);
  const ask = chamber.steps[stepIndex]?.prompt.key ?? '';
  if (stepIndex > 0) {
    // The first calculation is already done: showing it again as the
    // thing to do invites answering with its result. Show this step's
    // own calculation, or fall back to the rung-2 rule.
    const later = LATER_STEP[key];
    const expr = firstOf(chamber.item.story) ?? '';
    if (later && (typeof later.ask === 'string' ? later.ask === ask : later.ask.includes(ask))) {
      const done = first?.kind === 'number' ? first.answer : null;
      const own = later.build(chamber.item.story.params ?? {}, done);
      if (own) return { expr: own, role: 'own' };
    }
    // One exit for "nothing of its own to show": fallback when there
    // is a first calculation to withhold (rung 3 shows the rung-2
    // rule), null when the story has no calculation at all (rung 3
    // restates the question, as on the first step).
    return expr ? { expr, role: 'own', fallback: true } : null;
  }
  const expr = firstOf(chamber.item.story);
  if (!expr) return null;
  if (REMAINDER_KEYS.has(key)) return { expr, role: 'own', rem: true };
  if (BEFORE_KEYS.has(key)) return { expr, role: 'before' };
  return { expr, role: OWN_ASKS.has(ask) ? 'own' : 'first' };
}
