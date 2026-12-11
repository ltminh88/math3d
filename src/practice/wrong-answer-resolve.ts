// Wrong-answer resolution: turn the raw wrong answer for one step into the
// context fields the explainers read (the chosen option, the wrong number,
// the chosen ids). Kept apart from the router so the router file stays short.
import { firstWrongPair, type StepAnswer } from '../reasoning/reasoning-step-answers';
import type { ChoiceOption, ReasoningStep } from '../reasoning/reasoning-types';

export function resolveAnswer(
  step: ReasoningStep,
  answer: StepAnswer,
): {
  option?: ChoiceOption;
  wrongNumber?: number;
  chosenIds?: readonly string[];
} {
  if (step.kind === 'choice' && typeof answer === 'string') {
    const option = step.options.find((o) => o.id === answer);
    const n = option?.label.params?.n;
    return { option, wrongNumber: typeof n === 'number' ? n : undefined };
  }
  if (step.kind === 'multi' && Array.isArray(answer)) return { chosenIds: answer };
  if (step.kind === 'number' && typeof answer === 'number') return { wrongNumber: answer };
  if (step.kind === 'order') return {};
  if (step.kind === 'match') {
    // A wrong pair whose right option carries a bug becomes the "chosen
    // option", so the Phase 0 bug registry explains it like a choice pick.
    const wrong = firstWrongPair(step, answer);
    if (!wrong?.misconception) return {};
    const label = step.right[wrong.right]?.label;
    if (!label) return {};
    return {
      option: {
        id: `match-${wrong.left}`,
        label,
        correct: false,
        misconception: wrong.misconception,
      },
    };
  }
  return {};
}
