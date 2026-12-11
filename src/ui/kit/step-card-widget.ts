// The input widget for one step of a step card, picked by the step's kind: number
// pad, choices, Đúng/Sai, clock, tap-order, tap-match or toggles + Xong. The card
// keeps the step chain and checks every answer the widget submits.

import {
  firstMisplacedTile,
  type StepAnswer,
  wrongPairs,
} from '../../reasoning/reasoning-step-answers';
import type { PromptRef, ReasoningStep } from '../../reasoning/reasoning-types';
import { createChoiceButtons } from './choice-buttons';
import { createClockSetter } from './clock-setter';
import { createMultiSelectButtons } from './multi-select-buttons';
import { createNumberPad } from './number-pad';
import { createTapMatchStep } from './tap-match-step';
import { createTapOrderStep } from './tap-order-step';
import { createVerdictButtons } from './verdict-buttons';

export interface StepWidget {
  element: HTMLElement;
  destroy(): void;
}

export interface StepWidgetHost {
  renderPrompt: (prompt: PromptRef) => string;
  /** The owner's lifetime, passed on to the number pad. */
  signal?: AbortSignal;
  /** The card's live step index: a submit that leaves it unchanged was wrong. */
  currentStep(): number;
  submit(answer: StepAnswer): void;
}

export function createStepWidget(
  step: ReasoningStep,
  host: StepWidgetHost,
  doc: Document,
): StepWidget {
  const { renderPrompt, submit } = host;
  const choices = (s: ReasoningStep) =>
    s.kind === 'choice' || s.kind === 'multi'
      ? s.options.map((o) => ({ id: o.id, label: renderPrompt(o.label) }))
      : [];
  if (step.kind === 'number') {
    const pad = createNumberPad(
      {
        activeInput: true,
        // Fixed 6 (enough for 100 000, the game's number ceiling) — never
        // derived from the answer's length: that would leak how many digits
        // the answer has. (The default 3 once cut "1000" to "100".)
        maxDigits: 6,
        signal: host.signal,
        onSubmit: (value) => {
          submit(value);
          pad.clear();
        },
      },
      doc,
    );
    return pad;
  }
  if (step.kind === 'choice') return createChoiceButtons(choices(step), (c) => submit(c.id), doc);
  if (step.kind === 'verdict') return createVerdictButtons((v) => submit(v), doc);
  if (step.kind === 'set-clock')
    return createClockSetter(
      { snapMinutes: step.snapMinutes, onDone: (setting) => submit(setting) },
      doc,
    );
  if (step.kind === 'order') {
    const order = createTapOrderStep(
      step.tiles.map((t) => renderPrompt(t)),
      (sequence) => {
        const before = host.currentStep();
        submit(sequence);
        if (host.currentStep() === before) {
          const misplaced = firstMisplacedTile(step, sequence);
          if (misplaced !== null) order.markWrong(misplaced);
        }
      },
      doc,
    );
    return order;
  }
  if (step.kind === 'match') {
    const match = createTapMatchStep(
      step.left.map((t) => renderPrompt(t)),
      step.right.map((o) => renderPrompt(o.label)),
      (pairs) => {
        const before = host.currentStep();
        submit(pairs);
        if (host.currentStep() === before) match.markWrong(wrongPairs(step, pairs));
      },
      doc,
    );
    return match;
  }
  if (step.kind === 'multi') {
    const multi = createMultiSelectButtons(
      choices(step),
      (ids) => {
        const before = host.currentStep();
        submit(ids);
        if (host.currentStep() === before) multi.reset();
      },
      doc,
    );
    return multi;
  }
  const _exhaustive: never = step;
  throw new Error(`step-card: unknown step kind ${(_exhaustive as { kind: string }).kind}`);
}
