// Word bank, block U–X (Phase 2A, self-written): simple Pre-A1 words with a
// short Vietnamese gloss and an emoji picture. Every word has a picture.
import type { EnglishWord } from '../english-types';
import { SVG_XYLOPHONE } from './svg-pictures';
import { SVG_UNICYCLE, SVG_UNIFORM, SVG_UPSTAIRS } from './svg-pictures-more';

export const WORD_BANK_U_X: readonly EnglishWord[] = [
  { word: 'umbrella', gloss: 'ô dù', picture: '☂️' },
  { word: 'uncle', gloss: 'chú', picture: '🧔' },
  { word: 'unicorn', gloss: 'kỳ lân', picture: '🦄' },
  { word: 'up', gloss: 'lên', picture: '⬆️' },
  { word: 'vampire', gloss: 'ma cà rồng', picture: '🧛' },
  { word: 'van', gloss: 'xe tải nhỏ', picture: '🚐' },
  { word: 'vase', gloss: 'lọ hoa', picture: '🏺' },
  { word: 'vet', gloss: 'bác sĩ thú y', picture: '🩺' },
  { word: 'violin', gloss: 'đàn vi-ô-lông', picture: '🎻' },
  { word: 'volcano', gloss: 'núi lửa', picture: '🌋' },
  { word: 'wake up', gloss: 'thức dậy', picture: '🌅' },
  { word: 'wash', gloss: 'rửa (tay, mặt)', picture: '🧼' },
  { word: 'watch', gloss: 'đồng hồ đeo tay', picture: '⌚' },
  { word: 'water', gloss: 'nước', picture: '💧' },
  { word: 'whale', gloss: 'cá voi', picture: '🐋' },
  { word: 'white', gloss: 'màu trắng', picture: '⚪' },
  { word: 'wind', gloss: 'gió', picture: '🌬️' },
  { word: 'window', gloss: 'cửa sổ', picture: '🪟' },
  { word: 'witch', gloss: 'phù thủy', picture: '🧙‍♀️' },
  { word: 'wolf', gloss: 'chó sói', picture: '🐺' },
  { word: 'write', gloss: 'viết', picture: '✍️' },
  { word: 'six', gloss: 'số sáu', picture: '6️⃣' },
  { word: 'x-ray', gloss: 'phim X-quang', picture: '🩻' },
  { word: 'xylophone', gloss: 'đàn mộc cầm', picture: SVG_XYLOPHONE },
  { word: 'unlock', gloss: 'mở khoá', picture: '🔓' },
  { word: 'uniform', gloss: 'đồng phục', picture: SVG_UNIFORM },
  { word: 'unicycle', gloss: 'xe đạp một bánh', picture: SVG_UNICYCLE },
  { word: 'upstairs', gloss: 'trên lầu', picture: SVG_UPSTAIRS },
  { word: 'volleyball', gloss: 'bóng chuyền', picture: '🏐' },
  { word: 'vest', gloss: 'áo gi-lê', picture: '🦺' },
];
