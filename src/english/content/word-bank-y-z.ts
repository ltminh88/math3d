// Word bank, block Y–Z (Phase 2A, self-written): simple Pre-A1 words with a
// short Vietnamese gloss and an emoji picture. Every word has a picture.
import type { EnglishWord } from '../english-types';
import { SVG_YOGURT, SVG_ZIGZAG, SVG_ZIP, SVG_ZOO } from './svg-pictures';
import { SVG_YOLK, SVG_ZUCCHINI } from './svg-pictures-more';

export const WORD_BANK_Y_Z: readonly EnglishWord[] = [
  { word: 'yellow', gloss: 'màu vàng', picture: '🟡' },
  { word: 'yeti', gloss: 'người tuyết', picture: '⛄' },
  { word: 'yo-yo', gloss: 'con yo-yo', picture: '🪀' },
  { word: 'yarn', gloss: 'cuộn len', picture: '🧶' },
  { word: 'yogurt', gloss: 'sữa chua', picture: SVG_YOGURT },
  { word: 'zebra', gloss: 'ngựa vằn', picture: '🦓' },
  { word: 'zero', gloss: 'số không', picture: '0️⃣' },
  { word: 'zigzag', gloss: 'đường zíc-zắc', picture: SVG_ZIGZAG },
  { word: 'zip', gloss: 'khóa kéo', picture: SVG_ZIP },
  { word: 'zombie', gloss: 'xác sống', picture: '🧟' },
  { word: 'zoo', gloss: 'sở thú', picture: SVG_ZOO },
  { word: 'yoga', gloss: 'tập yoga', picture: '🧘' },
  { word: 'yummy', gloss: 'ngon', picture: '😋' },
  { word: 'yolk', gloss: 'lòng đỏ trứng', picture: SVG_YOLK },
  { word: 'zoom', gloss: 'phóng to', picture: '🔍' },
  { word: 'zucchini', gloss: 'bí ngòi', picture: SVG_ZUCCHINI },
];
