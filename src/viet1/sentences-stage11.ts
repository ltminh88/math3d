// The short ordering-card sentences of stage 11 (the glide sounds), written for
// this game: three or four syllables, one word a card, two table pictures that fit
// this sentence and no other, the asked card carrying a rhyme new to the stage, and
// two wrong words close in sound with which the sentence no longer fits the pictures.
// Only one order makes sense; lower case, no full stop.
import type { ShortSentence } from './short-sentence';

const s = (
  cards: string,
  first: string,
  second: string,
  asked: string,
  wrong: string,
): ShortSentence => ({
  cards: cards.split('|'),
  pictures: [first, second],
  asked,
  wrong: wrong.split(',') as [string, string],
});

export const STAGE11_SENTENCES: readonly ShortSentence[] = [
  s('mẹ|mua|hoa hồng', '👩', '🌹', 'hoa hồng', 'hoa,hoa cúc'),
  s('bố|tặng|bó hoa', '👨', '💐', 'bó hoa', 'hoa,hoa hồng'),
  s('bà|trồng|hoa cúc', '👵', '🌼', 'hoa cúc', 'hoa,hướng dương'),
  s('bé|xem|pháo hoa', '👶', '🎆', 'pháo hoa', 'hoa,pháo'),
  s('bố|giữ|khoá', '👨', '🔒', 'khoá', 'khoai,khoẻ'),
  s('bé|bật|loa', '👶', '🔊', 'loa', 'hoa,loa đài'),
  s('hoạ sĩ|vẽ|tranh', '👨‍🎨', '🖼️', 'hoạ sĩ', 'mĩ thuật,hoạ'),
  s('bố|đi|tàu hoả', '👨', '🚂', 'tàu hoả', 'đoàn tàu,tàu điện'),
  s('mẹ|chăm|bé|khoẻ', '👩', '💪', 'khoẻ', 'khoe,khoá'),
  s('bé|đi|đoàn tàu', '👶', '🚂🚃🚃', 'đoàn tàu', 'tàu hoả,tàu điện'),
  s('mẹ|chải|tóc xoăn', '👩', '👩‍🦱', 'tóc xoăn', 'tóc,xoăn'),
  s('bé|gọi|điện thoại', '👶', '📱', 'điện thoại', 'điện,thoại'),
  s('mẹ|chiên|khoai tây', '👩', '🥔', 'khoai tây', 'khoai lang,khoai'),
  s('bà|nướng|khoai lang', '👵', '🍠', 'khoai lang', 'khoai tây,khoai'),
  s('bé|ăn|xoài', '👶', '🥭', 'xoài', 'khoai,loài'),
  s('cô|trao|huy chương', '👩‍🏫', '🏅', 'huy chương', 'huân chương,chương'),
  s('phù thuỷ|giữ|chổi', '🧙‍♀️', '🧹', 'phù thuỷ', 'cô,thuỷ'),
  s('bé|xem|ảo thuật', '👶', '🎩🐇', 'ảo thuật', 'thuật,mĩ thuật'),
  s('bé|học|mĩ thuật', '👶', '🎨', 'mĩ thuật', 'hoạ sĩ,thuật'),
  s('thuyền buồm|ra|biển', '⛵', '🌊', 'thuyền buồm', 'buồm,thuyền'),
  s('bé|chơi|bóng chuyền', '👶', '🏐', 'bóng chuyền', 'bóng,chuyền'),
  s('bé|nặn|người tuyết', '👶', '⛄', 'người tuyết', 'bông tuyết,tuyết'),
  s('bé|thích|trượt tuyết', '👶', '⛷️', 'trượt tuyết', 'người tuyết,tuyết'),
  s('bé|ngắm|hoa', '👶', '🌸', 'hoa', 'hoa hồng,hoa cúc'),
];
