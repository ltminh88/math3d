// Words of stage 4 written for this game: everyday words a six-year-old says or hears, each
// with a phrase it lives in. A pictured word carries the picture a child sees; `alsoCalled`
// names other words that same picture can be called, which must never stand in one question
// with it. No word is taken from a book, and no word is a person's name.
import type { VietWord } from './words-types';

const w = (word: string, phrase: string, picture = '', alsoCalled = ''): VietWord => ({
  word,
  phrase,
  ...(picture ? { picture } : {}),
  ...(alsoCalled ? { alsoCalled: alsoCalled.split(' ') } : {}),
});

export const STAGE4_WORDS: readonly VietWord[] = [
  w('lá khô', 'lá khô rơi', '🍂', 'lá'),
  w('cà chua', 'cà chua đỏ', '🍅', 'cà quả'),
  w('cửa sổ', 'cửa sổ sáng', '🪟', 'cửa'),
  w('cà phê', 'cà phê thơm', '☕', 'cà'),
  w('ba lô', 'ba lô đi học', '🎒', 'ba'),
  w('bí đỏ', 'bí đỏ nấu canh', '🎃', 'bí'),
  w('sư tử', 'sư tử gầm', '🦁'),
  w('hà mã', 'hà mã dưới nước', '🦛'),
  w('ô tô', 'ô tô chạy', '🚙', 'xe'),
  w('ca sĩ', 'ca sĩ hát', '🧑‍🎤', 'cô'),
  w('đi bộ', 'đi bộ đến trường', '🚶', 'đi'),
  w('vỏ sò', 'vỏ sò trắng', '🐚', 'sò'),
  w('chú hề', 'chú hề cười', '🤡', 'hề chú'),
  w('nhà ga', 'nhà ga đông', '🚉', 'nhà ga'),
  w('trà sữa', 'trà sữa ngọt', '🧋', 'trà sữa'),
  w('y tá', 'y tá khám bệnh', '👩‍⚕️'),
  w('sữa chua', 'sữa chua mát', '', 'sữa'),
  w('hồ cá', 'hồ cá trong', '🏞️🐟', 'hồ cá'),
  w('cửa nhà', 'cửa nhà mở', '🚪🏠', 'cửa nhà'),
  w('bố mẹ', 'bố mẹ đi làm', '👨👩', 'bố mẹ ba má'),
  w('mẹ bé', 'mẹ bé nấu cơm', '👩👶', 'mẹ bé má mợ trẻ'),
  w('chị bé', 'chị bé học bài', '👧👶', 'chị bé'),
  w('phở bò', 'phở bò nóng', '🍲🐄', 'phở bò'),
  w('phở gà', 'phở gà nóng', '🍲🐔', 'phở gà'),
  w('mì gà', 'mì gà nóng', '🍜🐔', 'mì gà'),
  w('nhà lá', 'nhà lá mát', '🏠🍃', 'nhà lá'),
  w('nhà gỗ', 'nhà gỗ ấm', '🏠🪵', 'nhà gỗ'),
  w('ghế gỗ', 'ghế gỗ chắc', '🪑🪵', 'ghế gỗ'),
  w('ghế đá', 'ghế đá mát', '🪑🪨', 'ghế đá'),
  w('cưa gỗ', 'cưa gỗ làm bàn', '🪚🪵', 'cưa gỗ'),
  w('cá kho', 'cá kho ngon', '🐟🍲', 'cá'),
  w('sữa bò', 'sữa bò tươi', '🥛🐄', 'sữa bò'),
  w('sữa dê', 'sữa dê tươi', '🥛🐐', 'sữa dê'),
  w('trà đá', 'trà đá mát', '🍵🧊', 'trà đá'),
  w('giỏ nho', 'giỏ nho tím', '🧺🍇', 'giỏ nho'),
  w('mưa gió', 'mưa gió to', '🌧️🌬️', 'mưa gió'),
  w('chợ quê', 'chợ quê đông vui'),
  w('bờ đê', 'bờ đê dài'),
  w('đu đủ', 'đu đủ chín vàng'),
  w('khế chua', 'khế chua lắm'),
];
