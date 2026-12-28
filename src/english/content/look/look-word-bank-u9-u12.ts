// Look word banks, units 9–12 (two-modes Phase 4, self-written): core words +
// reading-extra words per unit, with Vietnamese glosses and pictures.
// American spelling (pants, candy, soccer). Unit 12 vocab is verb phrases.
import type { EnglishWord } from '../../english-types';
import {
  SVG_APPLE,
  SVG_BEACH_BALL,
  SVG_FLIPPERS,
  SVG_JEANS,
  SVG_OCEAN,
  SVG_SCARECROW,
  SVG_SKIRT,
  SVG_SNORKEL,
  SVG_TRAY,
} from './look-svg-pictures';

/** Unit 9 — clothes (8 core + 4 reading, + 3 in 2B). */
export const LOOK_U9_WORDS: readonly EnglishWord[] = [
  { word: 'shirt', gloss: 'áo sơ mi', picture: '👕' },
  { word: 'dress', gloss: 'váy', picture: '👗' },
  { word: 'pants', gloss: 'quần', picture: '👖' },
  { word: 'shoes', gloss: 'giày', picture: '👟' },
  { word: 'hat', gloss: 'mũ', picture: '🎩' },
  { word: 'coat', gloss: 'áo khoác', picture: '🧥' },
  { word: 'socks', gloss: 'tất', picture: '🧦' },
  { word: 'cap', gloss: 'mũ lưỡi trai', picture: '🧢' },
  { word: 'scarf', gloss: 'khăn quàng', picture: '🧣' },
  { word: 'gloves', gloss: 'găng tay', picture: '🧤' },
  { word: 'boots', gloss: 'ủng', picture: '👢' },
  { word: 'sunglasses', gloss: 'kính râm', picture: '😎' },
  // 2B: more clothes (t-shirt stays lowercase — the schema test bans caps).
  { word: 't-shirt', gloss: 'áo phông', picture: '👚' },
  { word: 'watch', gloss: 'đồng hồ đeo tay', picture: '⌚' },
  { word: 'umbrella', gloss: 'cái ô', picture: '☂️' },
  // R226: jeans and skirt are syllabus U9 key words (reviewer's name
  // check) — both self-drawn SVGs, since 👖 is the pants picture and 👗
  // is the dress picture in this same pool. Scarecrow is a reading-extra
  // word (self-drawn).
  { word: 'jeans', gloss: 'quần bò', picture: SVG_JEANS },
  { word: 'skirt', gloss: 'váy', picture: SVG_SKIRT },
  { word: 'scarecrow', gloss: 'bù nhìn', picture: SVG_SCARECROW },
];

/** Unit 10 — food and drink (9 core + 4 reading, + 4 in 2B). */
export const LOOK_U10_WORDS: readonly EnglishWord[] = [
  { word: 'apple', gloss: 'quả táo', picture: SVG_APPLE },
  { word: 'banana', gloss: 'quả chuối', picture: '🍌' },
  { word: 'bread', gloss: 'bánh mì', picture: '🍞' },
  { word: 'milk', gloss: 'sữa', picture: '🥛' },
  { word: 'juice', gloss: 'nước trái cây', picture: '🧃' },
  { word: 'egg', gloss: 'trứng', picture: '🍳' },
  { word: 'fish', gloss: 'cá', picture: '🐟' },
  { word: 'rice', gloss: 'cơm', picture: '🍚' },
  { word: 'candy', gloss: 'kẹo', picture: '🍬' },
  { word: 'cake', gloss: 'bánh ngọt', picture: '🍰' },
  { word: 'cheese', gloss: 'phô mai', picture: '🧀' },
  { word: 'pizza', gloss: 'bánh pizza', picture: '🍕' },
  { word: 'water', gloss: 'nước', picture: '💧' },
  // 2B: more food and drink. The fruit `orange` is already the Starter
  // colour word, so the bank does not add it twice — U10 adds lemon instead.
  { word: 'lemon', gloss: 'quả chanh', picture: '🍋' },
  { word: 'grapes', gloss: 'quả nho', picture: '🍇' },
  { word: 'salad', gloss: 'sa lát', picture: '🥗' },
  { word: 'soup', gloss: 'súp', picture: '🍲' },
  // R226: potato and tomato are syllabus U10 key words (reviewer's name
  // check). Lunch and tray are reading-extra words (tray is self-drawn).
  { word: 'potato', gloss: 'khoai tây', picture: '🥔' },
  { word: 'tomato', gloss: 'cà chua', picture: '🍅' },
  { word: 'lunch', gloss: 'bữa trưa', picture: '🍱' },
  { word: 'tray', gloss: 'khay', picture: SVG_TRAY },
];

