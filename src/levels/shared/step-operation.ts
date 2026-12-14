// The operation of the step the child is on, for the two-step and compare word
// problems (pure, shared by the reasoning round and the cave): the first
// question and the expression choice show the first calculation, the last
// question shows its own operation — from the first answer when the child has
// it, else the whole expression. Bare, with no "= ?": each ladder adds its own.
// Null when the step has no operation to show: the compare branch follows the
// question key (askMore*/askTimes*) whatever the skill, the rest covers only
// the four two-step skills; a compare story whose big/small are not numbers
// also gives null (never print "undefined").
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { ReasoningItem } from '../../reasoning/reasoning-types';

/** First questions: the other child's amount, or one box's share. */
const FIRST_KEYS: ReadonlySet<string> = new Set([
  'askOther',
  'askOtherChairs',
  'askOtherPacked',
  'askUnit',
  'askUnitCrate',
]);

export function stepOperation(item: ReasoningItem, stepIndex: number): string | null {
  const steps = playableSteps(item);
  const step = steps[stepIndex];
  if (!step) return null;
  const key = step.prompt.key;
  const p = item.story.params ?? {};
  // The compare frames are shared by both compare skills and the top tier asks
  // the other question first, so the operation follows the step's question key:
  // "how many more" subtracts, "how many times" divides.
  if (key.startsWith('askMore') || key.startsWith('askTimes')) {
    const { big, small } = p;
    if (typeof big !== 'number' || typeof small !== 'number') return null;
    return key.startsWith('askMore') ? `${big} − ${small}` : `${big} : ${small}`;
  }
  if (step.kind !== 'number' && key !== 'pickExpr') return null;
  const before = steps[stepIndex - 1];
  const done = before?.kind === 'number' ? before.answer : null;
  const first = key === 'pickExpr' || FIRST_KEYS.has(key);
  const { a, n, d, total, boxes, m } = p;
  switch (item.skillId) {
    case 'wp-times-then-add':
      return first ? `${a} × ${n}` : done !== null ? `${done} + ${a}` : `${a} × ${n} + ${a}`;
    case 'wp-divide-then-add':
      return first ? `${a} : ${n}` : done !== null ? `${a} + ${done}` : `${a} : ${n} + ${a}`;
    case 'wp-more-less-then-total': {
      const sign = item.story.key.startsWith('wpMore') ? '+' : '−';
      return first
        ? `${a} ${sign} ${d}`
        : done !== null
          ? `${a} + ${done}`
          : `${a} + (${a} ${sign} ${d})`;
    }
    case 'wp-unit-then-times':
      return first
        ? `${total} : ${boxes}`
        : done !== null
          ? `${done} × ${m}`
          : `${total} : ${boxes} × ${m}`;
    default:
      return null;
  }
}
