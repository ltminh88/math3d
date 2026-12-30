// The theme sentences of stage 14, "Nhà em", written for this game: three to
// five syllables, one word a card, a scene of who and what where one fits, and
// two wrong words that fit neither the scene nor, for the sentences without a
// scene, the words alone. Lower case, no full stop, no names.
// Two pictures proposed for this stage, not drawn yet: "cả nhà ăn cơm" (the
// family round a table with bowls) and "mẹ ru bé ngủ" (a mother rocking a
// child in a hammock).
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

export const STAGE14_THEME_SENTENCES: readonly ThemeSentence[] = [
  t('mẹ|nấu|cơm', '👩', '🍚', 'cơm', 'phở,mì'),
  t('bà|múc|cơm', '👵', '🍚', 'múc', 'đá,ngủ'),
  t('bố|sửa|cửa', '👨', '🚪', 'cửa', 'cửa sổ,cổng'),
  t('bé|mở|cửa', '👶', '🚪', 'mở', 'ăn,đá'),
  t('mẹ|quét|nhà', '👩', '🏠', 'nhà', 'trường,chợ'),
  t('bố|sơn|nhà', '👨', '🏠', 'sơn', 'ăn,uống'),
  t('bà|ngồi|ghế', '👵', '🪑', 'ghế', 'giường,bàn'),
  t('bé|kê|ghế', '👶', '🪑', 'kê', 'ăn,ngủ'),
  t('mẹ|dọn|bàn', '👩', 'svg:table', 'bàn', 'ghế,giường'),
  t('bố|lau|bàn', '👨', 'svg:table', 'lau', 'ăn,đá'),
  t('bé|cầm|cốc', '👶', 'svg:cup', 'cốc', 'bát,đĩa'),
  t('mẹ|rửa|cốc', '👩', 'svg:cup', 'rửa', 'ăn,đá'),
  t('bố|pha|trà', '👨', '🍵', 'trà', 'cà phê,sữa'),
  t('mẹ|uống|trà', '👩', '🍵', 'uống', 'đá,ngủ'),
  t('bé|cầm|bàn chải', '👶', '🪥', 'bàn chải', 'xà phòng,khăn'),
  t('mẹ|mua|xà phòng', '👩', '🧼', 'xà phòng', 'bàn chải,khăn'),
  t('bố|tưới|cây', '👨', '🌳', 'cây', 'hoa,cỏ'),
  t('bé|ngắm|cây', '👶', '🌳', 'ngắm', 'ăn,đá'),
  t('bà|cho|gà|ăn', '👵', '🐔', 'gà', 'vịt,chó'),
  t('bé|đuổi|gà', '👶', '🐔', 'đuổi', 'uống,ngủ'),
  t('mẹ|tắm|cho|chó', '👩', '🐶', 'chó', 'mèo,gà'),
  t('bố|dắt|chó', '👨', '🐶', 'dắt', 'ăn,uống'),
  t('bé|ôm|mèo', '👶', '🐱', 'mèo', 'chó,thỏ'),
  t('bà|vuốt|mèo', '👵', '🐱', 'vuốt', 'ăn,đá'),
  t('mẹ|phơi|áo', '👩', '👕', 'áo', 'quần,váy'),
  t('bé|mặc|áo', '👶', '👕', 'mặc', 'ăn,ngủ'),
  t('bố|đội|mũ', '👨', '🧢', 'mũ', 'khăn,kính'),
  t('bé|cất|mũ', '👶', '🧢', 'cất', 'ăn,đá'),
  t('mẹ|gói|bánh mì', '👩', '🍞', 'bánh mì', 'bánh quy,bánh kem'),
  t('bà|cắt|bánh mì', '👵', '🍞', 'cắt', 'uống,ngủ'),
  t('bố|bật|đèn', '👨', '💡', 'đèn', 'quạt,loa'),
  t('bé|tắt|đèn', '👶', '💡', 'tắt', 'ăn,đá'),
  t('mẹ|kể|chuyện|cho|bé', '', '', 'chuyện', 'cơm,giày', true),
  t('bà|ru|bé|ngủ', '', '', 'ru', 'ăn,đá'),
  t('bố|dạy|bé|vẽ', '', '', 'vẽ', 'bay,khóc'),
  t('mẹ|chải|tóc|cho|bé', '', '', 'tóc', 'cá,mưa', true),
  t('bé|giúp|mẹ|nhặt|rau', '', '', 'rau', 'mưa,nắng'),
  t('bé|phụ|bố|rửa|xe', '', '', 'xe', 'mưa,nắng'),
  t('bé|ôm|mẹ|thật|chặt', '', '', 'chặt', 'xa,cao'),
  t('mẹ|hôn|má|bé', '', '', 'má', 'cá,mưa', true),
  t('bố|đọc|sách|cho|bé', '', '', 'sách', 'cá,giày', true),
  t('bà|đan|khăn|cho|bé', '', '', 'khăn', 'cá,mưa', true),
  t('bé|tưới|hoa|ngoài|sân', '', '', 'sân', 'biển,núi'),
  t('mẹ|nấu|phở|cho|bà', '', '', 'phở', 'mưa,nắng', true),
  t('bố|sửa|xe|ngoài|sân', '', '', 'xe', 'cá,mưa'),
  t('bé|xếp|giày|vào|tủ', '', '', 'giày', 'cá,mưa'),
  t('mẹ|gấp|áo|cho|bé', '', '', 'áo', 'cá,mưa', true),
  t('cả nhà|ăn|cơm|tối', '', '', 'tối', 'mưa,nắng'),
];
