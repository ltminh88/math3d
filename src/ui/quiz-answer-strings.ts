import { defineStrings } from '../i18n/i18n';

/** Bridge-quiz strings: vi is the source, written for kids aged 7-9.
 * The praise lives here, not in the legacy table — that table is frozen
 * by the golden corpus (legacy-translator.golden.test.ts). */
export const tq = defineStrings('quiz', {
  vi: {
    noRewardPraise: 'Đúng rồi! Lần sau mình cố chọn đúng ngay từ đầu nhé',
  },
  en: {
    noRewardPraise: "That's right! Next time, let's try to get it right the first time.",
  },
});
