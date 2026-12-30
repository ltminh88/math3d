// The short ordering-card sentences of stage 9 (iê and yê), written for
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

export const STAGE9_SENTENCES: readonly ShortSentence[] = [
  s('bé|thả|diều', '👶', '🪁', 'diều', 'điều,chiều'),
  s('bé|viết|chữ', '👶', '🔤', 'viết', 'miết,siết'),
  s('mẹ|kiểm tra|vở', '👩', '📓', 'kiểm tra', 'điểm danh,diễn viên'),
  s('bé|ngắm|biển', '👶', '🌊', 'biển', 'tiền,kiến'),
  s('mẹ|đếm|tiền', '👩', '💵', 'tiền', 'biển,kiến'),
  s('kiến|tha|lá', '🐜', '🍃', 'kiến', 'biển,tiền'),
  s('thiên nga|ra|hồ', '🦢', '🏞️', 'thiên nga', 'thiên thần,cô tiên'),
  s('siêu nhân|cứu|bé', '🦸', '👶', 'siêu nhân', 'thiên thần,cô tiên'),
  s('bé|sợ|kim tiêm', '👶', '💉', 'kim tiêm', 'phi tiêu,cô tiên'),
  s('bé|đi|siêu thị', '👶', '🏪', 'siêu thị', 'siêu nhân,biển báo'),
  s('bố|mua|máy chiếu', '👨', '📽️', 'máy chiếu', 'máy bay,máy tính'),
  s('bố|cắm|dây điện', '👨', '🔌', 'dây điện', 'tàu điện,cô tiên'),
  s('bé|yêu|mẹ', '👶', '👩', 'yêu', 'yếu,tiêu'),
  s('chú hề|diễn|xiếc', '🤡', '🎪', 'diễn', 'hiền,tiền'),
  s('bé|tiếp|bóng', '👶', '⚽', 'tiếp', 'thiệp,hiệp sĩ'),
  s('cô|chỉ|biển báo', '👩‍🏫', '🚸', 'biển báo', 'siêu thị,kim tiêm'),
  s('bé|ra|bãi biển', '👶', '🏖️', 'bãi biển', 'biển báo,siêu thị'),
  s('tiên cá|ở|biển', '🧜‍♀️', '🌊', 'tiên cá', 'thiên nga,siêu nhân'),
  s('bé|ném|phi tiêu', '👶', '🎯', 'phi tiêu', 'kim tiêm,dây điện'),
  s('mẹ|xem|nhiệt kế', '👩', '🌡️', 'nhiệt kế', 'phi tiêu,biển báo'),
  s('bé|há|miệng', '👶', '👄', 'miệng', 'miếng,tiếng'),
  s('bà|ngắm|thiên nga', '👵', '🦢', 'thiên nga', 'thiên thần,cô tiên'),
  s('mẹ|yêu|bé', '👩', '👶', 'yêu', 'yếu,tiêu'),
  s('bố|mua|diều', '👨', '🪁', 'diều', 'điều,chiều'),
];
