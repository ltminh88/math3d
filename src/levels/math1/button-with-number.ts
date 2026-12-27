// On a keyboard a child types the number it has counted, and the answers stand in any order: a key
// presses the number it says. Answers that are no numbers go by their place, as in the castle.
import { type ButtonForDigit, buttonAtPlace } from '../numberfort/numberfort-input';

const textOf = (button: HTMLButtonElement): string => button.textContent?.trim() ?? '';

export const buttonWithNumber: ButtonForDigit = (buttons, digit) => {
  if (!buttons.every((button) => /^\d+$/.test(textOf(button))))
    return buttonAtPlace(buttons, digit);
  const exact = buttons.find((button) => textOf(button) === digit);
  // "10" has no key of its own: its first digit does when no other answer begins with it.
  const longer = buttons.filter((button) => textOf(button).startsWith(digit));
  return exact ?? (longer.length === 1 ? longer[0] : undefined);
};
