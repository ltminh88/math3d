// A pattern's hidden terms stand in its story as "?". Once a step has settled one (answered right,
// or shown after the third miss) the story says it too, in the order the steps ask them (pure).
import { formatNumber } from '../../numbers/numbers-format';
import type { ReasoningStep } from '../../reasoning/reasoning-types';

/** The number a step asks for: typed on the pad, or picked among the garden's seed packets. */
function settledNumber(step: ReasoningStep): number | null {
  if (step.kind === 'number') return step.answer;
  if (step.kind !== 'choice') return null;
  const n = step.options.find((option) => option.correct)?.label.params?.n;
  return typeof n === 'number' ? n : null;
}

/** The story with its first "?" filled in; as it was when the step settles no number. */
export function fillNextBlank(story: string, step: ReasoningStep): string {
  const term = settledNumber(step);
  if (term === null) return story;
  return story.replace(/(^|[\s:])\?(?=[,\s.]|$)/, `$1${formatNumber(term)}`);
}
