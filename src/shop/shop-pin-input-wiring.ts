// Physical keys and the 3-second hold of "forgot PIN" for the PIN keypad in the shop panel.
import { padKeyFromKeyboard } from '../ui/kit/number-pad';
import type { GiftActionData } from './shop-gift-actions';

export const FORGOT_HOLD_MS = 3000;

/** Digit, Backspace/Delete or Enter on the keypad screen; Enter on a focused button stays a click. */
export function pinActionForKey(
  event: KeyboardEvent,
): { action: string; data: GiftActionData } | undefined {
  const key = padKeyFromKeyboard(event.key);
  if (!key || event.ctrlKey || event.metaKey || event.altKey) return undefined;
  if (key === 'ok') {
    if ((event.target as HTMLElement).closest('button')) return undefined;
    return { action: 'pin-ok', data: { item: 'pin' } };
  }
  if (key === 'erase') return { action: 'pin-erase', data: { item: 'pin' } };
  return { action: 'digit', data: { item: 'pin', digit: key } };
}

/** A pointer held on the forgot-PIN button for FORGOT_HOLD_MS calls `onHeld`; letting go
 * earlier cancels. The button fills up while held (CSS class `holding`). */
export function wireForgotHold(panel: HTMLElement, onHeld: () => void): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let held: HTMLElement | undefined;
  const stop = () => {
    clearTimeout(timer);
    timer = undefined;
    held?.classList.remove('holding');
    held = undefined;
  };
  panel.addEventListener('pointerdown', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-action="pin-forgot"]');
    if (!button) return;
    stop();
    held = button;
    button.classList.add('holding');
    timer = setTimeout(() => {
      stop();
      onHeld();
    }, FORGOT_HOLD_MS);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const)
    panel.addEventListener(type, stop);
  panel.addEventListener('contextmenu', (event) => {
    if ((event.target as HTMLElement).closest('[data-action="pin-forgot"]')) event.preventDefault();
  });
}
