// The question of a field round. The panel and the guide ask one and the same: over a missing
// factor the guide used to ask how many plants there are, and that answer was wrong.
import { type FieldRound, missingEquation } from './field-round-flow';
import { tf } from './field-strings';

export function roundQuestion(round: FieldRound): string {
  switch (round.type) {
    case 'build':
      return tf('totalPrompt');
    case 'equations':
      return tf('equationsPrompt');
    case 'recall':
      return tf('recallPrompt');
    case 'missing':
      return tf('missingPrompt', { equation: missingEquation(round) });
  }
}
