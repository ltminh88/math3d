// What is read of a question to a child who cannot read it yet. Signs and blanks become words part
// by part: "4 + 3 = ?" is a question of its own whatever comes after it.
import { getLanguage } from '../i18n/i18n';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { PromptRef, ReasoningItem } from '../reasoning/reasoning-types';
import { renderGrade1Prompt } from './grade1-words';
import { spokenQuestion } from './spoken-question';

/** Every part ends as a sentence does, so the voice takes a breath before the next. */
function inTurn(prompts: readonly PromptRef[]): string {
  return prompts
    .map((prompt) => spokenQuestion(renderGrade1Prompt(prompt), getLanguage()))
    .filter(Boolean)
    .map((part) => (/[.?!:]$/.test(part) ? part : `${part}.`))
    .join(' ');
}

function promptsOfStep(item: ReasoningItem, stepIndex: number): readonly PromptRef[] {
  const step = playableSteps(item)[stepIndex];
  if (!step) return [];
  return step.kind === 'verdict' ? [step.prompt, step.statement] : [step.prompt];
}

/** The story, then what the step asks. */
export function questionAloud(item: ReasoningItem, stepIndex: number): string {
  return inTurn([item.story, ...promptsOfStep(item, stepIndex)]);
}

/** What the step asks beside the story; empty when the story has asked it all. */
export function stepAloud(item: ReasoningItem, stepIndex: number): string {
  return inTurn(promptsOfStep(item, stepIndex));
}
