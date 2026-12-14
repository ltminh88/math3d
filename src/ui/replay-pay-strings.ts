import { defineStrings } from '../i18n/i18n';

/** The gentle notes on a same-day replay run: half coins on the second run,
 * praise only (no coins) from the third run on. */
export const trp = defineStrings('replayPay', {
  vi: {
    note: 'Chơi lại hôm nay: nhận 1/2 xu',
    noCoinsStart: 'Hôm nay con đã chơi phần này 2 lần rồi. Lần này chơi để ôn, không có xu nhé.',
    noCoinsNote: 'Chơi lại hôm nay: lần này chơi để ôn, không có xu',
    doneXpOnly: '+{xp} XP',
    levelDoneNoCoins: 'Hoàn thành màn chơi! +{xp} XP',
  },
  en: {
    note: 'Played again today: half coins',
    noCoinsStart:
      'You already played this part twice today. This time is just for practice, with no coins.',
    noCoinsNote: 'Played again today: this time is just for practice, with no coins',
    doneXpOnly: '+{xp} XP',
    levelDoneNoCoins: 'Level complete! +{xp} XP',
  },
});
