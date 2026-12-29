// Test builds only: what each playable step of an item expects, in the words on its buttons.
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { PromptRef, ReasoningItem } from '../../reasoning/reasoning-types';

/** What a step card expects, per playable step, so a spec can answer it by taps. */
export type PlannedStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; label: string }
  | { kind: 'multi'; ids: string[] }
  | { kind: 'verdict'; answer: boolean }
  | { kind: 'set-clock'; h: number; m: number }
  | { kind: 'build-syllable'; initial: string; rhyme: string; tone: string }
  | { kind: 'order'; tiles: string[]; answer: number[] }
  | { kind: 'match'; left: string[]; right: string[]; pairs: number[] };

export function plannedSteps(
  item: ReasoningItem,
  render: (prompt: PromptRef) => string,
): PlannedStep[] {
  return playableSteps(item).map((step): PlannedStep => {
    if (step.kind === 'number') return { kind: 'number', answer: step.answer };
    if (step.kind === 'verdict') return { kind: 'verdict', answer: step.answer };
    if (step.kind === 'set-clock') return { kind: 'set-clock', h: step.h, m: step.m };
    if (step.kind === 'build-syllable')
      return { kind: 'build-syllable', initial: step.initial, rhyme: step.rhyme, tone: step.tone };
    if (step.kind === 'order')
      return {
        kind: 'order',
        tiles: step.tiles.map((t) => render(t)),
        answer: [...step.answer],
      };
    if (step.kind === 'match')
      return {
        kind: 'match',
        left: step.left.map((t) => render(t)),
        right: step.right.map((o) => render(o.label)),
        pairs: [...step.pairs],
      };
    const right = step.options.filter((o) => o.correct);
    if (step.kind === 'multi') return { kind: 'multi', ids: right.map((o) => o.id) };
    return {
      kind: 'choice',
      label: right.map((o) => render(o.label)).join(', '),
    };
  });
}
