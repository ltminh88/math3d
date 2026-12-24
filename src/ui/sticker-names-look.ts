import { defineStrings } from '../i18n/i18n';

const ts = defineStrings('stickerNamesLook', {
  vi: {
    skillEnLookStarterNumbers: 'Số đếm 1–10',
    skillEnLookStarterColors: 'Màu sắc',
    skillEnLookStarterGreetings: 'Chào hỏi',
    skillEnLookPhonicsInitial: 'Âm đầu A–Z',
    skillEnLookPhonicsShortVowels: 'Nguyên âm ngắn',
    skillEnLookTrace: 'Tô chữ',
    skillEnLookInitialSoundMatch: 'Âm đầu giống nhau',
    skillEnLookListenSentence: 'Nghe câu, chọn câu',
    skillEnLookReadAnswer: 'Đọc bài, trả lời',
    skillEnLookStarterPattern: 'Hỏi và đáp · Mở đầu',
  },
  en: {
    skillEnLookStarterNumbers: 'Numbers 1–10',
    skillEnLookStarterColors: 'Colors',
    skillEnLookStarterGreetings: 'Greetings',
    skillEnLookPhonicsInitial: 'Beginning sounds A–Z',
    skillEnLookPhonicsShortVowels: 'Short vowels',
    skillEnLookTrace: 'Trace letters',
    skillEnLookInitialSoundMatch: 'Same beginning sound',
    skillEnLookListenSentence: 'Listen, choose the sentence',
    skillEnLookReadAnswer: 'Read and answer',
    skillEnLookStarterPattern: 'Ask and answer · Starter',
  },
});

export const NAMES: Readonly<Record<string, () => string>> = {
  'en-look-starter-numbers': () => ts('skillEnLookStarterNumbers'),
  'en-look-starter-colors': () => ts('skillEnLookStarterColors'),
  'en-look-starter-greetings': () => ts('skillEnLookStarterGreetings'),
  'en-look-phonics-initial': () => ts('skillEnLookPhonicsInitial'),
  'en-look-phonics-short-vowels': () => ts('skillEnLookPhonicsShortVowels'),
  'en-look-trace': () => ts('skillEnLookTrace'),
  'en-look-initial-sound-match': () => ts('skillEnLookInitialSoundMatch'),
  'en-look-listen-sentence': () => ts('skillEnLookListenSentence'),
  'en-look-read-answer': () => ts('skillEnLookReadAnswer'),
  'en-look-starter-pattern': () => ts('skillEnLookStarterPattern'),
};
