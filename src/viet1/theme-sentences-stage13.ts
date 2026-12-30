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
  t('bé|đá|bóng', '👶', '⚽', 'bóng', 'bông,vòng'),
  t('bạn|ném|bóng', 'svg:friend', '⚽', 'ném', 'nếm,kem'),
  t('hai bạn|ngắm|diều', 'svg:friend', '🪁', 'diều', 'điều,chiếu'),
  t('bé|cầm|diều', '👶', '🪁', 'cầm', 'cằm,cam'),
  t('bé|ôm|búp bê', '👶', '🪆', 'búp bê', 'gấu bông,búp măng', true),
  t('bạn|chơi|búp bê', 'svg:friend', '🪆', 'chơi', 'bơi,trời'),
  t('hai bạn|đi|xe đạp', 'svg:friend', '🚲', 'xe đạp', 'xe máy,xe tải'),
  t('bé|dắt|xe đạp', '👶', '🚲', 'dắt', 'mắt,đất'),
  t('bé|chia|kẹo', '👶', '🍬', 'kẹo', 'kéo,keo'),
  t('bạn|bóc|kẹo', 'svg:friend', '🍬', 'bóc', 'tóc,học'),
  t('hai bạn|ăn|táo', 'svg:friend', '🍎', 'táo', 'cam,tỏi'),
  t('bé|rửa|táo', '👶', '🍎', 'rửa', 'cửa,sữa'),
  t('bé|đọc|sách', '👶', '📚', 'sách', 'khách,thư'),
  t('bạn|mở|sách', 'svg:friend', '📚', 'mở', 'nở,cờ'),
  t('hai bạn|ngắm|tranh', 'svg:friend', '🖼️', 'tranh', 'canh,cành'),
  t('bé|tô|tranh', '👶', '🖼️', 'tô', 'tổ,to'),
  t('bé|gọt|bút chì', '👶', '✏️', 'bút chì', 'bút mực,bút dạ'),
  t('bạn|cầm|bút chì', 'svg:friend', '✏️', 'cầm', 'tằm,nấm'),
  t('hai bạn|ăn|bánh quy', 'svg:friend', '🍪', 'bánh quy', 'bánh mì,bánh bao'),
  t('bé|chia|bánh quy', '👶', '🍪', 'chia', 'thìa,đĩa'),
  t('bé|uống|sữa', '👶', '🥛', 'sữa', 'nước,sứa'),
  t('bạn|rót|sữa', 'svg:friend', '🥛', 'rót', 'hót,ngọt'),
  t('hai bạn|đánh|cầu lông', 'svg:friend', '🏸', 'cầu lông', 'cầu thang,bóng bàn'),
  t('bé|cầm|vợt', '👶', '🏸', 'vợt', 'vịt,thớt'),
  t('bé|gói|quà', '👶', '🎁', 'quà', 'quả,hoa'),
  t('bạn|mở|quà', 'svg:friend', '🎁', 'mở', 'mưa,cỏ'),
  t('hai bạn|trồng|hoa', 'svg:friend', '🌸', 'hoa', 'loa,khoá'),
  t('bé|tưới|hoa', '👶', '🌸', 'tưới', 'lưới,cười'),
  t('bé|xin|chuối', '👶', '🍌', 'chuối', 'muối,suối'),
  t('bạn|bẻ|chuối', 'svg:friend', '🍌', 'bẻ', 'bể,kẻ'),
  t('hai bạn|uống|trà sữa', 'svg:friend', '🧋', 'trà sữa', 'trà đá,sữa chua'),
  t('bé|thích|trà sữa', '👶', '🧋', 'thích', 'xích,lịch'),
  t('bé|cho|bạn|mượn|bút', '', '', 'bút', 'bún,bụi', true),
  t('bạn|cho|bé|mượn|tẩy', '', '', 'mượn', 'lươn,vườn', true),
  t('bé|xin lỗi|bạn', '', '', 'xin lỗi', 'quả ổi,cái chổi', true),
  t('bạn|cảm ơn|bé', '', '', 'cảm ơn', 'quả cam,cái bơm', true),
  t('bé|rủ|bạn|đi|học', '', '', 'học', 'cốc,tóc', true),
  t('bé|hỏi thăm|bạn|ốm', '', '', 'ốm', 'tôm,cốm', true),
  t('bé|giúp|bạn|nhặt|bút', '', '', 'giúp', 'búp,cúp', true),
  t('bạn|giúp|bé|xách|cặp', '', '', 'cặp', 'chớp,tháp', true),
  t('bé|nhường|bạn|ghế|ngồi', '', '', 'ghế', 'bế,nghé', true),
  t('hai bạn|nắm|tay|nhau', '', '', 'tay', 'mây,cây'),
  t('bé|vẫy|tay|chào|bạn', '', '', 'chào', 'cháo,sào', true),
  t('bạn|cười|với|bé', '', '', 'cười', 'mười,người', true),
  t('bé|kể|chuyện|cho|bạn', '', '', 'chuyện', 'thuyền,tuyết', true),
  t('bạn|nghe|bé|kể|chuyện', '', '', 'nghe', 'xe,tre', true),
  t('bé|chia|bánh|với|bạn', '', '', 'bánh', 'xanh,lạnh', true),
  t('hai bạn|chơi|trốn tìm', '', '', 'trốn tìm', 'trái tim,trứng chim'),
];
