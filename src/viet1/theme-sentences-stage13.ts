// The theme sentences of stage 13, "Bạn bè của em", written for this game:
// three to five syllables, one word a card, a scene of who and what where one
// fits, and two wrong words that fit neither the scene nor, for the sentences
// without a scene, the words alone. Lower case, no full stop, no names.
// Two pictures proposed for this stage, not drawn yet: "chia đồ chơi" (two
// children, one handing a toy car to the other) and "bạn ốm" (a child in bed
// with a thermometer, a friend beside the bed).
import type { ThemeSentence } from './theme-sentence';

const t = (
  cards: string,
  first: string,
  second: string,
  asked: string,
  wrong: string,
  manyOrders?: true,
): ThemeSentence => ({
  cards: cards.split('|'),
  ...(first ? { pictures: [first, second] as const } : {}),
  asked,
  wrong: wrong.split(',') as [string, string],
  ...(manyOrders ? { manyOrders } : {}),
});

export const STAGE13_THEME_SENTENCES: readonly ThemeSentence[] = [
  t('bé|đá|bóng', '👶', '⚽', 'bóng', 'diều,búp bê'),
  t('bạn|ném|bóng', 'svg:friend', '⚽', 'ném', 'ăn,ngủ'),
  t('hai bạn|ngắm|diều', 'svg:friend', '🪁', 'diều', 'bóng,tranh'),
  t('bé|cầm|diều', '👶', '🪁', 'cầm', 'ăn,uống'),
  t('bé|ôm|búp bê', '👶', '🪆', 'búp bê', 'gấu bông,bóng'),
  t('bạn|chơi|búp bê', 'svg:friend', '🪆', 'chơi', 'ăn,ngủ'),
  t('hai bạn|đi|xe đạp', 'svg:friend', '🚲', 'xe đạp', 'xe máy,ô tô'),
  t('bé|dắt|xe đạp', '👶', '🚲', 'dắt', 'ăn,uống'),
  t('bé|chia|kẹo', '👶', '🍬', 'kẹo', 'táo,bánh quy'),
  t('bạn|ăn|kẹo', 'svg:friend', '🍬', 'kẹo', 'táo,bánh quy'),
  t('hai bạn|ăn|táo', 'svg:friend', '🍎', 'táo', 'cam,chuối'),
  t('bé|rửa|táo', '👶', '🍎', 'rửa', 'đá,ngủ'),
  t('bé|đọc|sách', '👶', '📚', 'sách', 'tranh,thư'),
  t('bạn|mở|sách', 'svg:friend', '📚', 'mở', 'ăn,đá'),
  t('hai bạn|ngắm|tranh', 'svg:friend', '🖼️', 'tranh', 'sách,vở'),
  t('bé|tô|tranh', '👶', '🖼️', 'tô', 'ăn,ngủ'),
  t('bé|gọt|bút chì', '👶', '✏️', 'bút chì', 'thước,tẩy'),
  t('bạn|cầm|bút chì', 'svg:friend', '✏️', 'cầm', 'ăn,uống'),
  t('hai bạn|ăn|bánh quy', 'svg:friend', '🍪', 'bánh quy', 'kẹo,táo'),
  t('bé|chia|bánh quy', '👶', '🍪', 'chia', 'táo,kẹo'),
  t('bé|uống|sữa', '👶', '🥛', 'sữa', 'nước,trà sữa'),
  t('bạn|rót|sữa', 'svg:friend', '🥛', 'rót', 'đá,ngủ'),
  t('hai bạn|đánh|cầu lông', 'svg:friend', '🏸', 'cầu lông', 'bóng bàn,bóng'),
  t('bé|cầm|cầu lông', '👶', '🏸', 'cầm', 'ăn,ngủ'),
  t('bé|tặng|quà', '👶', '🎁', 'quà', 'hoa,thư'),
  t('bạn|mở|quà', 'svg:friend', '🎁', 'mở', 'ăn,đá'),
  t('hai bạn|trồng|hoa', 'svg:friend', '🌸', 'hoa', 'sách,bóng'),
  t('bé|tưới|hoa', '👶', '🌸', 'tưới', 'ăn,đá'),
  t('bé|chia|chuối', '👶', '🍌', 'chuối', 'táo,xoài'),
  t('bạn|tặng|xoài', 'svg:friend', '🥭', 'xoài', 'chuối,táo'),
  t('hai bạn|uống|trà sữa', 'svg:friend', '🧋', 'trà sữa', 'nước,cà phê'),
  t('bé|cầm|trà sữa', '👶', '🧋', 'cầm', 'đá,ngủ'),
  t('bé|cho|bạn|mượn|bút', '', '', 'bút', 'cá,bánh mì', true),
  t('bạn|cho|bé|mượn|tẩy', '', '', 'tẩy', 'cá,mưa', true),
  t('bé|xin lỗi|bạn', '', '', 'xin lỗi', 'ăn,ngủ', true),
  t('bạn|cảm ơn|bé', '', '', 'cảm ơn', 'đá,uống', true),
  t('bé|rủ|bạn|đi|học', '', '', 'rủ', 'ăn,đá', true),
  t('bé|hỏi thăm|bạn|ốm', '', '', 'hỏi thăm', 'ăn,đá', true),
  t('bé|giúp|bạn|nhặt|bút', '', '', 'nhặt', 'ăn,uống', true),
  t('bạn|giúp|bé|xách|cặp', '', '', 'xách', 'ăn,đá', true),
  t('bé|nhường|bạn|ghế|ngồi', '', '', 'ghế', 'cá,mưa', true),
  t('hai bạn|nắm|tay|nhau', '', '', 'nắm', 'ăn,đá'),
  t('bé|vẫy|tay|chào|bạn', '', '', 'chào', 'ăn,đá', true),
  t('bạn|cười|với|bé', '', '', 'cười', 'đá,lái', true),
  t('bé|kể|chuyện|cho|bạn', '', '', 'chuyện', 'cơm,giày', true),
  t('bạn|nghe|bé|kể|chuyện', '', '', 'nghe', 'ăn,đá', true),
  t('bé|chia|bánh|với|bạn', '', '', 'bánh', 'mưa,nắng', true),
  t('hai bạn|chơi|trốn|tìm', '', '', 'trốn', 'ăn,ngủ'),
];
