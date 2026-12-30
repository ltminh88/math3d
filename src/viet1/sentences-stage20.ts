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
  t('nông dân|trồng|lúa', '👨‍🌾', '🌾', 'lúa', 'lụa,lửa'),
  t('bà|phơi|lúa', '👵', '🌾', 'phơi', 'phở,phao'),
  t('bố|đi|biển', '👨', '🌊', 'biển', 'biên,kiến'),
  t('bé|tắm|biển', '👶', '🌊', 'tắm', 'tằm,sắm'),
  t('bé|leo|núi', '👶', '⛰️', 'núi', 'múi,mũi'),
  t('mẹ|vẽ|núi', '👩', '⛰️', 'vẽ', 'vé,vỏ'),
  t('bé|qua|cầu', '👶', '🌉', 'cầu', 'câu,cừu'),
  t('thợ|xây|cầu', '👷', '🌉', 'xây', 'xay,cây'),
  t('cô|tới|trường', '👩‍🏫', '🏫', 'tới', 'tối,tơi'),
  t('bé|vào|trường', '👶', '🏫', 'vào', 'bào,gạo'),
  t('mẹ|vào|bệnh viện', '👩', '🏥', 'vào', 'vàng,cào'),
  t('y tá|lấy|thuốc', '👩‍⚕️', '💊', 'thuốc', 'thước,thuộc'),
  t('mẹ|uống|thuốc', '👩', '💊', 'uống', 'xuống,cuống'),
  t('thợ|xây|nhà', '👷', '🏠', 'nhà', 'nhả,nhỏ'),
  t('bé|về|nhà', '👶', '🏠', 'về', 'vè,vẻ'),
  t('bố|câu|cá', '👨', '🐟', 'cá', 'cà,cả'),
  t('mẹ|kho|cá', '👩', '🐟', 'kho', 'khô,khó'),
  t('bố|lái|tàu', '👨', '🚢', 'lái', 'lãi,lại'),
  t('bé|ngắm|tàu', '👶', '🚢', 'tàu', 'rau,tai'),
  t('phi công|lái|máy bay', '👨‍✈️', '✈️', 'máy bay', 'máy cày,máy quay'),
  t('bé|chỉ|máy bay', '👶', '✈️', 'chỉ', 'chị,chì'),
  t('ca sĩ|đánh|đàn', '🧑‍🎤', '🎸', 'đàn', 'dàn,đan'),
  t('bé|học|đàn', '👶', '🎸', 'học', 'hóc,cọc'),
  t('bé|vẫy|cờ', '👶', '🚩', 'cờ', 'cơ,cỡ'),
];

export const STAGE20_NAME_SENTENCES: readonly ThemeSentence[] = [
  t('bố|đi|Hà Nội', '', '', 'Hà Nội', 'hà nội,Hà nội'),
  t('Sài Gòn|có|nhiều xe', '', '', 'Sài Gòn', 'sài gòn,Sài gòn'),
  t('Đà Nẵng|có|biển đẹp', '', '', 'Đà Nẵng', 'đà nẵng,Đà nẵng'),
  t('Cần Thơ|có|chợ nổi', '', '', 'Cần Thơ', 'cần thơ,Cần thơ'),
  t('tàu|đến|Hải Phòng', '', '', 'Hải Phòng', 'hải phòng,Hải phòng'),
  t('bé|tắm|biển|Nha Trang', '', '', 'Nha Trang', 'nha trang,Nha trang'),
  t('máy bay|đến|Phú Quốc', '', '', 'Phú Quốc', 'phú quốc,Phú quốc'),
  t('Quy Nhơn|nằm|bên biển', '', '', 'Quy Nhơn', 'quy nhơn,Quy nhơn'),
  t('Đà Lạt|có|nhiều hoa', '', '', 'Đà Lạt', 'đà lạt,Đà lạt'),
  t('cả lớp|thăm|Hội An', '', '', 'Hội An', 'hội an,Hội an'),
  t('Hạ Long|có|nhiều đảo', '', '', 'Hạ Long', 'hạ long,Hạ long'),
  t('cả nhà|đi|Ninh Bình', '', '', 'Ninh Bình', 'ninh bình,Ninh bình'),
  t('ông|lên|Lạng Sơn', '', '', 'Lạng Sơn', 'lạng sơn,Lạng sơn'),
  t('xe|về|Vĩnh Long', '', '', 'Vĩnh Long', 'vĩnh long,Vĩnh long'),
  t('Đồng Tháp|có|nhiều sen', '', '', 'Đồng Tháp', 'đồng tháp,Đồng tháp'),
  t('Thái Nguyên|có|đồi chè', '', '', 'Thái Nguyên', 'thái nguyên,Thái nguyên'),
  t('bà|về quê|Bắc Ninh', '', '', 'Bắc Ninh', 'bắc ninh,Bắc ninh'),
  t('chú|về|Lâm Đồng', '', '', 'Lâm Đồng', 'lâm đồng,Lâm đồng'),
  t('mẹ|lên|Sơn La', '', '', 'Sơn La', 'sơn la,Sơn la'),
  t('Cà Mau|có|đầm tôm', '', '', 'Cà Mau', 'cà mau,Cà mau'),
  t('Lan Anh|đi|học', '', '', 'Lan Anh', 'lan anh,Lan anh'),
  t('Thu Hà|đọc|sách', '', '', 'Thu Hà', 'thu hà,Thu hà'),
  t('Hải Yến|tô|màu', '', '', 'Hải Yến', 'hải yến,Hải yến'),
  t('Bảo An|chơi|bóng', '', '', 'Bảo An', 'bảo an,Bảo an'),
];
