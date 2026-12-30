// The words of grade-1 Vietnamese questions, in both languages like every block of the game.
// The Vietnamese is what the child reads; the English stands beside it for the other language
// of the page. A picture option renders as the picture alone, never its word. A question
// about a word says "từ"; "tiếng" is kept for questions about a first sound, a rhyme, a
// tone, splitting and building.
import { defineBlockWords } from '../grade1/grade1-block-words';
import type { PromptRef } from '../reasoning/reasoning-types';

export const vietWords = defineBlockWords('viet1', {
  vi: {
    word: '{word}',
    picture: '{picture}',
    initial: '{initial}',
    pictureWord: 'Nhìn tranh, chọn từ đúng.',
    pictureWordTone: 'Nhìn tranh, chọn từ đúng dấu.',
    wordPicture: 'Đọc từ này, chọn tranh đúng: {word}',
    build: 'Nhìn tranh, ghép tiếng đúng.',
    split: 'Tách tiếng này: {word}',
    fillInitial: 'Nhìn tranh, chọn âm đầu còn thiếu: {blank}',
    listenPicture: 'Nghe từ được đọc, chọn tranh đúng.',
    fixSpelling: 'Nhìn tranh, chọn cách viết đúng.',
    findInitial: 'Tiếng nào bắt đầu bằng âm {initial}?',
    findRhyme: 'Tiếng nào có vần {rhyme}?',
    findTone: 'Tiếng nào có dấu {tone}?',
    findNoTone: 'Tiếng nào không có dấu thanh?',
    trueFalse: 'Từ này có đúng với tranh không?',
    order: 'Nhìn tranh, xếp các thẻ thành câu đúng.',
    matchWordPicture: 'Nối tiếng với tranh đúng.',
    listenWord: 'Nghe từ được đọc, chọn tiếng đúng.',
    fillRhyme: 'Nhìn tranh, chọn vần còn thiếu: {blank}',
    hintPicture: 'Nhìn tranh thật kĩ nhé!',
    hintMatch: 'Đọc từng tiếng, tìm tranh của nó nhé!',
    hintRead: 'Đọc chậm từng tiếng một nhé!',
    hintSpell: 'Đánh vần: âm đầu, rồi vần, rồi dấu nhé!',
    hintListen: 'Bấm loa để nghe lại nhé!',
    hintTone: 'Nhìn dấu trên mỗi tiếng nhé!',
    hintToneOnly: 'Các tiếng chỉ khác nhau ở dấu: đọc từng dấu nhé!',
    hintListenName: 'Nghe xong, gọi tên từng tranh nhé!',
    hintFillInitial: 'Gọi tên tranh, nghe xem tiếng ấy bắt đầu thế nào nhé!',
    hintFillRhyme: 'Gọi tên tranh, đọc phần sau âm đầu nhé!',
    hintSpellingRule: 'Nhớ luật: trước e, ê, i viết k, gh, ngh nhé!',
    hintSpellingGi: 'Đọc từng nút, xem cả âm đầu và dấu nhé!',
    hintTrueFalse: 'Đọc từ trên thẻ, rồi nhìn lại tranh nhé!',
    hintOrder: 'Ai đứng trước, làm gì đứng sau nhé!',
    hintFindInitial: 'Nhìn chữ đứng đầu mỗi tiếng nhé!',
    hintFindRhyme: 'Bỏ âm đầu đi, đọc phần còn lại nhé!',
  },
  en: {
    word: '{word}',
    picture: '{picture}',
    initial: '{initial}',
    pictureWord: 'Look at the picture and choose the right word.',
    pictureWordTone: 'Look at the picture and choose the word with the right tone.',
    wordPicture: 'Read this word and choose the right picture: {word}',
    build: 'Look at the picture and build the right syllable.',
    split: 'Split this syllable: {word}',
    fillInitial: 'Look at the picture and choose the missing first sound: {blank}',
    listenPicture: 'Listen to the word and choose the right picture.',
    fixSpelling: 'Look at the picture and choose the right spelling.',
    findInitial: 'Which syllable begins with the sound {initial}?',
    findRhyme: 'Which syllable has the rhyme {rhyme}?',
    findTone: 'Which syllable has the {tone} tone?',
    findNoTone: 'Which syllable has no tone mark?',
    trueFalse: 'Does this word match the picture?',
    order: 'Look at the picture and put the cards into the right sentence.',
    matchWordPicture: 'Match each word to its picture.',
    listenWord: 'Listen to the word and choose the right syllable.',
    fillRhyme: 'Look at the picture and choose the missing rhyme: {blank}',
    hintPicture: 'Look at the picture carefully!',
    hintMatch: 'Read each word and find its picture!',
    hintRead: 'Read one syllable at a time, slowly!',
    hintSpell: 'Spell it out: first sound, then rhyme, then tone!',
    hintListen: 'Tap the speaker to hear it again!',
    hintTone: 'Look at the tone mark on each syllable!',
    hintToneOnly: 'The syllables differ only in tone: read each tone mark!',
    hintListenName: 'After listening, name each picture!',
    hintFillInitial: 'Name the picture and listen to how the syllable begins!',
    hintFillRhyme: 'Name the picture and read the part after the first sound!',
    hintSpellingRule: 'Remember the rule: before e, ê, i write k, gh, ngh!',
    hintSpellingGi: 'Read each button, first sound and tone both!',
    hintTrueFalse: 'Read the word on the card, then look at the picture again!',
    hintOrder: 'Who comes first, what they do comes after!',
    hintFindInitial: 'Look at the first letters of each syllable!',
    hintFindRhyme: 'Take the first sound away and read what is left!',
  },
});

/** Renders one prompt of a Vietnamese question in the page's language. */
export function renderVietPrompt(prompt: PromptRef): string {
  if (!prompt.key) return '';
  return vietWords.text(prompt.key, prompt.params);
}
