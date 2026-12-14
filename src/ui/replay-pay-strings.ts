import { defineStrings } from '../i18n/i18n';

/** The gentle notes on a same-day replay run: half coins on the second run,
 * praise only (no coins) from the third run on. */
export const trp = defineStrings('replayPay', {
  vi: {
    note: 'Chơi lại hôm nay: nhận 1/2 xu',
    noCoinsStart:
      'Hôm nay bạn đã chơi phần này nhiều lần rồi. Lần này chơi để ôn, không có xu nhé.',
    noCoinsNote: 'Chơi lại hôm nay: các câu trả lời lần này không có xu',
    doneXpOnly: '+{xp} XP',
    levelDoneNoCoins: 'Hoàn thành màn chơi! +{xp} XP',
  },
  en: {
    note: 'Played again today: half coins',
    noCoinsStart:
      'You have played this part many times today. This time is just for practice, with no coins.',
    noCoinsNote: 'Played again today: this time the answers earn no coins',
    doneXpOnly: '+{xp} XP',
    levelDoneNoCoins: 'Level complete! +{xp} XP',
  },
});
