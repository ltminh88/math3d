// The parent-PIN keypad drawn in the shared dialog before a save code is imported: the same
// keypad, hold-to-forget button and keyboard handling as the real-gift delivery in the shop.
// The gate itself (verify / set twice / lock / cancel) is save-code-pin-gate.ts; this file
// only draws it and routes taps and keys. Cancelling returns to the paste box untouched.
import '../shop/shop-pin-keypad.css';
import { pinActionForKey, wireForgotHold } from '../shop/shop-pin-input-wiring';
import { forgotConfirmHtml, pinScreenHtml } from '../shop/shop-pin-markup';
import { appParentPin } from '../store/parent-pin-settings';
import { openDialog } from './dialog';
import { byId } from './icons';
import { announce } from './kit/aria-announcer';
import { createSaveCodePinGate, type SaveCodePinHooks } from './save-code-pin-gate';
import { ts } from './save-code-strings';

const PIN_TITLE = '#shop-pin-title';

export function openSaveCodePin(hooks: SaveCodePinHooks): void {
  const gate = createSaveCodePinGate(appParentPin(), hooks);
  // Escape, the x button or a back gesture closes the dialog without going through Cancel:
  // treat it as Cancel, so the pasted code is kept instead of lost.
  const dialog = byId<HTMLDialogElement>('dialog');
  const onClose = () => {
    dialog.removeEventListener('close', onClose);
    if (!gate.finished) gate.cancel();
  };
  dialog.addEventListener('close', onClose);

  const render = (focus = PIN_TITLE) => {
    const status = `<p class="shop-status" role="status" aria-live="polite">${gate.message}</p>`;
    const body = gate.forgotConfirm
      ? forgotConfirmHtml(status)
      : pinScreenHtml(gate.entry, ts('pinContext'), status);
    openDialog(ts('importTitle'), `<div class="save-code-pin">${body}</div>`, 'save-code');
    const panel = byId('dialog-content').querySelector<HTMLElement>('.save-code-pin');
    if (!panel) return;
    panel.onclick = (event) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!button) return;
      const { action, digit } = button.dataset;
      // A pointer must hold "forgot PIN" (wireForgotHold); a keyboard press goes on.
      if (action === 'pin-forgot' && event.detail !== 0) return;
      act(action ?? '', digit);
    };
    panel.onkeydown = (event) => {
      if (gate.forgotConfirm) return;
      const key = pinActionForKey(event);
      if (!key) return;
      event.preventDefault();
      act(key.action, key.data.digit);
    };
    wireForgotHold(panel, () => act('pin-forgot'));
    if (gate.message) announce(gate.message);
    panel.querySelector<HTMLElement>(focus)?.focus();
  };

  const act = (action: string, digit?: string) => {
    // Once the gate has passed or cancelled, the hook owns the dialog; a late keypad
    // action must not redraw the dead keypad over it.
    if (gate.finished) return;
    switch (action) {
      case 'digit':
        gate.press(digit ?? '');
        render(`[data-digit="${digit}"]`);
        break;
      case 'pin-erase':
        gate.press('erase');
        render('.pin-erase');
        break;
      case 'pin-ok':
        gate.submit();
        // Passed: the hook has taken the dialog over (the overwrite ask, the paste box
        // with the error, or the import still running).
        if (!gate.finished) render();
        break;
      case 'pin-cancel':
        gate.cancel();
        break;
      case 'pin-forgot':
        gate.forgot();
        render();
        break;
      case 'pin-forgot-yes':
        gate.forgotYes();
        render();
        break;
      case 'pin-forgot-no':
        gate.forgotNo();
        render();
        break;
      default:
        break;
    }
    if (gate.finished) dialog.removeEventListener('close', onClose);
  };

  render();
}