/** Unit 11 — beach (9 core + 4 reading, + 6 in 2B). */
export const LOOK_U11_WORDS: readonly EnglishWord[] = [
  { word: 'beach', gloss: 'bãi biển', picture: '🏖️' },
  { word: 'sea', gloss: 'biển', picture: '🌊' },
  { word: 'sun', gloss: 'mặt trời', picture: '☀️' },
  { word: 'crab', gloss: 'con cua', picture: '🦀' },
  { word: 'shell', gloss: 'vỏ sò', picture: '🐚' },
  { word: 'boat', gloss: 'thuyền', picture: '⛵' },
  { word: 'starfish', gloss: 'sao biển', picture: '⭐' },
  { word: 'shark', gloss: 'cá mập', picture: '🦈' },
  { word: 'sand', gloss: 'cát', picture: '⏳' },
  { word: 'whale', gloss: 'cá voi', picture: '🐳' },
  { word: 'turtle', gloss: 'rùa biển', picture: '🐢' },
  { word: 'octopus', gloss: 'bạch tuộc', picture: '🐙' },
  { word: 'ice cream', gloss: 'kem', picture: '🍦' },
  // 2B: more of the beach.
  { word: 'sun hat', gloss: 'mũ nắng', picture: '👒' },
  { word: 'swimsuit', gloss: 'đồ bơi', picture: '🩱' },
  { word: 'bucket', gloss: 'cái xô', picture: '🪣' },
  { word: 'sandcastle', gloss: 'lâu đài cát', picture: '🏰' },
  { word: 'island', gloss: 'hòn đảo', picture: '🏝️' },
  { word: 'coconut', gloss: 'quả dừa', picture: '🥥' },
  // R226: beach ball and ocean are syllabus U11 key words (reviewer's
  // name check) — both self-drawn SVGs; 🌊 is the sea picture in this
  // same pool. Mask, snorkel and flippers are reading-extra words
  // (snorkel and flippers are self-drawn).
  { word: 'beach ball', gloss: 'bóng bãi biển', picture: SVG_BEACH_BALL },
  { word: 'ocean', gloss: 'đại dương', picture: SVG_OCEAN },
  { word: 'mask', gloss: 'mặt nạ', picture: '🎭' },
  { word: 'snorkel', gloss: 'ống thở lặn', picture: SVG_SNORKEL },
  { word: 'flippers', gloss: 'chân vịt lặn', picture: SVG_FLIPPERS },
];

/** Unit 12 — free-time verb phrases (8 core + 3 reading). */
export const LOOK_U12_WORDS: readonly EnglishWord[] = [
  { word: 'play soccer', gloss: 'chơi bóng đá', picture: '⚽' },
  { word: 'ride a bike', gloss: 'đạp xe', picture: '🚲' },
  { word: 'fly a kite', gloss: 'thả diều', picture: '🪁' },
  { word: 'read a book', gloss: 'đọc sách', picture: '📖' },
  { word: 'go fishing', gloss: 'câu cá', picture: '🎣' },
  { word: 'play basketball', gloss: 'chơi bóng rổ', picture: '🏀' },
  { word: 'sing a song', gloss: 'hát', picture: '🎤' },
  { word: 'watch TV', gloss: 'xem ti-vi', picture: '📺' },
  { word: 'dance', gloss: 'nhảy múa', picture: '💃' },
  { word: 'draw a picture', gloss: 'vẽ tranh', picture: '🎨' },
  { word: 'play games', gloss: 'chơi trò chơi', picture: '🎮' },
  // R226: make a cake, paint a picture and write a story are syllabus
  // U12 key words (reviewer's name check).
  { word: 'make a cake', gloss: 'làm bánh', picture: '🎂' },
  { word: 'paint a picture', gloss: 'vẽ tranh', picture: '🖌️' },
  { word: 'write a story', gloss: 'viết truyện', picture: '✍️' },
];
