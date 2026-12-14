// The workshop ladder as shown text (pure): renders workshopHint's ref, with
// one guard on rung 3. Both places that show measurement hints — the
// workshop level and the reasoning round's dialog — go through here, so the
// guard covers both.
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { PromptRef } from '../../reasoning/reasoning-types';
import { type WorkshopHintItem, workshopHint } from './workshop-hints';

/** Standalone numbers in a line, thousands groups included ("7 726", "7,726"). */
const numbersIn = (text: string): number[] =>
  (text.match(/[0-9]{1,3}(?:[ \u00A0\u2009\u202F,][0-9]{3})+|[0-9]+/g) ?? []).map((token) =>
    Number(token.replace(/[^0-9]/g, '')),
  );

/**
 * A rung 3 partial step can state the step's own answer when a given is
 * trivial ("Tính 1 × 1 nhé" for an area of 1, "Mỗi vạch nhỏ là 5 độ" for a
 * reading of 5): the child copies it instead of working. Those fall back to
 * the rung 2 rule. A given that happens to equal the answer (side 1 cm, 10
 * jug marks) does not exempt the hint — a number that only sits in the
 * problem is not the answer on screen, and the partial step then just
 * repeats it.
 */
export function workshopHintText(
  item: WorkshopHintItem,
  rung: number,
  stepIndex: number,
  render: (ref: PromptRef) => string,
): string {
  const text = (r: number) => render(workshopHint(item, r, stepIndex));
  if (rung !== 3) return text(rung);
  const step = playableSteps(item)[stepIndex];
  if (step?.kind !== 'number' || !Number.isInteger(step.answer)) return text(3);
  const partial = text(3);
  return numbersIn(partial).includes(step.answer) ? text(2) : partial;
}
