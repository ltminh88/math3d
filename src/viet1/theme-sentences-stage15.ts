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
  t('bé|mở|vở', '👶', '📓', 'vở', 'vớ,nở', {
    cut: 2,
    alsoTakes: 'cặp,bảng,tranh,lịch,bản đồ,loa,quạt,bài,chuyện,lớp,tay,bài mới,còi',
  }),
  t('bạn|gấp|vở', 'svg:friend', '📓', 'gấp', 'gặp,bắp'),
  t('bé|xếp|bút chì', '👶', '✏️', 'bút chì', 'bút mực,bút dạ'),
  t('bạn|đếm|bút chì', 'svg:friend', '✏️', 'đếm', 'đêm,mềm'),
  t('bé|cất|thước', '👶', '📏', 'thước', 'nước,lược'),
  t('bạn|cầm|thước', 'svg:friend', '📏', 'cầm', 'cằm,cam'),
  t('bé|đeo|cặp', '👶', '🎒', 'cặp', 'kẹp,cáp', { cut: 2, alsoTakes: 'trống,còi' }),
  t('bạn|xách|cặp', 'svg:friend', '🎒', 'xách', 'khách,mách'),
  t('bé|cất|sách', '👶', '📚', 'sách', 'khách,vách'),
  t('bạn|trả|sách', 'svg:friend', '📚', 'trả', 'trà,trẻ'),
  t('cô|xoá|bảng', '👩‍🏫', 'svg:board', 'bảng', 'bạn,bóng', {
    cut: 2,
    alsoTakes: 'tranh,lịch,bản đồ,bài,thơ,chuyện,bài mới',
  }),
  t('bé|lau|bảng', '👶', 'svg:board', 'lau', 'rau,lâu'),
  t('bạn|xếp|ghế', 'svg:friend', '🪑', 'ghế', 'nghé,bế'),
  t('bé|đẩy|ghế', '👶', '🪑', 'đẩy', 'đáy,đầy', {
    cut: 2,
    alsoTakes: 'cặp,bảng,bàn,loa,trống,quạt,cô',
  }),
  t('bé|kê|bàn', '👶', 'svg:table', 'kê', 'kể,kem', { cut: 2, alsoTakes: 'bảng,ghế,loa,quạt,tay' }),
  t('bạn|chùi|bàn', 'svg:friend', 'svg:table', 'chùi', 'mùi,chúi'),
  t('bé|treo|tranh', '👶', '🖼️', 'tranh', 'canh,cành', {
    cut: 2,
    alsoTakes: 'cặp,bảng,lịch,bản đồ,loa,trống,quạt,chổi,bài,còi',
  }),
  t('bạn|chỉ|tranh', 'svg:friend', '🖼️', 'chỉ', 'chị,chì'),
  t('bé|xem|lịch', '👶', '📅', 'lịch', 'xích,kịch', {
    cut: 2,
    alsoTakes: 'vở,bảng,tranh,bản đồ,cô,bài,thơ,chuyện,lớp,tay,bài mới',
  }),
  t('bạn|treo|lịch', 'svg:friend', '📅', 'treo', 'trèo,keo'),
  t('bé|chỉ|bản đồ', '👶', '🗺️', 'bản đồ', 'đồ chơi,đồng hồ'),
  t('bạn|gấp|bản đồ', 'svg:friend', '🗺️', 'gấp', 'gặp,bắp', {
    cut: 2,
    alsoTakes: 'vở,cặp,bảng,bàn,ghế,tranh,lịch,quạt,bài,chuyện',
  }),
  t('bé|mở|loa', '👶', '🔊', 'loa', 'hoa,khoá'),
  t('bạn|tắt|loa', 'svg:friend', '🔊', 'tắt', 'tất,hắt', {
    cut: 2,
    alsoTakes: 'quạt,bài,bài mới,còi',
  }),
  t('bé|gõ|trống', '👶', '🥁', 'trống', 'trồng,tròn', {
    cut: 2,
    alsoTakes: 'bảng,bàn,ghế,bài,tay',
  }),
  t('bạn|nghe|trống', 'svg:friend', '🥁', 'nghe', 'xe,tre'),
  t('bé|bật|quạt', '👶', 'svg:fan', 'quạt', 'quả,quán', {
    cut: 2,
    alsoTakes: 'loa,bài,chuyện,bài mới,còi',
  }),
  t('bạn|tắt|quạt', 'svg:friend', 'svg:fan', 'tắt', 'tất,hắt'),
  t('bé|mở|cửa', '👶', '🚪', 'cửa', 'dưa,rùa'),
  t('bạn|đóng|cửa', 'svg:friend', '🚪', 'đóng', 'đông,đọng'),
  t('bé|cầm|chổi', '👶', '🧹', 'chổi', 'chồi,chối'),
  t('bạn|cất|chổi', 'svg:friend', '🧹', 'cất', 'đất,cát', {
    cut: 2,
    alsoTakes: 'vở,cặp,bảng,bàn,ghế,tranh,lịch,bản đồ,loa,trống,quạt,bài,thơ,chuyện,còi',
  }),
  t('bé|chào|cô', '', '', 'chào', 'cháo,sào', { manyOrders: true, cut: 2, alsoTakes: 'lớp' }),
  t('hai bạn|xếp|hàng', '', '', 'hàng', 'hằng,hang'),
  t('bé|nghe|cô|giảng', '', '', 'giảng', 'giáng,giang', { manyOrders: true, cut: 3 }),
  t('bé|chép|bài', '', '', 'bài', 'bãi,bày', {
    cut: 2,
    alsoTakes: 'vở,bảng,lịch,bản đồ,thơ,chuyện,bài mới',
  }),
  t('bạn|đọc|thơ', '', '', 'thơ', 'thờ,thở', {
    cut: 2,
    alsoTakes: 'vở,bảng,tranh,lịch,bản đồ,bài,chuyện,bài mới',
  }),
  t('bé|kể|chuyện', '', '', 'chuyện', 'thuyền,tuyết', { cut: 2, alsoTakes: 'cô,thơ,lớp' }),
  t('hai bạn|trực|nhật', '', '', 'nhật', 'nhặt,nhất', { cut: 2, alsoTakes: 'trống,lớp' }),
  t('bé|quét|lớp', '', '', 'lớp', 'lợp,đớp', { cut: 2, alsoTakes: 'bảng,bàn,ghế' }),
  t('bé|giơ|tay', '', '', 'tay', 'mây,may'),
  t('bạn|hát|bài mới', '', '', 'hát', 'hạt,cát', { cut: 2, alsoTakes: 'bài,thơ' }),
  t('cả lớp|vỗ|tay', '', '', 'vỗ', 'vở,gỗ', { cut: 2, alsoTakes: 'bảng,bàn,ghế,trống' }),
  t('bé|hỏi|cô|bài khó', '', '', 'hỏi', 'mỏi,hội', { manyOrders: true }),
  t('bạn|nhắc|bé|học bài', '', '', 'nhắc', 'nhặt,nhăn', { manyOrders: true }),
  t('bé|rủ|bạn|ra sân', '', '', 'rủ', 'ngủ,rù', { manyOrders: true }),
  t('hai bạn|chơi|ngoài sân', '', '', 'chơi', 'chổi,trời', { manyOrders: true }),
  t('cô|thổi|còi', '', '', 'thổi', 'thỏi,thôi', { cut: 2 }),
];
