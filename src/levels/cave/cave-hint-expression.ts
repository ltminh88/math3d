// Which expression cave rung 3 shows on a step, and what it is for that
// step: its own calculation, the problem's first calculation, or a
// calculation to do before answering (judging a sentence, finishing a
// fence perimeter). On a later step the first calculation is already
// done, so rung 3 shows that step's own calculation when the generator
// knows it, and falls back to the rung-2 rule when it does not (asking
// for the unit has no calculation). No rung shows the step's result.
import type { PromptParams, PromptRef } from '../../reasoning/reasoning-types';
import { afterPart } from '../shared/reasoning-round-hints';
import { stepOperation } from '../shared/step-operation';
import type { CaveChamber } from './cave-chamber-formats';

/** The part of an expression done first: inside the brackets, else the first × or :. */
function firstPart(text: string): string | null {
  const bracket = /\(([^()]+)\)/.exec(text);
  if (bracket) return bracket[1] as string;
  return /\d+ [×:] \d+/.exec(text)?.[0] ?? null;
}

type Build = (p: Readonly<Record<string, number | string>>) => string | null;

/** A calculation per story or statement key, from the numbers the child already reads.
 * The two-step and compare word problems are not here: their operation follows
 * the step (stepOperation, shared with the reasoning round). The cut-corner
 * area is not here either: each of its steps has its own area (cutExpr). */
const FIRST_STEP: Readonly<Record<string, Build>> = {
  divRemFloor: (p) => `${p.total} : ${p.per}`,
  divRemCeil: (p) => `${p.total} : ${p.per}`,
  divRemCeilCamp: (p) => `${p.total} : ${p.per}`,
  divRemCeilCinema: (p) => `${p.total} : ${p.per}`,
  exprValue: (p) => firstPart(String(p.text)),
  exprStoryEat: (p) => `${p.n} × ${p.p}`,
  exprStoryBox: (p) => `${p.n} × ${p.p}`,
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
  /** Rung 3 shows the rung-2 rule for this step instead: the cut square
   * of side 1 ("1 × 1" states its answer), or a later step with no
   * calculation of its own (asking for the unit). */
  readonly fallback?: boolean;
}

const REMAINDER_KEYS: ReadonlySet<string> = new Set([
  'divRemFloor',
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

type Params = Readonly<Record<string, number | string>>;

/** The later step's own calculation per story key, from the story numbers
 * and the answer already given (`done`, null when the first step chose
 * the expression instead of working it out). Null: the step has no
 * calculation of its own, so rung 3 falls back to the rung-2 rule. */
const LATER_STEP: Readonly<
  Record<string, { ask: string; build: (p: Params, done: number | null) => string | null }>
> = {
  // The whole expression with the part already worked out replaced by
  // its value: "44 + 2 × 3" becomes "44 + 6", "(3 + 3) × 3" "6 × 3".
  exprValue: {
    ask: 'askValue',
    build: (p, done) => {
      if (done === null) return null;
      const text = String(p.text);
      const part = firstPart(text);
      return part ? afterPart(text, part, done) : null;
    },
  },
  exprStoryEat: {
    ask: 'askLeftOver',
    build: (p, done) => (done !== null ? `${done} − ${p.e}` : `${p.n} × ${p.p} − ${p.e}`),
  },
  exprStoryBox: {
    ask: 'askLeftOver',
    build: (p, done) => (done !== null ? `${done} − ${p.e}` : `${p.n} × ${p.p} − ${p.e}`),
  },
  exprStoryShare: { ask: 'askEach', build: (p) => `(${p.a} + ${p.b}) : ${p.n}` },
  exprStoryShareFriends: { ask: 'askEachFriend', build: (p) => `(${p.a} + ${p.b}) : ${p.n}` },
  // The amount taken × how many times, as everywhere else in the game:
  // the diameter taken count times, the half-perimeter taken twice.
  circleRow: {
    ask: 'askRow',
    build: (p, done) => (done !== null ? `${done} × ${p.count}` : null),
  },
  // Asking which unit the answer uses has no calculation of its own.
  rectArea: { ask: 'pickUnit', build: () => null },
  rectPerim: { ask: 'askPerimRect', build: (_p, done) => (done !== null ? `${done} × 2` : null) },
  rectPerimBack: {
    ask: 'askWidth',
    build: (p, done) => (done !== null ? `${done} − ${p.a}` : null),
  },
  fenceGate: { ask: 'askFence', build: (p, done) => (done !== null ? `${done} − ${p.g}` : null) },
};

/** The expression rung 3 shows on this step, with its role, or null. */
export function hintExpression(chamber: CaveChamber, stepIndex: number): HintExpr | null {
  const first = chamber.steps[0];
  if (chamber.format === 'tf-explain' && first?.kind === 'verdict') {
    const expr = firstOf(first.statement);
    if (!expr) return null;
    // On the "how much more / how many times" fix step the shown
    // expression works out exactly that step's answer, so it is the
    // step's own calculation. Judging the sentence, and the remainder /
    // expression-value fix steps, still do it before answering: no
    // earlier step has worked it out.
    const ask = chamber.steps[stepIndex]?.prompt.key;
    return { expr, role: ask === 'fixMore' || ask === 'fixTimes' ? 'own' : 'before' };
  }
  const op = stepOperation(chamber.item, stepIndex);
  if (op) {
    const pick = chamber.steps[stepIndex]?.prompt.key === 'pickExpr';
    return { expr: op, role: pick ? 'first' : 'own' };
  }
  const key = chamber.item.story.key;
  if (key === 'rectCut' || key === 'rectPaperCut') return cutExpr(chamber, stepIndex);
  const expr = firstOf(chamber.item.story);
  if (!expr) return null;
  if (REMAINDER_KEYS.has(key)) return { expr, role: 'own', rem: true };
  const ask = chamber.steps[stepIndex]?.prompt.key ?? '';
  if (stepIndex > 0) {
    // The first calculation is already done: showing it again as the
    // thing to do invites answering with its result. Show this step's
    // own calculation, or fall back to the rung-2 rule.
    const later = LATER_STEP[key];
    if (later && later.ask === ask) {
      const done = first?.kind === 'number' ? first.answer : null;
      const own = later.build(chamber.item.story.params ?? {}, done);
      return own ? { expr: own, role: 'own' } : { expr, role: 'own', fallback: true };
    }
    return { expr, role: 'own', fallback: true };
  }
  if (BEFORE_KEYS.has(key)) return { expr, role: 'before' };
  return { expr, role: OWN_ASKS.has(ask) ? 'own' : 'first' };
}
