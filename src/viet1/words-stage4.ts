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
  w('lá khô', 'lá khô rơi', '🍃🍂', 'lá'),
  w('hồ cá', 'hồ cá trong', '🏞️🐟', 'hồ cá'),
  w('cửa nhà', 'cửa nhà mở', '🚪🏠', 'cửa nhà'),
  w('bà mẹ', 'bà mẹ thương bé', '👵👩', 'bà mẹ'),
  w('bố mẹ', 'bố mẹ đi làm', '👨👩', 'bố mẹ'),
  w('trà sữa', 'trà sữa ngọt', '🍵🥛', 'trà sữa'),
  w('mẹ bé', 'mẹ bé nấu cơm', '👩👶', 'mẹ bé'),
  w('phở bò', 'phở bò nóng', '🍲🐄', 'phở bò'),
  w('nhà lá', 'nhà lá mát', '🏠🍃', 'nhà lá'),
  w('cửa sổ', 'cửa sổ sáng', '🪟', 'cửa'),
  w('chị bé', 'chị bé học bài', '👧👶', 'chị bé'),
  w('bé nhỏ', 'bé nhỏ chơi', '👶🤏', 'bé nhỏ'),
  w('chó nhỏ', 'chó nhỏ sủa', '🐶🤏', 'chó nhỏ'),
  w('gà nhỏ', 'gà nhỏ ăn thóc', '🐔🤏', 'gà nhỏ'),
  w('mưa gió', 'mưa gió to', '🌧️🌬️', 'mưa gió'),
  w('cà chua', 'cà chua đỏ', '🍅', 'cà'),
  w('bí đỏ', 'bí đỏ nấu canh', '🎃', 'bí ngô'),
  w('phở gà', 'phở gà nóng', '🍲🐔', 'phở gà'),
  w('chả cá', 'chả cá rán', '🍥🐟', 'chả cá'),
  w('cá kho', 'cá kho ngon', '🐟🍲', 'cá'),
  w('sữa bò', 'sữa bò tươi', '🥛🐄', 'sữa bò'),
  w('sữa dê', 'sữa dê tươi', '🥛🐐', 'sữa dê'),
  w('trà đá', 'trà đá mát', '🍵🧊', 'trà đá'),
  w('cà phê', 'cà phê thơm', '☕', 'cà'),
  w('nhà ga', 'nhà ga đông', '🏠🚉', 'nhà ga'),
  w('ghế đá', 'ghế đá mát', '🪑🪨', 'ghế đá'),
  w('ba lô', 'ba lô đi học', '🎒', 'ba'),
  w('cưa gỗ', 'cưa gỗ làm bàn', '🪚🪵', 'gỗ'),
  w('lá tre', 'lá tre xanh', '🍃🎋', 'lá tre'),
  w('đỗ đỏ', 'đỗ đỏ nấu chè', '🫘🔴', 'đỗ đỏ'),
  w('quả lê', 'quả lê ngọt', '🍐', 'quả lê'),
  w('mì gà', 'mì gà nóng', '🍜🐔', 'mì gà'),
  w('bà già', 'bà già tóc bạc', '', 'bà'),
  w('bố già', 'bố già tóc bạc', '', 'bố'),
  w('mẹ già', 'mẹ già tóc bạc', '', 'mẹ'),
  w('chợ quê', 'chợ quê đông vui'),
  w('bờ đê', 'bờ đê dài'),
  w('đu đủ', 'đu đủ chín vàng'),
  w('sữa chua', 'sữa chua mát'),
  w('khế chua', 'khế chua lắm'),
];
