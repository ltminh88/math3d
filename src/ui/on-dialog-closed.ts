import { byId } from './icons';

/**
 * Calls `closed` when the page's dialog is shut, until `signal` is aborted. The browser tells of
 * a closing a moment after it: a dialog that is open by then shows something newer, whose own
 * closing is still to come.
 */
export function onDialogClosed(signal: AbortSignal, closed: () => void): void {
  const dialog = byId<HTMLDialogElement>('dialog');
  dialog.addEventListener(
    'close',
    () => {
      if (!dialog.open) closed();
    },
    { signal },
  );
}
