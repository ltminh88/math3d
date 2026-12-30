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
  s('muỗi|đốt|tay', '🦟', '✋', 'muỗi', 'muối,chuối'),
  s('ruồi|đậu|bánh mì', '🪰', '🍞', 'ruồi', 'chuối,chuột'),
  s('mẹ|mua|thuốc', '👩', '💊', 'thuốc', 'chuột,cuốc'),
  s('chuột|gặm|chuối', '🐭', '🍌', 'chuột', 'thuốc,cuốc'),
  s('chuột túi|ăn|lá', '🦘', '🍃', 'chuột túi', 'đười ươi,hươu cao cổ'),
  s('bé|ăn|dưa chuột', '👶', '🥒', 'dưa chuột', 'dưa hấu,buổi trưa'),
  s('mèo|vờn|cuộn len', '🐱', '🧶', 'cuộn len', 'cuộn giấy,cái chuông'),
  s('bé|kéo|cuộn giấy', '👶', '🧻', 'cuộn giấy', 'cuộn len,cái chuông'),
  s('cô|rung|chuông', '👩‍🏫', '🔔', 'chuông', 'xuống,muống'),
  s('bé|đếm|mười|ngón', '👶', '🔟', 'mười', 'mười một,cười'),
  s('bé|thè|lưỡi', '👶', '👅', 'lưỡi', 'muối,chuối'),
  s('đười ươi|leo|cây', '🦧', '🌳', 'đười ươi', 'hươu cao cổ,chuột túi'),
  s('bố|cưỡi|ngựa', '👨', '🐴', 'cưỡi', 'cười,mười'),
  s('mẹ|đi|đám cưới', '👩', '👰🤵', 'đám cưới', 'đám mây,lướt sóng'),
  s('hươu|uống|nước', '🦌', '💧', 'uống', 'xuống,muống'),
  s('bé|ngắm|tượng', '👶', '🗿', 'tượng', 'gương,đường'),
  s('bé|rót|nước', '👶', '💧', 'nước', 'thước,lược'),
  s('bé|mượn|thước', '👶', '📏', 'thước', 'nước,gương'),
  s('bố|sửa|vòi nước', '👨', '🚰', 'vòi nước', 'ván trượt,cái thước'),
  s('bé|thích|lướt sóng', '👶', '🏄', 'lướt sóng', 'ván trượt,đám cưới'),
  s('bé|chơi|ván trượt', '👶', '🛹', 'ván trượt', 'lướt sóng,cầu trượt'),
  s('bướm|đậu|lá', '🦋', '🍃', 'bướm', 'ong,chim'),
  s('bé|đến|trường', '👶', '🏫', 'trường', 'giường,đường'),
  s('mẹ|soi|gương', '👩', '🪞', 'gương', 'giường,trường'),
  s('chó|gặm|xương', '🐶', '🦴', 'xương', 'gương,giường'),
  s('bé|ngắm|xương rồng', '👶', '🌵', 'xương rồng', 'hướng dương,kim cương'),
  s('ong|đậu|hướng dương', '🐝', '🌻', 'hướng dương', 'xương rồng,kim cương'),
  s('mẹ|ngắm|kim cương', '👩', '💎', 'kim cương', 'xương rồng,vòi nước'),
  s('mẹ|dọn|giường', '👩', '🛏️', 'giường', 'trường,gương'),
  s('bố|qua|đường', '👨', '🛣️', 'đường', 'trường,giường'),
];
