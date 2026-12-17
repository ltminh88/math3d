// Math plan Phase 9 explainers: thêm ↔ gấp and bớt ↔ giảm swaps, a sign that does not
// give the result (only when its value is a whole number in 0..100, so the child can
// work it out), and a grouping that is right but slow. They read the item's own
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

const signMismatch: BugExplainer = (ctx): WrongAnswerExplanation | null => {
  // M1: the one-line story forms carry the same `text` param as the bare form.
  if (!ctx.item.story.key.startsWith('chooseSign') || !ctx.option) return null;
  const m = /^(\d+) \? (\d+) = (\d+)$/.exec(String(ctx.item.story.params?.text));
  if (!m) return null;
  const [a, b, c] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const op = String(ctx.option.label.params?.text);
  // Q137: a subtraction the first number cannot cover, and a division that
  // does not share out evenly, get their own nudge naming the two numbers
  // instead of the generic sentence. Choose-sign items never show b = 0
  // (swept 40,000 items), but keep the generic sentence there defensively.
  if (op === '−' && a < b) return { key: 'signSubInsufficient', params: { a, b } };
  if (op === ':' && b !== 0 && a % b !== 0) return { key: 'signDivInexact', params: { a, b } };
  const v = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b;
  if (!Number.isInteger(v) || v < 0 || v > 100) return null;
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
