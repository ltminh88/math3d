import { announce } from './aria-announcer';
import { createUiButton } from './ui-button';
import { tk } from './ui-kit-strings';

export interface Choice {
  id: string;
  label: string;
}

export interface ChoiceButtons {
  element: HTMLElement;
  setDisabled(disabled: boolean): void;
  destroy(): void;
}

/** Letters a label may have and still stand three or four to a row on a phone. */
const SHORT_LABEL = 9;

/** 2-4 large answer buttons. More or fewer is a programming error, so it throws. */
export function createChoiceButtons(
  choices: readonly Choice[],
  onChoose: (choice: Choice) => void,
  doc: Document = document,
): ChoiceButtons {
  if (choices.length < 2 || choices.length > 4) {
    throw new RangeError(`createChoiceButtons needs 2-4 choices, got ${choices.length}`);
  }
  const element = doc.createElement('div');
  const long = choices.every((choice) => choice.label.length > SHORT_LABEL);
  element.className = long ? 'kit-choices kit-choices--long' : 'kit-choices';
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', tk('choices'));
  const buttons = choices.map((choice) => {
    const button = createUiButton(
      {
        label: choice.label,
        variant: 'secondary',
        onClick: () => {
          announce(choice.label, doc);
          onChoose(choice);
        },
      },
      doc,
    );
    return button;
  });
  // Four answers stand four or two to a row, never three and one: a pair keeps together.
  const rows = buttons.length === 4 ? [buttons.slice(0, 2), buttons.slice(2)] : [];
  for (const row of rows) {
    const pair = doc.createElement('div');
    pair.className = 'kit-choices__pair';
    pair.append(...row);
    element.appendChild(pair);
  }
  if (rows.length === 0) element.append(...buttons);
  return {
    element,
    setDisabled: (disabled) => {
      for (const button of buttons) button.disabled = disabled;
    },
    destroy: () => element.remove(),
  };
}
