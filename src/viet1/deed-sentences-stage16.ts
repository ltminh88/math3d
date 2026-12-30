// The deed sentences of stage 16, "Việc nên làm", written for this game:
// three to five syllables, one word a card, whether doing what it says is
// right, and what it is about. A scene stands only on a sentence without
// "không", so the words alone must decide the rest.

export interface DeedSentence {
  readonly cards: readonly string[];
  readonly pictures?: readonly [string, string];
  /** Whether doing what it says is right. */
  readonly good: boolean;
  /** What it is about; two sentences about the same thing make the closest pair. */
  readonly about: string;
}

const d = (
  cards: string,
  first: string,
  second: string,
  good: boolean,
  about: string,
): DeedSentence => ({
  cards: cards.split('|'),
  ...(first ? { pictures: [first, second] as const } : {}),
  good,
  about,
});

export const STAGE16_DEED_SENTENCES: readonly DeedSentence[] = [
  d('bé|không|trêu|bạn', '', '', true, 'trêu bạn'),
  d('bé|trêu|bạn', '', '', false, 'trêu bạn'),
  d('bé|không|vẽ|lên bàn', '', '', true, 'vẽ lên bàn'),
  d('bé|vẽ|lên bàn', '👶', 'svg:table', false, 'vẽ lên bàn'),
  d('bé|không|vứt|rác bừa', '', '', true, 'vứt rác'),
  d('bé|vứt|rác bừa', '', '', false, 'vứt rác'),
  d('bé|không|chạy|qua đường', '', '', true, 'chạy qua đường'),
  d('bé|chạy|qua đường', '👶', '🛣️', false, 'chạy qua đường'),
  d('bé|không|xé|sách', '', '', true, 'xé sách'),
  d('bé|xé|sách', '👶', '📚', false, 'xé sách'),
  d('bé|không|đẩy|bạn', '', '', true, 'đẩy bạn'),
  d('bé|đẩy|bạn', '', '', false, 'đẩy bạn'),
  d('bé|không|nghịch|ổ điện', '', '', true, 'ổ điện'),
  d('bé|nghịch|ổ điện', '', '', false, 'ổ điện'),
  d('bé|không|trèo|cây', '', '', true, 'trèo cây'),
  d('bé|trèo|cây', '👶', '🌳', false, 'trèo cây'),
  d('bé|không|rửa|tay', '', '', false, 'rửa tay'),
  d('bé|rửa|tay', '👶', '✋', true, 'rửa tay'),
  d('bé|không|đánh|răng', '', '', false, 'đánh răng'),
  d('bé|đánh|răng', '👶', '🦷', true, 'đánh răng'),
  d('bé|không|cảm ơn|bà', '', '', false, 'cảm ơn'),
  d('bé|cảm ơn|bà', '', '', true, 'cảm ơn'),
  d('bé|không|cất|đồ chơi', '', '', false, 'cất đồ chơi'),
  d('bé|cất|đồ chơi', '👶', '🧸', true, 'cất đồ chơi'),
  d('bé|không|ăn|rau', '', '', false, 'ăn rau'),
  d('bé|ăn|rau', '👶', '🥬', true, 'ăn rau'),
  d('bé|không|làm|bài', '', '', false, 'làm bài'),
  d('bé|làm|bài', '', '', true, 'làm bài'),
  d('bạn|giữ|sách|cẩn thận', 'svg:friend', '📚', true, 'giữ sách'),
  d('bạn|tưới|hoa', 'svg:friend', '🌸', true, 'tưới hoa'),
  d('bạn|lau|bàn|sạch', 'svg:friend', 'svg:table', true, 'lau bàn'),
  d('bé|nhặt|rác|bỏ thùng', '👶', '🗑️', true, 'nhặt rác'),
  d('bé|nhớ|tắt đèn', '👶', '💡', true, 'tắt đèn'),
  d('bạn|quên|tắt đèn', 'svg:friend', '💡', false, 'tắt đèn'),
  d('bạn|giành|đồ chơi', 'svg:friend', '🧸', false, 'giành đồ chơi'),
  d('bé|chia|kẹo|cho bạn', '👶', '🍬', true, 'chia kẹo'),
  d('bạn|ăn|nhiều|kẹo', 'svg:friend', '🍬', false, 'ăn kẹo'),
  d('bé|đội|mũ|đi nắng', '👶', '🧢', true, 'đội mũ'),
  d('bạn|quên|đánh răng', 'svg:friend', '🦷', false, 'quên đánh răng'),
  d('bé|để|vòi nước|chảy', '👶', '🚰', false, 'vòi nước'),
  d('bạn|khoá|vòi nước', 'svg:friend', '🚰', true, 'vòi nước'),
  d('bé|nhường|chỗ|cho bà', '👶', '👵', true, 'nhường chỗ'),
  d('bạn|dắt|bà|qua đường', 'svg:friend', '👵', true, 'dắt bà'),
  d('bạn|nghe|lời|cô', 'svg:friend', '👩‍🏫', true, 'nghe lời'),
  d('bé|đi học|đúng giờ', '👶', '🏫', true, 'đi học'),
  d('bạn|đi học|muộn', 'svg:friend', '🏫', false, 'đi học'),
  d('bé|chạy|trong lớp', '', '', false, 'chạy trong lớp'),
  d('bé|lấy|đồ|của bạn', '', '', false, 'đồ của bạn'),
];
