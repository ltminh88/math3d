// Word bank, block E–H (Phase 2A, self-written): simple Pre-A1 words with a
// short Vietnamese gloss and an emoji picture. Every word has a picture.
import type { EnglishWord } from '../english-types';
import { SVG_ELEVEN } from './number-key-pictures';
import { SVG_CHILD_BACKPACK, SVG_HEART } from './svg-pictures';

export const WORD_BANK_E_H: readonly EnglishWord[] = [
  { word: 'eat', gloss: 'ăn', picture: '🍽️' },
  { word: 'eat breakfast', gloss: 'ăn sáng', picture: '🍳' },
  { word: 'egg', gloss: 'quả trứng', picture: '🥚' },
  { word: 'eight', gloss: 'số tám', picture: '8️⃣' },
  { word: 'elephant', gloss: 'con voi', picture: '🐘' },
  { word: 'eleven', gloss: 'số mười một', picture: SVG_ELEVEN },
  { word: 'eye', gloss: 'mắt', picture: '👁️' },
  { word: 'ear', gloss: 'tai', picture: '👂' },
  { word: 'face', gloss: 'khuôn mặt', picture: '🙂' },
  { word: 'fairy', gloss: 'cô tiên', picture: '🧚' },
  { word: 'father', gloss: 'bố', picture: '👨' },
  { word: 'fish', gloss: 'con cá', picture: '🐟' },
  { word: 'five', gloss: 'số năm', picture: '5️⃣' },
  { word: 'flower', gloss: 'bông hoa', picture: '🌸' },
  { word: 'foot', gloss: 'bàn chân', picture: '🦶' },
  { word: 'four', gloss: 'số bốn', picture: '4️⃣' },
  { word: 'fox', gloss: 'con cáo', picture: '🦊' },
  { word: 'frog', gloss: 'con ếch', picture: '🐸' },
  { word: 'girl', gloss: 'bé gái', picture: '🧒' },
  { word: 'go to school', gloss: 'đi học', picture: SVG_CHILD_BACKPACK },
  { word: 'goat', gloss: 'con dê', picture: '🐐' },
  { word: 'gorilla', gloss: 'con khỉ đột', picture: '🦍' },
  { word: 'grapes', gloss: 'chùm nho', picture: '🍇' },
  { word: 'green', gloss: 'màu xanh lá', picture: '🟢' },
  { word: 'guitar', gloss: 'đàn ghi-ta', picture: '🎸' },
  { word: 'grandma', gloss: 'bà', picture: '👵' },
  { word: 'grandpa', gloss: 'ông', picture: '👴' },
  { word: 'hair', gloss: 'tóc', picture: '💇' },
  { word: 'hand', gloss: 'bàn tay', picture: '✋' },
  { word: 'happy', gloss: 'vui', picture: '😊' },
  { word: 'hat', gloss: 'mũ', picture: '🎩' },
  // R273: 'hay' is the food for the H letter sentence ("The horse likes
  // hay") — horses eat hay, not hats. Picture 🌾 is unused by any other
  // bank word (R241 unique-picture rule); no clip yet, the speaker falls
  // back to Web Speech until Phase 4 audio regenerates the map.
  { word: 'hay', gloss: 'cỏ khô', picture: '🌾' },
  { word: 'heart', gloss: 'hình trái tim', picture: SVG_HEART },
  { word: 'hippo', gloss: 'con hà mã', picture: '🦛' },
  { word: 'horse', gloss: 'con ngựa', picture: '🐴' },
  { word: 'house', gloss: 'ngôi nhà', picture: '🏠' },
  { word: 'hungry', gloss: 'đói', picture: '🤤' },
  { word: 'envelope', gloss: 'phong bì', picture: '✉️' },
  { word: 'fix', gloss: 'sửa', picture: '🔧' },
];
