// The sentences of stage 20, "Quê hương và nghề nghiệp", written for this
// game: three to five cards, a scene in every sentence of the first table,
// and proper names in the second, where the wrong words are the name with
// its capital letters missing.
import type { ThemeSentence } from './theme-sentence';

const t = (
  cards: string,
  first: string,
  second: string,
  asked: string,
  wrong: string,
): ThemeSentence => ({
  cards: cards.split('|'),
  ...(first ? { pictures: [first, second] as const } : {}),
  asked,
  wrong: wrong.split(',') as [string, string],
});

export const STAGE20_SENTENCES: readonly ThemeSentence[] = [
  t('nông dân|trồng|lúa', '👨‍🌾', '🌾', 'lúa', 'lụa,ngô'),
  t('bà|gặt|lúa', '👵', '🌾', 'gặt', 'giặt,gắt'),
  t('bố|đi|biển', '👨', '🌊', 'biển', 'bến,hồ'),
  t('bé|tắm|biển', '👶', '🌊', 'tắm', 'tằm,sắm'),
  t('bé|leo|núi', '👶', '⛰️', 'núi', 'múi,đồi'),
  t('mẹ|vẽ|núi', '👩', '⛰️', 'vẽ', 'vé,vỏ'),
  t('bé|qua|cầu', '👶', '🌉', 'cầu', 'câu,cừu'),
  t('thợ|xây|cầu', '👷', '🌉', 'xây', 'xay,cây'),
  t('cô|đến|trường', '👩‍🏫', '🏫', 'đến', 'đen,đèn'),
  t('bé|vào|trường', '👶', '🏫', 'vào', 'bào,gạo'),
  t('mẹ|đến|bệnh viện', '👩', '🏥', 'đến', 'đen,đèn'),
  t('y tá|cấp|thuốc', '👩‍⚕️', '💊', 'thuốc', 'thước,thuộc'),
  t('mẹ|mua|thuốc', '👩', '💊', 'mua', 'mưa,mùa'),
  t('thợ|xây|nhà', '👷', '🏠', 'nhà', 'nhả,chợ'),
  t('bé|về|nhà', '👶', '🏠', 'về', 'vè,vẻ'),
  t('bố|câu|cá', '👨', '🐟', 'cá', 'cà,cả'),
  t('mẹ|kho|cá', '👩', '🐟', 'kho', 'khô,khó'),
  t('bố|lái|tàu', '👨', '🚢', 'lái', 'lãi,lại'),
  t('bé|ngắm|tàu', '👶', '🚢', 'tàu', 'tậu,rau'),
  t('phi công|lái|máy bay', '👨‍✈️', '✈️', 'máy bay', 'máy cày,máy quay'),
  t('bé|chỉ|máy bay', '👶', '✈️', 'chỉ', 'chị,chì'),
  t('ca sĩ|đánh|đàn', '🧑‍🎤', '🎸', 'đàn', 'dàn,đan'),
  t('bé|học|đàn', '👶', '🎸', 'học', 'hóc,cọc'),
  t('bé|vẫy|cờ', '👶', '🚩', 'cờ', 'cơ,cỡ'),
];

export const STAGE20_NAME_SENTENCES: readonly ThemeSentence[] = [
  t('Hà Nội|có|hồ Gươm', '', '', 'Hà Nội', 'hà nội,Hà nội'),
  t('Sài Gòn|ở|miền nam', '', '', 'Sài Gòn', 'sài gòn,Sài gòn'),
  t('Đà Nẵng|có|cầu Rồng', '', '', 'Đà Nẵng', 'đà nẵng,Đà nẵng'),
  t('Cần Thơ|có|chợ nổi', '', '', 'Cần Thơ', 'cần thơ,Cần thơ'),
  t('Hải Phòng|hướng|ra|biển', '', '', 'Hải Phòng', 'hải phòng,Hải phòng'),
  t('Nha Trang|có|bãi biển', '', '', 'Nha Trang', 'nha trang,Nha trang'),
  t('Phú Quốc|nằm|giữa biển', '', '', 'Phú Quốc', 'phú quốc,Phú quốc'),
  t('Vũng Tàu|nằm|bên biển', '', '', 'Vũng Tàu', 'vũng tàu,Vũng tàu'),
  t('Đà Lạt|nằm|trên núi', '', '', 'Đà Lạt', 'đà lạt,Đà lạt'),
  t('phố cổ|ở|Hội An', '', '', 'Hội An', 'hội an,Hội an'),
  t('Hạ Long|nằm|bên vịnh', '', '', 'Hạ Long', 'hạ long,Hạ long'),
  t('núi đá|ở|Ninh Bình', '', '', 'Ninh Bình', 'ninh bình,Ninh bình'),
  t('hang động|ở|Quảng Bình', '', '', 'Quảng Bình', 'quảng bình,Quảng bình'),
  t('dừa|mọc|ở|Bến Tre', '', '', 'Bến Tre', 'bến tre,Bến tre'),
  t('sen|mọc|ở|Đồng Tháp', '', '', 'Đồng Tháp', 'đồng tháp,Đồng tháp'),
  t('Thái Nguyên|trồng|chè', '', '', 'Thái Nguyên', 'thái nguyên,Thái nguyên'),
  t('Bắc Ninh|hát|quan họ', '', '', 'Bắc Ninh', 'bắc ninh,Bắc ninh'),
  t('Lâm Đồng|trồng|cà phê', '', '', 'Lâm Đồng', 'lâm đồng,Lâm đồng'),
  t('Ninh Thuận|trồng|nho', '', '', 'Ninh Thuận', 'ninh thuận,Ninh thuận'),
  t('Cà Mau|nuôi|tôm', '', '', 'Cà Mau', 'cà mau,Cà mau'),
  t('Lan Anh|đi|học', '', '', 'Lan Anh', 'lan anh,Lan anh'),
  t('Thu Hà|đọc|sách', '', '', 'Thu Hà', 'thu hà,Thu hà'),
  t('Hải Yến|vẽ|tranh', '', '', 'Hải Yến', 'hải yến,Hải yến'),
  t('Bảo An|chơi|bóng', '', '', 'Bảo An', 'bảo an,Bảo an'),
];
