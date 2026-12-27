// Word bank, block I–L (Phase 2A, self-written): simple Pre-A1 words with a
// short Vietnamese gloss and an emoji picture. Every word has a picture.
import type { EnglishWord } from '../english-types';
import { SVG_IGLOO, SVG_JAM } from './svg-pictures';
import { SVG_IRON, SVG_JUG, SVG_KETTLE } from './svg-pictures-more';

export const WORD_BANK_I_L: readonly EnglishWord[] = [
  { word: 'ice', gloss: 'nước đá', picture: '🧊' },
  { word: 'igloo', gloss: 'lều tuyết', picture: SVG_IGLOO },
  { word: 'iguana', gloss: 'con cự đà', picture: '🦎' },
  { word: 'insect', gloss: 'con côn trùng', picture: '🐛' },
  { word: 'island', gloss: 'hòn đảo', picture: '🏝️' },
  { word: 'ink', gloss: 'mực', picture: '🖋️' },
  { word: 'jacket', gloss: 'áo khoác', picture: '🧥' },
  { word: 'jam', gloss: 'mứt', picture: SVG_JAM },
  { word: 'jelly', gloss: 'thạch', picture: '🍮' },
  { word: 'jellyfish', gloss: 'con sứa', picture: '🪼' },
  { word: 'juice', gloss: 'nước ép', picture: '🧃' },
  { word: 'jump', gloss: 'nhảy', picture: '🤸' },
  { word: 'kangaroo', gloss: 'con chuột túi', picture: '🦘' },
  { word: 'key', gloss: 'chìa khóa', picture: '🔑' },
  { word: 'king', gloss: 'vua', picture: '👑' },
  { word: 'kite', gloss: 'con diều', picture: '🪁' },
  { word: 'koala', gloss: 'gấu koala', picture: '🐨' },
  { word: 'lamp', gloss: 'đèn', picture: '💡' },
  // R278: a lamb is the animal for the 'l' letter sentence ("The lamb likes
  // leaves" — lambs eat leaves; "The lion likes lemons" was a false food
  // claim). 🐑 is unused by any other bank word.
  { word: 'lamb', gloss: 'cừu non', picture: '🐑' },
  { word: 'leaf', gloss: 'lá cây', picture: '🍂' },
  { word: 'leaves', gloss: 'những chiếc lá', picture: '🍃' },
  { word: 'leg', gloss: 'chân', picture: '🦵' },
  { word: 'lemon', gloss: 'quả chanh', picture: '🍋' },
  { word: 'lion', gloss: 'sư tử', picture: '🦁' },
  { word: 'lollipop', gloss: 'kẹo mút', picture: '🍭' },
  { word: 'look', gloss: 'nhìn', picture: '👀' },
  { word: 'ill', gloss: 'bị ốm', picture: '🤒' },
  { word: 'iron', gloss: 'bàn là', picture: SVG_IRON },
  { word: 'jug', gloss: 'bình nước', picture: SVG_JUG },
  { word: 'jewel', gloss: 'viên ngọc', picture: '💎' },
  { word: 'kiwi', gloss: 'quả kiwi', picture: '🥝' },
  { word: 'karate', gloss: 'võ karate', picture: '🥋' },
  { word: 'kettle', gloss: 'ấm đun nước', picture: SVG_KETTLE },
];
