// VLM's one-line hint when a key/joystick push into the river cannot move the
// player (bridge done): the bridge is just ahead, follow the bank to it.
import { defineStrings, t } from '../i18n/i18n';

export const riverHintStrings = defineStrings('riverHint', {
  vi: {
    hint: 'Cầu ở phía trước — đi men theo bờ sông tới chỗ cầu nhé!',
  },
  en: {
    hint: 'The bridge is just ahead — follow the riverbank to the crossing!',
  },
});

/** The river hint in the current language. */
export function riverHint(): string {
  return t('riverHint.hint');
}
