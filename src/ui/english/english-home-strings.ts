import { defineStrings } from '../../i18n/i18n';

/** English home strings (vi source; en with the same keys). */
export const th = defineStrings('englishHome', {
  vi: {
    title: 'Tiếng Anh lớp 1',
    subtitle: 'Chọn một chặng để chơi trên Đảo Tiếng Anh.',
    backToMenu: 'Về menu',
    stage: 'Chặng {n}',
    stageName: 'Chữ {name}',
    cardLabel: '{stageName}, {stars} sao',
    lockedNote: 'Chơi chặng trước để mở chặng này',
    cardsGroup: 'Các chặng trên Đảo Tiếng Anh',
    homeLoadFailed: 'Chưa mở được Tiếng Anh lớp 1. Bạn bấm lại nhé!',
    legacyBlockTitle: 'Bảng chữ cái',
    blockTitle: 'Khối {n}',
    blockMeta: '{passed}/{total} chặng · {stars} sao',
    lockHint2Star: 'Cần 2 ⭐ ở chặng trước',
    englishOnlyNote: 'Bây giờ mình cùng học tiếng Anh nhé! Toán và sách LOOK sẽ mở sau.',
    notOpenYet: 'Chỗ này chưa mở đâu. Mình học tiếng Anh tiếp nhé!',
  },
  en: {
    title: 'English Grade 1',
    subtitle: 'Pick a stage to play on English Island.',
    backToMenu: 'Back to menu',
    stage: 'Stage {n}',
    stageName: 'Letters {name}',
    cardLabel: '{stageName}, {stars} stars',
    lockedNote: 'Finish the previous stage to open this one',
    cardsGroup: 'Stages on English Island',
    homeLoadFailed: 'Could not open English Grade 1. Please tap again!',
    legacyBlockTitle: 'Alphabet',
    blockTitle: 'Block {n}',
    blockMeta: '{passed}/{total} stages · {stars} stars',
    lockHint2Star: 'Needs 2 ⭐ on the previous stage',
    englishOnlyNote: "Let's learn English for now! Math and the LOOK book open later.",
    notOpenYet: "This place isn't open yet. Let's keep learning English!",
  },
});
