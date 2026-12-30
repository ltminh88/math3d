// The ordering-card sentences of stage 4, written for this game: three or four cards, one
// word a card (a two-syllable word stands on one card), every syllable learned by stage 4,
// and the two settled pictures beside them — who, and what. Only one order makes sense:
// swapping any two cards makes nonsense, so there is no "A and B" and no two people or
// animals around "có" or "chờ". For later stages too: no adjective standing last (it can
// move before the verb and still make a sentence), and no "chỉ" with an animal (the two
// ends swap into a sentence too). Lower case, no full stop.

export interface OrderSentence {
  /** The cards in their right order. */
  readonly cards: readonly string[];
  /** Who, and what: two settled pictures from the word table. */
  readonly pictures: readonly [string, string];
}

const s = (cards: string, who: string, what: string): OrderSentence => ({
  cards: cards.split('|'),
  pictures: [who, what],
});

export const ORDER_SENTENCES: readonly OrderSentence[] = [
  s('mẹ|mua|cá', '👩', '🐟'),
  s('bố|sửa|xe', '👨', '🚗'),
  s('bé|vẽ|nhà', '👶', '🏠'),
  s('bà|mua|cà chua', '👵', '🍅'),
  s('cô|chỉ|chữ', '👩‍🏫', '🔤'),
  s('chú hề|giữ|mũ', '🤡', '🧢'),
  s('y tá|đưa|sữa', '👩‍⚕️', '🥛'),
  s('thợ|cưa|gỗ', '👷', '🪵'),
  s('mẹ|pha|trà', '👩', '🍵'),
  s('bà|mở|thư', '👵', '✉️'),
  s('bé|giữ|ba lô', '👶', '🎒'),
  s('bố|mua|ô tô', '👨', '🚙'),
  s('mẹ|rửa|đĩa', '👩', '🍽️'),
  s('bé|mở|vở', '👶', '📓'),
  s('cô|đưa|vé', '👩‍🏫', '🎫'),
  s('bà|giữ|giỏ nho', '👵', '🧺🍇'),
  s('mẹ|mua|sữa bò', '👩', '🥛🐄'),
  s('bố|giữ|búa', '👨', '🔨'),
  s('bé|chỉ|cờ', '👶', '🚩'),
  s('chị bé|vẽ|nhà', '👧👶', '🏠'),
  s('mẹ|mua|quả|lê', '👩', '🍐'),
  s('bố|mua|quả|dừa', '👨', '🥥'),
  s('bà|mua|quả|bơ', '👵', '🥑'),
  s('mẹ|mua|quả|bí', '👩', '🎃'),
  s('cô|mở|cửa sổ', '👩‍🏫', '🪟'),
  s('bé|mở|cửa', '👶', '🚪'),
  s('bố|sửa|ghế gỗ', '👨', '🪑🪵'),
  s('bà|pha|cà phê', '👵', '☕'),
  s('cô|giữ|chìa', '👩‍🏫', '🔑'),
  s('mẹ|đưa|quà', '👩', '🎁'),
  s('thợ|sửa|cửa nhà', '👷', '🚪🏠'),
  s('y tá|chỉ|ghế', '👩‍⚕️', '🪑'),
  s('mẹ|vá|mũ', '👩', '🧢'),
  s('bố|gõ|cửa', '👨', '🚪'),
  s('mẹ|mở|tủ', '👩', '🗄️'),
  s('bà|giữ|ví', '👵', '👛'),
  s('cô|vẽ|cờ', '👩‍🏫', '🚩'),
  s('bố|mua|trà đá', '👨', '🍵🧊'),
  s('mẹ|mua|phở bò', '👩', '🍲🐄'),
  s('bé|giữ|thìa', '👶', '🥄'),
  s('bà|mua|ngô', '👵', '🌽'),
  s('bố|mua|gà', '👨', '🐔'),
  s('mẹ|mua|nho', '👩', '🍇'),
  s('bé|vẽ|khỉ', '👶', '🐵'),
  s('cô|vẽ|hổ', '👩‍🏫', '🐯'),
  s('bà|giữ|ô', '👵', '☂️'),
  s('bố|rửa|xe', '👨', '🚗'),
];
