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
  d('bé|trêu|bạn', '👶', 'svg:friend', false, 'trêu bạn'),
  d('bé|không|vẽ|lên bàn', '', '', true, 'vẽ lên bàn'),
  d('bé|vẽ|lên|bàn', '👶', 'svg:table', false, 'vẽ lên bàn'),
  d('bé|không|hái|hoa', '', '', true, 'hái hoa'),
  d('bé|hái|hoa', '👶', '🌸', false, 'hái hoa'),
  d('bé|không|vứt|rác bừa', '', '', true, 'vứt rác'),
  d('bé|vứt|rác|ra sân', '👶', '🏫', false, 'vứt rác'),
  d('bé|không|chạy|qua đường', '', '', true, 'qua đường'),
  d('bé|chạy|qua|đường', '👶', '🛣️', false, 'qua đường'),
  d('bé|không|xé|sách', '', '', true, 'xé sách'),
  d('bé|xé|sách', '👶', '📚', false, 'xé sách'),
  d('bé|không|đẩy|bạn', '', '', true, 'đẩy bạn'),
  d('bé|đẩy|bạn', '👶', 'svg:friend', false, 'đẩy bạn'),
  d('bé|không|nghịch|ổ điện', '', '', true, 'ổ điện'),
  d('bé|nghịch|ổ|điện', '👶', '💡', false, 'ổ điện'),
  d('bé|không|rửa|tay', '', '', false, 'rửa tay'),
  d('bé|rửa|tay|sạch', '👶', '🧼', true, 'rửa tay'),
  d('bé|không|đánh|răng', '', '', false, 'đánh răng'),
  d('bé|đánh|răng|sáng', '👶', '🦷', true, 'đánh răng'),
  d('bé|không|chào|cô', '', '', false, 'chào cô'),
  d('bé|chào|cô', '👶', '👩‍🏫', true, 'chào cô'),
  d('bé|không|cảm ơn|bạn', '', '', false, 'cảm ơn'),
  d('bé|cảm ơn|bạn', '👶', 'svg:friend', true, 'cảm ơn'),
  d('bé|không|xin lỗi|bạn', '', '', false, 'xin lỗi'),
  d('bé|xin lỗi|bạn', '👶', 'svg:friend', true, 'xin lỗi'),
  d('bé|không|xếp|hàng', '', '', false, 'xếp hàng'),
  d('bé|xếp|hàng|ngay ngắn', '👶', 'svg:friend', true, 'xếp hàng'),
  d('bé|không|tưới|cây', '', '', false, 'tưới cây'),
  d('bé|tưới|cây', '👶', '🌳', true, 'tưới cây'),
  d('bé|không|giúp|bạn', '', '', false, 'giúp bạn'),
  d('bé|giúp|bạn|học bài', '👶', 'svg:friend', true, 'giúp bạn'),
  d('bé|nhặt|rác|bỏ thùng', '👶', '🏫', true, 'nhặt rác'),
  d('bé|để|vòi nước|chảy', '👶', '🚰', false, 'vòi nước'),
  d('bé|tắt|đèn|khi ra', '👶', '💡', true, 'tắt đèn'),
  d('bé|lấy|đồ|của bạn', '👶', 'svg:friend', false, 'đồ của bạn'),
  d('bé|giữ|đồ chơi|chung', '👶', '🧸', true, 'đồ chơi chung'),
  d('bé|giành|đồ chơi', '👶', '🧸', false, 'giành đồ chơi'),
  d('bé|nghe|cô|giảng', '👶', '👩‍🏫', true, 'nghe giảng'),
  d('bé|nói|chuyện|trong lớp', '👶', '🏫', false, 'nói chuyện lớp'),
  d('bé|không|ăn|kẹo|tối', '', '', true, 'kẹo tối'),
  d('bé|không|uống|nước|lạnh', '', '', false, 'nước lạnh'),
  d('bé|không|đội|mũ|nắng', '', '', false, 'đội mũ'),
  d('bé|không|chơi|ngoài|nắng', '', '', true, 'chơi nắng'),
  d('bé|không|gấp|chăn', '', '', false, 'gấp chăn'),
  d('bé|không|quét|lớp', '', '', false, 'quét lớp'),
  d('bé|không|lau|bảng', '', '', false, 'lau bảng'),
  d('bé|không|trèo|cây', '', '', true, 'trèo cây'),
];
