import { byId } from './icons';

/**
 * Calls `closed` when the page's dialog is shut, until `signal` is aborted. The browser tells of
 * a closing a moment after it, so some of what it tells is about something else: a dialog that is
 * open by then shows something newer, whose own closing is still to come; and until `shown` says
 * that the caller has put something on the screen, the dialog before it was the one shut.
 */
export function onDialogClosed(
  signal: AbortSignal,
  closed: () => void,
  shown: () => boolean = () => true,
): void {
  const dialog = byId<HTMLDialogElement>('dialog');
  const startedInDialog = dialog.open;
  dialog.addEventListener(
    'close',
    () => {
      if (!dialog.open && (startedInDialog || shown())) closed();
    },
    { signal },
  );
}
