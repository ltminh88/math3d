// The time a child of grade 3 needs to read a question. Nothing is read aloud here, so everything
// that is printed counts, what to do included: 0.8 seconds a syllable, 75 of them a minute.
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { PromptRef, ReasoningItem, ReasoningStep } from '../reasoning/reasoning-types';
import { isReadingItem } from './reading-question';
import { renderViet3Prompt } from './viet3-strings';

export const MS_FOR_EACH_SYLLABLE = 800;

/** A dash or a gap that stands by itself is nothing to read. */
const syllablesIn = (line: string): number =>
  line.split(/\s+/).filter((one) => /[\p{L}\d]/u.test(one)).length;

/** What the child chooses from, or puts in order. */
function answersOf(step: ReasoningStep): readonly PromptRef[] {
  if (step.kind === 'order') return step.tiles;
  return step.kind === 'choice' || step.kind === 'multi'
    ? step.options.map(({ label }) => label)
    : [];
}

/** Four questions in a row are about the same text: it is read before the first of them. */
const textToRead = (item: ReasoningItem): readonly string[] =>
  isReadingItem(item) && item.opensText ? [item.text.title, ...item.text.paragraphs.flat()] : [];

export function viet3StepReadingMs(item: ReasoningItem, stepIndex: number): number {
  const step = playableSteps(item)[stepIndex];
  if (!step) return 0;
  const lines = [
    ...(stepIndex === 0 ? [...textToRead(item), renderViet3Prompt(item.story)] : []),
    ...answersOf(step).map(renderViet3Prompt),
  ];
  return lines.reduce((count, line) => count + syllablesIn(line), 0) * MS_FOR_EACH_SYLLABLE;
}
