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
  t('mẹ|nấu|cơm', '👩', '🍚', 'cơm', 'phở,cam'),
  t('bà|múc|cơm', '👵', '🍚', 'múc', 'mực,lúc'),
  t('bố|sửa|cửa', '👨', '🚪', 'cửa', 'dưa,rùa'),
  t('bé|gõ|cửa', '👶', '🚪', 'gõ', 'gỗ,gà'),
  t('mẹ|quét|nhà', '👩', '🏠', 'nhà', 'nhả,chợ'),
  t('bố|sơn|nhà', '👨', '🏠', 'sơn', 'sen,sân'),
  t('bà|ngồi|ghế', '👵', '🪑', 'ghế', 'giường,nghé'),
  t('bé|kê|ghế', '👶', '🪑', 'kê', 'kể,kem'),
  t('mẹ|dọn|bàn', '👩', 'svg:table', 'bàn', 'bạn,bản'),
  t('bố|lau|bàn', '👨', 'svg:table', 'lau', 'rau,lâu'),
  t('bé|cầm|cốc', '👶', 'svg:cup', 'cốc', 'ốc,bát'),
  t('mẹ|rửa|cốc', '👩', 'svg:cup', 'rửa', 'dừa,nửa'),
  t('bố|pha|trà', '👨', '🍵', 'trà', 'trả,tre'),
  t('mẹ|uống|trà', '👩', '🍵', 'uống', 'xuống,muống'),
  t('bé|cầm|xà phòng', '👶', '🧼', 'xà phòng', 'căn phòng,cà phê'),
  t('mẹ|mua|xà phòng', '👩', '🧼', 'mua', 'mưa,mùa'),
  t('bố|tưới|cây', '👨', '🌳', 'cây', 'mây,dây'),
  t('bé|ngắm|cây', '👶', '🌳', 'ngắm', 'ngâm,tắm'),
  t('bà|cho|gà|ăn', '👵', '🐔', 'gà', 'ga,vịt', true),
  t('bé|đuổi|gà', '👶', '🐔', 'đuổi', 'buổi,tuổi', true),
  t('mẹ|tắm|cho|chó', '👩', '🐶', 'chó', 'mèo,thỏ', true),
  t('bố|dắt|chó', '👨', '🐶', 'dắt', 'đất,tắt', true),
  t('bé|vẽ|mèo', '👶', '🐱', 'mèo', 'mẹo,kẹo'),
  t('bà|vuốt|mèo', '👵', '🐱', 'vuốt', 'tuốt,chuột', true),
  t('mẹ|phơi|áo', '👩', '👕', 'áo', 'ao,quần'),
  t('bé|mặc|áo', '👶', '👕', 'mặc', 'mực,nhạc'),
  t('bố|đội|mũ', '👨', '🧢', 'mũ', 'mỡ,khăn'),
  t('bé|cất|mũ', '👶', '🧢', 'cất', 'đất,cát'),
  t('mẹ|gói|bánh mì', '👩', '🍞', 'bánh mì', 'bánh cuốn,bánh xe'),
  t('bà|cắt|bánh mì', '👵', '🍞', 'cắt', 'mắt,hắt'),
  t('bố|bật|đèn', '👨', '💡', 'đèn', 'đen,quạt'),
  t('bé|tắt|đèn', '👶', '💡', 'tắt', 'tất,hắt'),
  t('mẹ|kể|chuyện|cho|bé', '', '', 'kể', 'kem,kéo', true),
  t('bà|ru|bé|ngủ', '', '', 'ru', 'rau,rổ', true),
  t('bố|dạy|bé|vẽ', '', '', 'vẽ', 'vé,vỏ', true),
  t('mẹ|chải|tóc|cho|bé', '', '', 'chải', 'chảo,chai', true),
  t('bé|giúp|mẹ|nhặt|rau', '', '', 'rau', 'râu,trâu', true),
  t('bé|cùng|bố|rửa|xe', '', '', 'xe', 'xa,hè', true),
  t('bé|ôm|mẹ|thật|chặt', '', '', 'ôm', 'tôm,êm', true),
  t('mẹ|hôn|má|bé', '', '', 'hôn', 'hoa,hôm', true),
  t('bố|đọc|sách|cho|bé', '', '', 'đọc', 'dọc,cóc', true),
  t('bà|đan|khăn|cho|bé', '', '', 'khăn', 'khế,khô', true),
  t('bé|nhảy dây|ngoài|sân', '', '', 'sân', 'chân,sen', true),
  t('mẹ|nấu|phở|cho|bà', '', '', 'phở', 'phố,phải', true),
  t('bố|sửa|xe|ngoài|sân', '', '', 'sửa', 'dứa,cửa', true),
  t('bé|xếp|giày|vào|tủ', '', '', 'tủ', 'củ,từ', true),
  t('mẹ|gấp|áo|cho|bé', '', '', 'gấp', 'gặp,bắp', true),
  t('cả nhà|ăn|cơm tối', '', '', 'cơm tối', 'cơn gió,con suối'),
];
