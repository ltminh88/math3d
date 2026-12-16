// The parent-PIN gate in front of a save-code import, as a small controller over the same
// keypad state machine the real-gift delivery uses: verify, or set twice when the device has
// no PIN yet, with the same wrong-try lock and forgot-PIN reset. Nothing is decoded or
// applied until the gate passes; cancelling leaves the pasted code and the progress as they
// were. The dialog that draws the keypad is save-code-pin-dialog.ts.
import { pinNoticeText } from '../shop/shop-gift-actions';
import { tgift } from '../shop/shop-gift-strings';
import { type PinEntry, pressPinKey, startPinEntry, submitPin } from '../shop/shop-pin-entry-flow';
import type { ParentPinAccess } from '../store/parent-pin-settings';
import { type DecodedSaveCode, decodeSaveCode, SaveCodeError } from '../store/save-code-codec';
import { saveCodeErrorText } from './save-code-strings';

export interface SaveCodePinGate {
  readonly entry: PinEntry;
  readonly forgotConfirm: boolean;
  readonly message: string;
  /** Passed or cancelled: the caller has taken the dialog over. */
  readonly finished: boolean;
  press(key: string): void;
  submit(): void;
  cancel(): void;
  forgot(): void;
  forgotYes(): void;
  forgotNo(): void;
}

export interface SaveCodePinHooks {
  /** The PIN was right (or just set): the import may go on. */
  onPassed(pinWasSet: boolean): void;
  onCancelled(): void;
}

export function createSaveCodePinGate(
  access: ParentPinAccess,
  hooks: SaveCodePinHooks,
): SaveCodePinGate {
  let entry = startPinEntry({ kind: 'confirm' }, access);
  let forgotConfirm = false;
  let message = pinNoticeText(entry.notice);
  let finished = false;

  const show = (next: PinEntry, text = pinNoticeText(next.notice)) => {
    entry = next;
    forgotConfirm = false;
    message = text;
  };

  return {
    get entry() {
      return entry;
    },
    get forgotConfirm() {
      return forgotConfirm;
    },
    get message() {
      return message;
    },
    get finished() {
      return finished;
    },
    press(key) {
      if (finished || forgotConfirm) return;
      show(pressPinKey(entry, key), '');
    },
    submit() {
      if (finished || forgotConfirm) return;
      const step = submitPin(entry, access);
      if ('entry' in step) return show(step.entry);
      finished = true;
      hooks.onPassed(step.pinWasSet);
    },
    cancel() {
      if (finished) return;
      finished = true;
      hooks.onCancelled();
    },
    forgot() {
      if (finished) return;
      forgotConfirm = true;
      message = '';
    },
    forgotYes() {
      if (finished || !forgotConfirm) return;
      access.reset();
      show(startPinEntry({ kind: 'confirm' }, access), tgift('forgotDone'));
    },
    forgotNo() {
      if (finished) return;
      forgotConfirm = false;
      message = '';
    },
  };
}

export type GatedDecode = { ok: true; decoded: DecodedSaveCode } | { ok: false; error: string };

/** Decoding happens only after the gate: a damaged code reports the same error as before. */
export function decodeSaveCodeAfterPin(draft: string): GatedDecode {
  try {
    return { ok: true, decoded: decodeSaveCode(draft) };
  } catch (err) {
    return {
      ok: false,
      error: saveCodeErrorText(err instanceof SaveCodeError ? err.reason : 'payload'),
    };
  }
}
