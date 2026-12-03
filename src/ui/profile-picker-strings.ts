import { defineStrings } from '../i18n/i18n';

export const tp = defineStrings('profilePicker', {
  vi: {
    title: 'Ai đang chơi?',
    intro: 'Chạm vào tên của mình để vào chơi.',
    grade3: 'Lớp 3',
    grade1: 'Lớp 1',
    lastPlayer: 'Lần trước',
    switchButton: 'Đổi người chơi',
    switchFailed: 'Chưa đổi được người chơi. Hãy thử lại.',
    resetWho: 'Chỉ xóa tiến trình của {name}. Tiến trình của bạn còn lại vẫn giữ nguyên.',
    importInto: 'Tiến trình sẽ được nhập vào hồ sơ của {name}.',
    importOwner: 'Mã này được xuất từ hồ sơ của {owner}.',
  },
  en: {
    title: "Who's playing?",
    intro: 'Tap your name to start playing.',
    grade3: 'Grade 3',
    grade1: 'Grade 1',
    lastPlayer: 'Last time',
    switchButton: 'Switch player',
    switchFailed: 'Could not switch players. Please try again.',
    resetWho: "Only {name}'s progress is erased. The other player's progress stays as it is.",
    importInto: "The progress will be imported into {name}'s profile.",
    importOwner: "This code was exported from {owner}'s profile.",
  },
});
