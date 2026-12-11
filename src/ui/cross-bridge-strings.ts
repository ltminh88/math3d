// The "Qua cầu" label on the #interact button (vi source, EN translation).
import { defineStrings, t } from '../i18n/i18n';

export const crossBridgeStrings = defineStrings('crossBridge', {
  vi: {
    label: 'Qua cầu',
  },
  en: {
    label: 'Cross the bridge',
  },
});

/** The "Qua cầu" label in the current language. */
export function crossBridgeLabel(): string {
  return t('crossBridge.label');
}
