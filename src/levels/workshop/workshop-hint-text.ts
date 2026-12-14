// The workshop ladder as shown text (pure): renders workshopHint's ref, with
// one guard on rung 3. Both places that show measurement hints — the
// workshop level and the reasoning round's dialog — go through here, so the
// guard covers both.
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { PromptRef, ReasoningStep } from '../../reasoning/reasoning-types';
import { type WorkshopHintItem, workshopHint } from './workshop-hints';

/** Standalone numbers in a line, thousands groups included ("7 726", "7,726"). */
const numbersIn = (text: string): number[] =>
  (text.match(/[0-9]{1,3}(?:[ \u00A0\u2009\u202F,][0-9]{3})+|[0-9]+/g) ?? []).map((token) =>
    Number(token.replace(/[^0-9]/g, '')),
  );

/** The number the child has to produce or pick on this step, if it is one. */
function stepAnswer(step: ReasoningStep | undefined): number | undefined {
  if (step?.kind === 'number') return step.answer;
  if (step?.kind !== 'choice') return undefined;
  const correct = step.options.find((o) => o.correct)?.label.params?.n;
  return typeof correct === 'number' ? correct : undefined;
}

/**
 * A rung 3 partial step can state the step's own answer when a given is
 * trivial ("Tính 1 × 1 nhé" for an area of 1, "Mỗi vạch nhỏ là 5 độ" for a
 * reading of 5, "tính 16 : 4" when 4 cm is the option to pick): the child
 * copies it instead of working. Those fall back to the rung 2 rule. A given
 * that happens to equal the answer (side 1 cm, 10 jug marks) does not exempt
 * the hint — a number that only sits in the problem is not the answer on
 * screen, and the partial step then just repeats it.
 */
export function workshopHintText(
  item: WorkshopHintItem,
  rung: number,
  stepIndex: number,
  render: (ref: PromptRef) => string,
): string {
  const text = (r: number) => render(workshopHint(item, r, stepIndex));
  if (rung !== 3) return text(rung);
  const answer = stepAnswer(playableSteps(item)[stepIndex]);
  if (answer === undefined || !Number.isInteger(answer)) return text(3);
  const partial = text(3);
  return numbersIn(partial).includes(answer) ? text(2) : partial;
}
