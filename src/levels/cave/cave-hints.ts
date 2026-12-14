// Cave hint ladder text (pure): 1 encourage, 2 line diagram for word problems or the rule of the
// format plus the question restated, 3 an expression with a "?" result and a lead-in naming its
// role — the step's own calculation, the first calculation of the problem, or a calculation to
// do before judging (true/false) or finishing the perimeter (fence). The true/false fix step
// whose expression gives its answer ("how much more / how many times") is its own calculation.
// Two-step and compare word problems follow the step through the shared stepOperation. No rung
// shows the step's result.
import { renderGeometryPrompt } from '../../geometry/geometry-strings';
import { renderMeasurementPrompt } from '../../measurement/measurement-strings';
import { renderPrompt } from '../../reasoning/reasoning-strings';
import type { PromptParams, PromptRef } from '../../reasoning/reasoning-types';
import { stepOperation } from '../shared/step-operation';
import type { CaveChamber, CaveFamily } from './cave-chamber-formats';
import type { CaveStrings } from './cave-strings';

type Render = (prompt: PromptRef) => string;

export function renderOf(family: CaveFamily): Render {
  if (family === 'geometry') return renderGeometryPrompt;
  return family === 'measurement' ? renderMeasurementPrompt : renderPrompt;
}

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

/** What the shown expression is for the step the child is on: its own
 * calculation, the problem's first calculation, or a calculation to do
 * before answering (judging a sentence, finishing a fence perimeter). */
type Role = 'own' | 'first' | 'before';
interface HintExpr {
  readonly expr: string;
  readonly role: Role;
  /** Division with a remainder still to find: the lead-in names it. */
  readonly rem?: boolean;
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
  return { expr, role: 'own' };
}

/** The expression rung 3 shows on this step, with its role, or null. */
function hintExpression(chamber: CaveChamber, stepIndex: number): HintExpr | null {
  const first = chamber.steps[0];
  if (chamber.format === 'tf-explain' && first?.kind === 'verdict') {
    const expr = firstOf(first.statement);
    if (!expr) return null;
    // On the "how much more / how many times" fix step the shown
    // expression works out exactly that step's answer, so it is the
    // step's own calculation. Judging the sentence, and the remainder /
    // expression-value fix steps, still do it before answering.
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
  if (BEFORE_KEYS.has(key)) return { expr, role: 'before' };
  const ask = chamber.steps[stepIndex]?.prompt.key ?? '';
  return { expr, role: OWN_ASKS.has(ask) ? 'own' : 'first' };
}

/** The expression rung 3 shows on this step ("a × n"), or null when it has none. */
export function firstStepExpression(chamber: CaveChamber, stepIndex = 0): string | null {
  return hintExpression(chamber, stepIndex)?.expr ?? null;
}

/** A calculation with an identity operand ("1 × 1", "n × 1", "n : 1",
 * "n + 0", "n − 0") states its result in the operand left standing, so
 * rung 3 falls back to the rung-2 rule instead of showing it. In
 * practice only the cut-corner square of side 1 reaches this. */
function statesItsResult(expr: string): boolean {
  const m = /^(\d+) ([+−×:]) (\d+)$/.exec(expr);
  if (!m) return false;
  const x = Number(m[1]);
  const y = Number(m[3]);
  if (m[2] === '×') return x === 1 || y === 1;
  if (m[2] === ':') return y === 1;
  if (m[2] === '+') return x === 0 || y === 0;
  return y === 0;
}

function rungTwo(cs: CaveStrings, chamber: CaveChamber, ask: string): string {
  const id = chamber.skillId;
  switch (chamber.format) {
    case 'word':
      return cs('hint2Word', { ask });
    case 'remainder':
      return cs(id === 'div-rem-ceil' ? 'hint2Ceil' : 'hint2Remainder', { ask });
    case 'choose-all':
      return cs('hint2ChooseAll');
    case 'tf-explain':
      return cs('hint2Tf', { ask });
    case 'expression':
      return cs('hint2Expression', { ask });
    default:
      if (id === 'meas-wp-fence') return cs('hint2Fence', { ask });
      if (id === 'meas-area-rect') return cs('hint2Area', { ask });
      if (id === 'geo-radius-diameter') return cs('hint2Circle', { ask });
      return cs('hint2Perimeter', { ask });
  }
}

/** Hint text for `rung` (1-3) on step `stepIndex` of `chamber`. */
export function caveHintText(
  cs: CaveStrings,
  rung: number,
  chamber: CaveChamber,
  stepIndex: number,
): string {
  if (rung <= 1) return cs('hint1');
  const render = renderOf(chamber.family);
  const step = chamber.steps[stepIndex];
  const ask = step ? render(step.prompt) : '';
  if (rung === 2) return rungTwo(cs, chamber, ask);
  if (step?.kind === 'multi') {
    const wrong = step.options.find((o) => !o.correct);
    return wrong ? cs('hint3Wrong', { label: render(wrong.label) }) : cs('hint3Each');
  }
  // Radius from the diameter (KNTT B17: the diameter is two radii, never "half of").
  const story = chamber.item.story;
  if (story.key === 'circleD') return cs('hint3Radius', { d: story.params?.d ?? '', ask });
  const shown = hintExpression(chamber, stepIndex);
  if (!shown) return cs('hint3Ask', { ask });
  if (statesItsResult(shown.expr)) return rungTwo(cs, chamber, ask);
  const lead = shown.rem
    ? 'hint3StepRem'
    : shown.role === 'own'
      ? 'hint3Step'
      : shown.role === 'first'
        ? 'hint3FirstCalc'
        : 'hint3First';
  return cs(lead, { expr: shown.expr, ask });
}
