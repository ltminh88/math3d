// The theme sentences of stage 15, "Trường em", written for this game: three
// to five syllables, one word a card, a scene of who and what where one fits,
// and two wrong words near the right word in spelling that fit neither the
// scene nor the words alone. Sentences with a cut also name the second
// halves of other cut sentences that their first half could take.
import type { ThemeSentence } from './theme-sentence';

const t = (
  cards: string,
  first: string,
  second: string,
  asked: string,
  wrong: string,
  extra?: { manyOrders?: true; cut?: number; alsoTakes?: string },
): ThemeSentence => ({
  cards: cards.split('|'),
  ...(first ? { pictures: [first, second] as const } : {}),
  asked,
  wrong: wrong.split(',') as [string, string],
  ...(extra?.manyOrders ? { manyOrders: true as const } : {}),
  ...(extra?.cut ? { cut: extra.cut } : {}),
  ...(extra?.alsoTakes ? { alsoTakes: extra.alsoTakes.split(',') } : {}),
});

export const STAGE15_THEME_SENTENCES: readonly ThemeSentence[] = [
  t('bé|mở|vở', '👶', '📓', 'vở', 'vớ,vợ', { cut: 2, alsoTakes: 'sách,cặp,bản đồ,cửa,quạt,loa' }),
  t('bạn|gấp|vở', 'svg:friend', '📓', 'gấp', 'gặp,bắp'),
  t('bé|xếp|bút chì', '👶', '✏️', 'bút chì', 'bút mực,bút dạ', {
    cut: 2,
    alsoTakes: 'thước,sách,ghế,bàn,hàng',
  }),
  t('bạn|đếm|bút chì', 'svg:friend', '✏️', 'đếm', 'đêm,thêm'),
  t('bé|cất|thước', '👶', '📏', 'thước', 'nước,lược', {
    cut: 2,
    alsoTakes: 'vở,bút chì,cặp,sách,tranh,lịch,bản đồ,loa,trống,chổi',
  }),
  t('bạn|cầm|thước', 'svg:friend', '📏', 'cầm', 'cằm,cam'),
  t('bé|đeo|cặp', '👶', '🎒', 'cặp', 'chớp,tháp', { cut: 2 }),
  t('bạn|xách|cặp', 'svg:friend', '🎒', 'xách', 'tách,mách'),
  t('bé|cất|sách', '👶', '📚', 'sách', 'khách,thư'),
  t('bạn|trả|sách', 'svg:friend', '📚', 'trả', 'trà,trốn', {
    cut: 2,
    alsoTakes: 'vở,bút chì,thước,cặp,tranh,bản đồ,chổi,bài',
  }),
  t('cô|viết|bảng', '👩‍🏫', 'svg:board', 'bảng', 'bạn,bản', { cut: 2, alsoTakes: 'vở,bài,sách' }),
  t('bé|lau|bảng', '👶', 'svg:board', 'lau', 'rau,lâu'),
  t('bạn|xếp|ghế', 'svg:friend', '🪑', 'ghế', 'nghé,bế', {
    cut: 2,
    alsoTakes: 'bút chì,thước,sách,bàn,hàng',
  }),
  t('bé|đẩy|ghế', '👶', '🪑', 'đẩy', 'đậy,đầy'),
  t('bé|kê|bàn', '👶', 'svg:table', 'kê', 'kể,kem', { cut: 2, alsoTakes: 'ghế' }),
  t('bạn|chùi|bàn', 'svg:friend', 'svg:table', 'chùi', 'chui,chúi'),
  t('bé|treo|tranh', '👶', '🖼️', 'tranh', 'canh,cành', {
    cut: 2,
    alsoTakes: 'lịch,bản đồ,cặp,chổi,loa',
  }),
  t('bạn|chỉ|tranh', 'svg:friend', '🖼️', 'chỉ', 'chị,chì'),
  t('bé|xem|lịch', '👶', '📅', 'lịch', 'xích,thích', {
    cut: 2,
    alsoTakes: 'sách,tranh,bản đồ,bài,vở,bảng',
  }),
  t('bạn|treo|lịch', 'svg:friend', '📅', 'treo', 'trèo,keo'),
  t('bé|chỉ|bản đồ', '👶', '🗺️', 'bản đồ', 'đồ chơi,đồng hồ'),
  t('bạn|gấp|bản đồ', 'svg:friend', '🗺️', 'gấp', 'gặp,bắp', {
    cut: 2,
    alsoTakes: 'vở,sách,bài,lịch',
  }),
  t('bé|mở|loa', '👶', '🔊', 'loa', 'hoa,khoá', {
    cut: 2,
    alsoTakes: 'vở,sách,cặp,bản đồ,cửa,quạt',
  }),
  t('bạn|tắt|loa', 'svg:friend', '🔊', 'tắt', 'tất,hắt'),
  t('bé|gõ|trống', '👶', '🥁', 'trống', 'trồng,tròn', { cut: 2, alsoTakes: 'bàn,cửa,bảng' }),
  t('bạn|nghe|trống', 'svg:friend', '🥁', 'nghe', 'xe,tre'),
  t('bé|bật|quạt', '👶', 'svg:fan', 'quạt', 'quả,quán', { cut: 2, alsoTakes: 'loa' }),
  t('bạn|tắt|quạt', 'svg:friend', 'svg:fan', 'tắt', 'tất,hắt'),
  t('bé|mở|cửa', '👶', '🚪', 'cửa', 'dưa,rùa', {
    cut: 2,
    alsoTakes: 'vở,sách,cặp,bản đồ,quạt,loa',
  }),
  t('bạn|đóng|cửa', 'svg:friend', '🚪', 'đóng', 'đông,đọng'),
  t('bé|cầm|chổi', '👶', '🧹', 'chổi', 'chồi,chối'),
  t('bạn|cất|chổi', 'svg:friend', '🧹', 'cất', 'đất,cát', {
    cut: 2,
    alsoTakes: 'vở,bút chì,thước,cặp,sách,tranh,lịch,bản đồ,loa,trống',
  }),
  t('bé|chào|cô', '', '', 'chào', 'cháo,sào', { cut: 2, alsoTakes: 'lớp' }),
  t('hai bạn|xếp|hàng', '', '', 'hàng', 'hằng,hang', {
    cut: 2,
    alsoTakes: 'bút chì,thước,sách,ghế,bàn',
  }),
  t('bé|nghe|cô|giảng', '', '', 'giảng', 'giáng,giang', { cut: 3 }),
  t('bé|viết|bài', '', '', 'bài', 'bãi,bày', { cut: 2, alsoTakes: 'vở,bảng,sách' }),
  t('bạn|đọc|thơ', '', '', 'thơ', 'thờ,thở', {
    cut: 2,
    alsoTakes: 'sách,vở,bài,chuyện,bản đồ,lịch,bảng',
  }),
  t('bé|kể|chuyện', '', '', 'chuyện', 'thuyền,tuyết', { cut: 2 }),
  t('hai bạn|trực|nhật', '', '', 'nhật', 'nhặt,nhất', { cut: 2, alsoTakes: 'lớp' }),
  t('bé|quét|lớp', '', '', 'lớp', 'lốp,cốp', { cut: 2, alsoTakes: 'bàn,ghế,bảng' }),
  t('bé|giơ|tay', '', '', 'tay', 'mây,cây'),
  t('bạn|hát|bài', '', '', 'hát', 'hạt,hán'),
  t('hai bạn|ôn|bài', '', '', 'ôn', 'ồn,ốm'),
  t('bé|hỏi|cô|bài khó', '', '', 'bài khó', 'bài dễ,bài mới'),
  t('bạn|nhắc|bé|học bài', '', '', 'nhắc', 'nhặt,nhăn', { manyOrders: true }),
  t('bé|rủ|bạn|ra sân', '', '', 'rủ', 'ngủ,rù', { manyOrders: true }),
  t('hai bạn|chơi|ngoài sân', '', '', 'ngoài sân', 'trong sân,sân trường'),
  t('bé|đứng|hàng|vào lớp', '', '', 'vào lớp', 'ra lớp,vào trường'),
];
