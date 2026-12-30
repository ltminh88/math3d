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
  s('bố|mặc|áo khoác', '👨', '🧥', 'áo khoác', 'khoá,khoai'),
  s('bé|khoác|cặp', '👶', '💼', 'khoác', 'khoá,khoai'),
  s('mẹ|khoác|vai|bé', '👩', '👶', 'khoác', 'khoá,khoai'),
  s('chị bé|khoác|áo', '👧👶', '👕', 'khoác', 'khoá,khoai'),
  s('bé|ngoắc|tay|mẹ', '👶', '👩', 'ngoắc', 'ngoặc,ngoắt'),
  s('bố|ngoắc|tay|chị', '👨', '👧👶', 'ngoắc', 'ngoặc,ngoắt'),
  s('cô|ngoắc|tay|bà', '👩‍🏫', '👵', 'ngoắc', 'ngoặc,ngoắt'),
  s('mẹ|ngoắc|tay|bé', '👩', '👶', 'ngoắc', 'ngoặc,ngoắt'),
  s('voi|huơ|tai', '🐘', '👂', 'huơ', 'thuở,hờ'),
  s('bé|huơ|tay|mẹ', '👶', '👩', 'huơ', 'thuở,hờ'),
  s('bố|huơ|tay|bé', '👨', '👶', 'huơ', 'thuở,hờ'),
  s('cô|huơ|tay|bà', '👩‍🏫', '👵', 'huơ', 'thuở,hờ'),
  s('chó|ngoạm|xương', '🐶', '🦴', 'ngoạm', 'nhoàm,ngậm'),
  s('mèo|ngoạm|chuột', '🐱', '🐭', 'ngoạm', 'nhoàm,ngậm'),
  s('khỉ|ngoạm|chuối', '🐵', '🍌', 'ngoạm', 'nhoàm,ngậm'),
  s('cá sấu|ngoạm|cá', '🐊', '🐟', 'ngoạm', 'nhoàm,ngậm'),
  s('mẹ|lập|kế hoạch', '👩', '📓', 'kế hoạch', 'thu hoạch,kế'),
  s('bố|đọc|kế hoạch', '👨', '📓', 'kế hoạch', 'thu hoạch,kế'),
  s('cô|viết|kế hoạch', '👩‍🏫', '📓', 'kế hoạch', 'thu hoạch,kế'),
  s('bà|thu hoạch|lúa', '👵', '🌾', 'thu hoạch', 'kế hoạch,thuở'),
  s('mẹ|thu hoạch|cam', '👩', '🍊', 'thu hoạch', 'kế hoạch,thuở'),
  s('bố|thu hoạch|xoài', '👨', '🥭', 'thu hoạch', 'kế hoạch,thuở'),
  s('chị|thu hoạch|dâu', '👧👶', '🍓', 'thu hoạch', 'kế hoạch,thuở'),
  s('bé|ngã|oạch|sân', '👶', '🏫', 'oạch', 'hoạch,ngoạch'),
  s('chị|ngã|oạch|đất', '👧👶', '🪨', 'oạch', 'hoạch,ngoạch'),
  s('bố|ngã|oạch|cỏ', '👨', '🌳', 'oạch', 'hoạch,ngoạch'),
  s('mẹ|ngã|oạch|thềm', '👩', '🏠', 'oạch', 'hoạch,ngoạch'),
  s('áo|rách|toạc|vai', '👕', '👶', 'toạc', 'khoác,toát'),
  s('quần|rách|toạc|gối', '👖', '👶', 'toạc', 'khoác,toát'),
  s('sách|rách|toạc|bìa', '📚', '👶', 'toạc', 'khoác,toát'),
  s('vở|rách|toạc|trang', '📓', '👶', 'toạc', 'khoác,toát'),
  s('bé|lạ|hoắc|trường', '👶', '🏫', 'hoắc', 'hoắm,khoắc'),
  s('cô|lạ|hoắc|lớp', '👩‍🏫', '🏫', 'hoắc', 'hoắm,khoắc'),
  s('mẹ|lạ|hoắc|chợ', '👩', '🏪', 'hoắc', 'hoắm,khoắc'),
  s('bố|lạ|hoắc|phố', '👨', '🏢', 'hoắc', 'hoắm,khoắc'),
  s('bé|vẽ|mỏ khoằm', '👶', '🦜', 'mỏ khoằm', 'hoắm,khoằm'),
  s('mẹ|ngắm|mỏ khoằm', '👩', '🦜', 'mỏ khoằm', 'hoắm,khoằm'),
  s('bé|đào|hố hoắm', '👶', '🪨', 'hố hoắm', 'hoắc,hố'),
  s('bố|lấp|hố hoắm', '👨', '🪨', 'hố hoắm', 'hoắc,hố'),
  s('chó|kêu|oăng oẳng', '🐶', '🔊', 'oăng oẳng', 'loằng ngoằng,oăng'),
];
