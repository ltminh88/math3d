// The words of grade-1 Vietnamese questions, in both languages like every block of the game.
// The Vietnamese is what the child reads; the English stands beside it for the other language
// of the page. A picture option renders as the picture alone, never its word.
import { defineBlockWords } from '../grade1/grade1-block-words';
import type { PromptRef } from '../reasoning/reasoning-types';

export const vietWords = defineBlockWords('viet1', {
  vi: {
    word: '{word}',
    picture: '{picture}',
    initial: '{initial}',
    pictureWord: 'Nhìn tranh, chọn tiếng đúng.',
    pictureWordTone: 'Nhìn tranh, chọn tiếng đúng dấu.',
    wordPicture: 'Đọc tiếng này, chọn tranh đúng: {word}',
    build: 'Nhìn tranh, ghép tiếng đúng.',
    split: 'Tách tiếng này: {word}',
    fillInitial: 'Nhìn tranh, chọn âm đầu còn thiếu: {blank}',
    listenPicture: 'Nghe tiếng được đọc, chọn tranh đúng.',
    fixSpelling: 'Nhìn tranh, chọn cách viết đúng.',
    fixSpellingPhrase: 'Chọn cách viết đúng cho cụm từ: {phrase}',
    findInitial: 'Tiếng nào bắt đầu bằng âm {initial}?',
    findRhyme: 'Tiếng nào có vần {rhyme}?',
    findTone: 'Tiếng nào có dấu {tone}?',
    findNoTone: 'Tiếng nào không có dấu thanh?',
    trueFalse: 'Nhìn tranh: tiếng này đúng hay sai? {word}',
    order: 'Nhìn tranh, xếp các thẻ thành cụm từ đúng.',
    hintPicture: 'Nhìn tranh thật kĩ nhé!',
    hintRead: 'Đọc chậm từng tiếng một nhé!',
    hintSpell: 'Đánh vần: âm đầu, rồi vần, rồi dấu nhé!',
    hintListen: 'Bấm loa để nghe lại nhé!',
    hintSound: 'Đọc từng tiếng và nghe âm đầu của nó nhé!',
    hintTone: 'Nhìn dấu trên mỗi tiếng nhé!',
  },
  en: {
    word: '{word}',
    picture: '{picture}',
    initial: '{initial}',
    pictureWord: 'Look at the picture and choose the right word.',
    pictureWordTone: 'Look at the picture and choose the word with the right tone.',
    wordPicture: 'Read this word and choose the right picture: {word}',
    build: 'Look at the picture and build the right word.',
    split: 'Split this word: {word}',
    fillInitial: 'Look at the picture and choose the missing first sound: {blank}',
    listenPicture: 'Listen to the word and choose the right picture.',
    fixSpelling: 'Look at the picture and choose the right spelling.',
    fixSpellingPhrase: 'Choose the right spelling for the phrase: {phrase}',
    findInitial: 'Which word begins with the sound {initial}?',
    findRhyme: 'Which word has the rhyme {rhyme}?',
    findTone: 'Which word has the {tone} tone?',
    findNoTone: 'Which word has no tone mark?',
    trueFalse: 'Look at the picture: is this word right or wrong? {word}',
    order: 'Look at the picture and put the cards in the right order.',
    hintPicture: 'Look at the picture carefully!',
    hintRead: 'Read one word at a time, slowly!',
    hintSpell: 'Spell it out: first sound, then rhyme, then tone!',
    hintListen: 'Tap the speaker to hear it again!',
    hintSound: 'Read each word and listen to its first sound!',
    hintTone: 'Look at the tone mark on each word!',
  },
});

/** Renders one prompt of a Vietnamese question in the page's language. */
export function renderVietPrompt(prompt: PromptRef): string {
  if (!prompt.key) return '';
  return vietWords.text(prompt.key, prompt.params);
}
