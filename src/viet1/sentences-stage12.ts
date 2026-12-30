// The short ordering-card sentences of stage 12 (the hard rhymes), written for
// this game: three or four syllables, one word a card, two table pictures that fit
// this sentence and no other, the asked card carrying a rhyme new to the stage, and
// two wrong words close in sound with which the sentence no longer fits the pictures.
// Only one order makes sense; lower case, no full stop.
import type { ShortSentence } from './short-sentence';

const s = (
  cards: string,
  first: string,
  second: string,
  asked: string,
  wrong: string,
): ShortSentence => ({
  cards: cards.split('|'),
  pictures: [first, second],
  asked,
  wrong: wrong.split(',') as [string, string],
});

export const STAGE12_SENTENCES: readonly ShortSentence[] = [
  s('bố|mặc|áo khoác', '👨', '🧥', 'áo khoác', 'áo hoa,áo dài'),
  s('bé|khoác|ba lô', '👶', '🎒', 'khoác', 'khoá,khoai'),
  s('bé|ôm|gấu bông', '👶', '🧸', 'gấu bông', 'gấu trúc,bông hoa'),
  s('chó|ngậm|gấu bông', '🐶', '🧸', 'gấu bông', 'gấu trúc,bông hoa'),
  s('chó|ngoạm|xương', '🐶', '🦴', 'ngoạm', 'ngoan,ngoài'),
  s('mèo|ngoạm|cá', '🐱', '🐟', 'ngoạm', 'ngoan,ngoài'),
  s('hải cẩu|ăn|cá', '🦭', '🐟', 'hải cẩu', 'lạc đà,đại bàng'),
  s('đại bàng|bắt|cá', '🦅', '🐟', 'đại bàng', 'hải cẩu,cái bảng'),
  s('mèo|rình|chuột', '🐱', '🐭', 'rình', 'xinh,kính'),
  s('mẹ|thu hoạch|cam', '👩', '🍊', 'thu hoạch', 'kế hoạch,hoạ sĩ'),
  s('bà|thu hoạch|lúa', '👵', '🌾', 'thu hoạch', 'kế hoạch,hoạ sĩ'),
  s('nông dân|gặt|lúa', '👨‍🌾', '🌾', 'nông dân', 'phi công,cảnh sát'),
  s('nông dân|trồng|khoai', '👨‍🌾', '🥔', 'trồng', 'trống,tròn'),
  s('mẹ|luộc|khoai', '👩', '🥔', 'luộc', 'thuộc,cuộc'),
  s('bố|lái|máy kéo', '👨', '🚜', 'máy kéo', 'máy ảnh,cái kéo'),
  s('bố|lái|trực thăng', '👨', '🚁', 'trực thăng', 'cầu thang,mặt trăng'),
  s('đầu bếp|nấu|mì', '👨‍🍳', '🍜', 'đầu bếp', 'cảnh sát,phi công'),
  s('đầu bếp|nướng|bánh', '👨‍🍳', '🍞', 'nướng', 'nước,mượn'),
  s('cá heo|ở|biển', '🐬', '🌊', 'cá heo', 'con heo,cá vàng'),
  s('hải cẩu|ra|biển', '🦭', '🌊', 'biển', 'biến,kiến'),
  s('bạch tuộc|bắt|cua', '🐙', '🦀', 'bạch tuộc', 'hải cẩu,đại bàng'),
  s('bà|mua|cua', '👵', '🦀', 'cua', 'của,cưa'),
  s('dơi|ăn|xoài', '🦇', '🥭', 'dơi', 'dê,voi'),
  s('khỉ|hái|xoài', '🐵', '🥭', 'hái', 'hải,hai'),
  s('khỉ|bóc|chuối', '🐵', '🍌', 'bóc', 'bọc,góc'),
  s('voi|hái|chuối', '🐘', '🍌', 'voi', 'vòi,vui'),
  s('voi|kéo|gỗ', '🐘', '🪵', 'kéo', 'kẹo,khéo'),
  s('bố|cưa|gỗ', '👨', '🪵', 'cưa', 'cửa,của'),
  s('ngựa vằn|ăn|lá', '🦓', '🍃', 'ngựa vằn', 'sư tử,lạc đà'),
  s('dê|gặm|lá', '🐐', '🍃', 'gặm', 'gặp,nằm'),
  s('gấu|ăn|mật ong', '🐻', '🍯', 'mật ong', 'hành tây,kẹo mút'),
  s('bé|thích|mật ong', '👶', '🍯', 'mật ong', 'quả bóng,đồng hồ'),
  s('mẹ|thái|hành tây', '👩', '🧅', 'hành tây', 'khoai tây,cà chua'),
  s('bố|bóc|tỏi', '👨', '🧄', 'tỏi', 'tai,túi'),
  s('bé|chơi|cầu lông', '👶', '🏸', 'cầu lông', 'bóng bàn,cầu trượt'),
  s('bố|đánh|bóng bàn', '👨', '🏓', 'bóng bàn', 'bóng rổ,cầu lông'),
  s('bà|xem|bản đồ', '👵', '🗺️', 'bản đồ', 'đồ chơi,đồng hồ'),
  s('bé|vẽ|lâu đài', '👶', '🏰', 'lâu đài', 'bệnh viện,siêu thị'),
  s('bà|đến|bệnh viện', '👵', '🏥', 'bệnh viện', 'công viên,sân bay'),
  s('mẹ|mua|bàn chải', '👩', '🪥', 'bàn chải', 'bàn học,bàn chân'),
];
