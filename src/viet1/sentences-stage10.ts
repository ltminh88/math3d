// The short ordering-card sentences of stage 10 (uô and ươ), written for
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

export const STAGE10_SENTENCES: readonly ShortSentence[] = [
  s('bé|ăn|chuối', '👶', '🍌', 'chuối', 'muối,buổi sáng'),
  s('mẹ|mua|muối', '👩', '🧂', 'muối', 'chuối,muỗi'),
  s('muỗi|đốt|bé', '🦟', '👶', 'muỗi', 'ruồi,muối'),
  s('ruồi|đậu|bánh mì', '🪰', '🍞', 'ruồi', 'muỗi,chuối'),
  s('mẹ|mua|thuốc', '👩', '💊', 'thuốc', 'chuột,cuốc'),
  s('chuột|gặm|chuối', '🐭', '🍌', 'chuột', 'thuốc,cuốc'),
  s('chuột túi|ăn|lá', '🦘', '🍃', 'chuột túi', 'chuột,túi'),
  s('bé|ăn|dưa chuột', '👶', '🥒', 'dưa chuột', 'chuột,dưa'),
  s('bé|giữ|cuộn len', '👶', '🧶', 'cuộn len', 'cuộn giấy,buồn'),
  s('bé|kéo|cuộn giấy', '👶', '🧻', 'cuộn giấy', 'cuộn len,giấy'),
  s('cô|gõ|chuông', '👩‍🏫', '🔔', 'chuông', 'chuồng,xuống'),
  s('bé|đếm|mười|ngón', '👶', '🔟', 'mười', 'mười một,cười'),
  s('bé|thè|lưỡi', '👶', '👅', 'lưỡi', 'muối,chuối'),
  s('đười ươi|leo|cây', '🦧', '🌳', 'đười ươi', 'khỉ,người'),
  s('bố|cưỡi|ngựa', '👨', '🐴', 'cưỡi', 'cười,mười'),
  s('mẹ|đi|đám cưới', '👩', '👰🤵', 'đám cưới', 'đám mây,mười'),
  s('hươu|uống|nước', '🦌', '💧', 'hươu', 'hươu cao cổ,bướm'),
  s('bé|ngắm|tượng', '👶', '🗿', 'tượng', 'gương,đường'),
  s('bé|rót|nước', '👶', '💧', 'nước', 'thước,nước mắt'),
  s('bé|giữ|thước', '👶', '📏', 'thước', 'nước,gương'),
  s('bố|sửa|vòi nước', '👨', '🚰', 'vòi nước', 'nước,thước'),
  s('bé|thích|lướt sóng', '👶', '🏄', 'lướt sóng', 'ván trượt,trường'),
  s('bé|giữ|ván trượt', '👶', '🛹', 'ván trượt', 'lướt sóng,trượt'),
  s('bướm|đậu|lá', '🦋', '🍃', 'bướm', 'ong,chim'),
  s('bé|đi|trường', '👶', '🏫', 'trường', 'giường,đường'),
  s('mẹ|soi|gương', '👩', '🪞', 'gương', 'giường,trường'),
  s('chó|gặm|xương', '🐶', '🦴', 'xương', 'xương rồng,sườn'),
  s('bé|ngắm|xương rồng', '👶', '🌵', 'xương rồng', 'xương,rồng'),
  s('ong|đậu|hướng dương', '🐝', '🌻', 'hướng dương', 'gương,dương'),
  s('mẹ|giữ|kim cương', '👩', '💎', 'kim cương', 'gương,đường'),
  s('bé|nằm|trên|giường', '👶', '🛏️', 'giường', 'trường,gương'),
  s('bố|đi|trên|đường', '👨', '🛣️', 'đường', 'trường,giường'),
];
