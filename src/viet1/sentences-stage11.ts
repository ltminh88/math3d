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
  s('mẹ|mua|hoa hồng', '👩', '🌹', 'hoa hồng', 'hoa cúc,hoa sen'),
  s('bố|tặng|bó hoa', '👨', '💐', 'bó hoa', 'bó rau,bó đũa'),
  s('bà|trồng|hoa cúc', '👵', '🌼', 'hoa cúc', 'hoa hồng,hoa sen'),
  s('bé|xem|pháo hoa', '👶', '🎆', 'pháo hoa', 'hoa hồng,hoạ sĩ'),
  s('bố|khoá|cửa', '👨', '🔒', 'khoá', 'khoai,khoẻ'),
  s('bé|bật|loa', '👶', '🔊', 'loa', 'hoa,khoá'),
  s('hoạ sĩ|vẽ|tranh', '👨‍🎨', '🖼️', 'hoạ sĩ', 'thuỷ thủ,phù thuỷ'),
  s('bố|đi|tàu hoả', '👨', '🚂', 'tàu hoả', 'tàu thuỷ,hoạ sĩ'),
  s('bố|rất|khoẻ', '👨', '💪', 'khoẻ', 'khoe,khoá'),
  s('bé|vẽ|đoàn tàu', '👶', '🚂🚃🚃', 'đoàn tàu', 'tàu thuỷ,bó hoa'),
  s('mẹ|chải|tóc xoăn', '👩', '👩‍🦱', 'tóc xoăn', 'tóc thẳng,khoai lang'),
  s('bé|gọi|điện thoại', '👶', '📱', 'điện thoại', 'đồ uống,khoai tây'),
  s('mẹ|chiên|khoai tây', '👩', '🥔', 'khoai tây', 'khoai lang,quả xoài'),
  s('bà|nướng|khoai lang', '👵', '🍠', 'khoai lang', 'khoai tây,quả xoài'),
  s('bé|ăn|xoài', '👶', '🥭', 'xoài', 'khoai,loài'),
  s('cô|trao|huy chương', '👩‍🏫', '🏅', 'huy chương', 'giấy khen,bó hoa'),
  s('phù thuỷ|cưỡi|chổi', '🧙‍♀️', '🧹', 'phù thuỷ', 'thuỷ thủ,hoạ sĩ'),
  s('bé|xem|ảo thuật', '👶', '🎩🐇', 'ảo thuật', 'mĩ thuật,pháo hoa'),
  s('bé|học|mĩ thuật', '👶', '🎨', 'mĩ thuật', 'ảo thuật,điện thoại'),
  s('thuyền buồm|ra|biển', '⛵', '🌊', 'thuyền buồm', 'tàu hoả,hoạ sĩ'),
  s('bé|chơi|bóng chuyền', '👶', '🏐', 'bóng chuyền', 'dây chuyền,con thuyền'),
  s('bé|nặn|người tuyết', '👶', '⛄', 'người tuyết', 'bông tuyết,người máy'),
  s('bé|thích|trượt tuyết', '👶', '⛷️', 'trượt tuyết', 'ảo thuật,kể chuyện'),
  s('bé|ngắm|hoa', '👶', '🌸', 'hoa', 'loa,khoá'),
];
