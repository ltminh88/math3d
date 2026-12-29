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

/** "Thứ ba, Thứ hai hay Chủ nhật?" for answers in words; numbers and signs a child knows by sight.
    A voice would spell out the arrow of "▲ Hàng trên", so a sign in front of the words is left out. */
function answersAloud(item: ReasoningItem, stepIndex: number): string {
  const step = playableSteps(item)[stepIndex];
  if (step?.kind !== 'choice') return '';
  // Buttons that carry a drawing are not read out: naming them would answer the question.
  if (step.options.some((option) => option.drawing)) return '';
  const labels = step.options.map(({ label }) =>
    renderGrade1Prompt(label).replace(/^[^\p{L}\d]+/u, ''),
  );
  if (!labels.every((label) => /\p{L}{2}/u.test(label))) return '';
  const params = { others: labels.slice(0, -1).join(', '), last: labels.at(-1) ?? '' };
  return renderGrade1Prompt({ key: 'oneOfThese', params });
}

const together = (...parts: readonly string[]): string => parts.filter(Boolean).join(' ');

/** The story, then what the step asks. */
export function questionAloud(item: ReasoningItem, stepIndex: number): string {
  const asked = inTurn([item.story, ...promptsOfStep(item, stepIndex)]);
  return together(asked, answersAloud(item, stepIndex));
}

/** What the step asks beside the story; empty when the story has asked it all. */
export function stepAloud(item: ReasoningItem, stepIndex: number): string {
  return together(inTurn(promptsOfStep(item, stepIndex)), answersAloud(item, stepIndex));
}
