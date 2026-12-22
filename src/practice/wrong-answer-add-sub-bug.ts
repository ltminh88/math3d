// Add/sub bug explainers (boost, Phase 1A): one explainer per add/sub bug, naming
// the mistake in words and never stating the answer. This module is DATA only —
// its imports from wrong-answer-explanation are type-only (erased at compile),
// so there is no runtime import cycle; wrong-answer-explanation merges this map
// into the registry right after the Map is created (same as the length lane).
import type { Misconception } from '../reasoning/reasoning-types';
import type {
  BugExplainer,
  WrongAnswerContext,
  WrongAnswerExplanation,
} from './wrong-answer-explanation';

/** Column-method wording only fits a column-method question. On a number line,
 * a match step or a compare/estimate step the same bug value needs the
 * sentence for that format instead; a real column question keeps the bug key. */
function formatKey(ctx: WrongAnswerContext): WrongAnswerExplanation['key'] | null {
  if (ctx.skillId === 'add-sub-number-line') return 'bugNumberLine';
  if (ctx.skillId === 'add-sub-match') return 'bugMatch';
  if (ctx.skillId === 'add-sub-compare-estimate')
    return ctx.step.prompt.key === 'askNearestHundred'
      ? 'bugEstimateHundred'
      : 'bugCompareEstimate';
  return null;
}

const explain =
  (key: WrongAnswerExplanation['key']): BugExplainer =>
  (ctx: WrongAnswerContext): WrongAnswerExplanation | null =>
    ctx.option ? { key: formatKey(ctx) ?? key } : null;

/** second-regroup-dropped is one bug for both operations: dropping the carry
 * out of the tens makes an addition 100 too small, dropping the borrow
 * decrement makes a subtraction 100 too big. The story names the operation
 * (addCalc/subCalc, or params.op); the wrong value against the correct option
 * is the check when the story does not. */
function explainSecondRegroup(ctx: WrongAnswerContext): WrongAnswerExplanation | null {
  if (!ctx.option) return null;
  const routed = formatKey(ctx);
  if (routed) return { key: routed };
  const storyKey = ctx.item.story.key;
  const op = ctx.item.story.params?.op;
  let isSub: boolean | undefined;
  if (storyKey === 'subCalc' || storyKey === 'errorSub' || op === '−') isSub = true;
  else if (storyKey === 'addCalc' || storyKey === 'errorAdd' || op === '+') isSub = false;
  else if (ctx.step.kind === 'choice' && ctx.wrongNumber !== undefined) {
    const right = ctx.step.options.find((o) => o.correct)?.label.params?.n;
    if (typeof right === 'number' && Math.abs(ctx.wrongNumber - right) === 100)
      isSub = ctx.wrongNumber > right;
  }
  return { key: isSub ? 'bugSecondRegroupDroppedSub' : 'bugSecondRegroupDropped' };
}

export const ADD_SUB_BUG_EXPLAINERS: ReadonlyMap<Misconception, BugExplainer> = new Map([
  ['forgot-carry', explain('bugForgotCarry')],
  ['carry-not-added', explain('bugCarryNotAdded')],
  ['smaller-from-larger', explain('bugSmallerFromLarger')],
  ['borrow-no-decrement', explain('bugBorrowNoDecrement')],
  ['zero-borrow-skip', explain('bugZeroBorrowSkip')],
  ['zero-minus-n-zero', explain('bugZeroMinusNZero')],
  ['misaligned-columns', explain('bugMisalignedColumns')],
  ['second-regroup-dropped', explainSecondRegroup],
]);
