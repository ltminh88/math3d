// Math plan Phase 9 explainers: thêm ↔ gấp and bớt ↔ giảm swaps, a sign that does not
// give the result, and a grouping that is right but slow. A workable wrong sign asks
// the child to try it; one whose result they cannot work out (over 100, below zero,
// or a division that does not share out) gets a size nudge instead, so no sentence
// ever asks for a number outside the child's range. They read the item's own
// numbers from its story and never state the answer. Data only, like
// wrong-answer-table-facts: the imports from the router are types.
import type { Misconception } from '../reasoning/reasoning-types';
import type {
  BugExplainer,
  WrongAnswerContext,
  WrongAnswerExplanation,
} from './wrong-answer-explanation';

const num = (v: unknown): number | undefined => (typeof v === 'number' ? v : undefined);

function storyAN(ctx: WrongAnswerContext): { a: number; n: number } | null {
  const a = num(ctx.item.story.params?.a);
  const n = num(ctx.item.story.params?.n);
  return a === undefined || n === undefined ? null : { a, n };
}

const swap =
  (key: WrongAnswerExplanation['key'], withA: boolean): BugExplainer =>
  (ctx) => {
    const an = ctx.item.story.key === 'contrastStart' ? storyAN(ctx) : null;
    if (!an) return null;
    return { key, params: withA ? an : { n: an.n } };
  };

const applySign = (x: number, op: string, y: number): number =>
  op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y;

const isProductSign = (op: string): boolean => op === '×' || op === ':';

const workable = (v: number): boolean => Number.isInteger(v) && v >= 0 && v <= 100;

/** Two blanks, `a ? b ? c = d`, with `s` the sign just picked wrong. At the
 * second blank the first sign is the one the child already picked correctly,
 * so a sentence may name it; at the first blank only a division that cannot
 * share out is named, because anything else would give away the second sign. */
function explainSignTwo(
  ctx: WrongAnswerContext,
  a: number,
  b: number,
  c: number,
  d: number,
  s: string,
): WrongAnswerExplanation | null {
  if (ctx.stepIndex === 0)
    return s === ':' && a % b !== 0 ? { key: 'signDivInexact', params: { a, b } } : null;
  const first = ctx.item.steps[0];
  const o1 =
    first?.kind === 'choice'
      ? String(first.options.find((o) => o.correct)?.label.params?.text)
      : '';
  if (!['+', '−', '×', ':'].includes(o1)) return null;
  // × and : compute first, so the intermediate result is the right-hand
  // group when only the second sign is × or :.
  const rightFirst = isProductSign(s) && !isProductSign(o1);
  const p = rightFirst ? applySign(b, s, c) : applySign(a, o1, b);
  const v = rightFirst ? applySign(a, o1, p) : applySign(p, s, c);
  if (s === ':' && (isProductSign(o1) ? p % c !== 0 : b % c !== 0))
    return isProductSign(o1)
      ? { key: 'signTwoDivInexact', params: { a, o1, b, c } }
      : { key: 'signDivInexact', params: { a: b, b: c } };
  if (workable(p) && workable(v)) {
    // When × or : must compute first, a left-to-right reading that lands
    // on d would make the try-it sentence confirm that very error, so
    // those picks keep the generic sentence.
    if (rightFirst && applySign(applySign(a, o1, b), s, c) === d) return null;
    return { key: 'signTwoMismatch', params: { a, o1, b, s, c, d } };
  }
  if (v > 100) return { key: 'signTwoTooBig', params: { a, o1, b, s, c, d } };
  // Below zero the child is never asked to work the result out: × compares
  // the product with a, − asks whether the intermediate amount covers c.
  if (v < 0 && s === '×') return { key: 'signTwoMulTooBig', params: { b, c, a } };
  if (v < 0 && s === '−') return { key: 'signTwoSubInsufficient', params: { a, o1, b, c } };
  return null;
}

const signMismatch: BugExplainer = (ctx): WrongAnswerExplanation | null => {
  // M1: the one-line story forms carry the same `text` param as the bare form.
  if (!ctx.item.story.key.startsWith('chooseSign') || !ctx.option) return null;
  const text = String(ctx.item.story.params?.text);
  const op = String(ctx.option.label.params?.text);
  const two = /^(\d+) \? (\d+) \? (\d+) = (\d+)$/.exec(text);
  if (two)
    return explainSignTwo(ctx, Number(two[1]), Number(two[2]), Number(two[3]), Number(two[4]), op);
  const m = /^(\d+) \? (\d+) = (\d+)$/.exec(text);
  if (!m) return null;
  const [a, b, c] = [Number(m[1]), Number(m[2]), Number(m[3])];
  // Choose-sign items never show b = 0, but keep the generic sentence
  // there defensively.
  if (op === '−' && a < b) return { key: 'signSubInsufficient', params: { a, b } };
  if (op === ':' && b !== 0 && a % b !== 0) return { key: 'signDivInexact', params: { a, b } };
  const v = applySign(a, op, b);
  // The target never passes 100, so a result over 100 is already too big.
  if ((op === '×' || op === '+') && v > 100) return { key: 'signTooBig', params: { a, op, b, c } };
  if (!workable(v)) return null;
  return { key: 'signMismatch', params: { a, op, b, c } };
};

const notRoundPair: BugExplainer = (ctx) => {
  if (ctx.item.story.key !== 'convenientCalc') return null;
  const mul = String(ctx.item.story.params?.text).includes('×');
  return { key: mul ? 'notRoundPairMul' : 'notRoundPairAdd' };
};

export const TIMES_SIGNS_EXPLAINERS: ReadonlyMap<Misconception, BugExplainer> = new Map([
  ['them-not-gap', swap('themNotGap', true)],
  ['gap-not-them', swap('gapNotThem', false)],
  ['bot-not-giam', swap('botNotGiam', true)],
  ['giam-not-bot', swap('giamNotBot', false)],
  ['sign-mismatch', signMismatch],
  // A two-blank wrong sign that would work read left to right carries this
  // tag instead; the explainer's story-key guard returns null for the other
  // skills that use it, so their routing is unchanged.
  ['left-to-right', signMismatch],
  ['not-round-pair', notRoundPair],
]);

/** Number pad on the one-step forms: a + n typed for gấp, a − n typed for giảm. */
export function explainTimesReduceNumber(ctx: WrongAnswerContext): WrongAnswerExplanation | null {
  const an = storyAN(ctx);
  if (!an || ctx.step.kind !== 'number' || ctx.wrongNumber === undefined) return null;
  const key = ctx.item.story.key;
  if ((key === 'gapBare' || key === 'gapStory') && ctx.wrongNumber === an.a + an.n)
    return { key: 'themNotGap', params: an };
  if ((key === 'giamBare' || key === 'giamStory') && ctx.wrongNumber === an.a - an.n)
    return { key: 'botNotGiam', params: an };
  return null;
}
