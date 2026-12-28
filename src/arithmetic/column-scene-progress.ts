// The column picture while the child works through its steps (pure): what is written under
// the rule, which regroups are marked, and which column the gold band stands on. The
// generators draw a sum empty (column-calc-scene-types.ts) and the picture used to stay
// that way: at "Hàng nghìn: 3 + 5" the band still stood on the units over five "?".
import type { ReasoningStep } from '../reasoning/reasoning-types';
import type { ColumnCalcScene } from './column-calc-scene-types';

/** The picture after the first `done` steps: only what the child has answered shows. */
export function columnSceneAfter(
  scene: ColumnCalcScene,
  steps: readonly ReasoningStep[],
  done: number,
): ColumnCalcScene {
  // A worked sum to check for mistakes: its row is the question.
  if (scene.buggy !== undefined) return scene;
  // Missing digits: one step per hidden digit, in the order the scene lists them.
  if (scene.hidden !== undefined) {
    const hidden = scene.hidden.slice(done);
    return { ...scene, hidden, focusCol: hidden[0]?.col ?? null };
  }
  const answered = steps.slice(0, done);
  const filled = answered.flatMap((step) => (step.kind === 'number' ? [step.answer] : []));
  const carries = answered.flatMap((step) =>
    step.kind === 'choice' ? [step.options.some((o) => o.id === 'yes' && o.correct) ? 1 : 0] : [],
  );
  // Addition asks "Có nhớ 1 không?" after a column's digit, so the band stays there until
  // that is answered; subtraction asks for the borrow first and moves on after the digit.
  // An addition with no such question (grade 1, no column carries) moves with the digits.
  const asksCarry = steps.some((step) => step.kind === 'choice');
  const column = scene.op === '+' && asksCarry ? carries.length : filled.length;
  return { ...scene, filled, carries, focusCol: done < steps.length ? column : null };
}
