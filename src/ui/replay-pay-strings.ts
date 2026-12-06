import { defineStrings } from '../i18n/i18n';

/** The gentle note on a run's result line when it was a same-day replay (half coins). */
export const trp = defineStrings('replayPay', {
  vi: { note: 'Chơi lại hôm nay: nhận 1/2 xu' },
  en: { note: 'Played again today: half coins' },
});
