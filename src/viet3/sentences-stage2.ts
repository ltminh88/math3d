// The sentences of stage 2. Each word that names, does or describes something is marked with its
// kind: {thing}, [action], (quality). The words left plain only hold a sentence together.
import type { WordKind } from './words-stage2';

/** One word of each kind, every order of the three kinds four times: no place gives a kind away. */
export const ONE_OF_EACH: readonly string[] = [
  '{Cô giáo} [nói] rất (dịu dàng).',
  '{Cánh diều} [bay] (cao vút).',
  '{Đoàn tàu} [chạy] (êm ru).',
  '{Bánh xe} [lăn] (đều đều).',
  '{Chú thỏ} (nhút nhát) đang [chạy trốn].',
  '{Dòng suối} (trong vắt) [chảy] mãi.',
  '{Chiếc lá} (vàng) [rơi] xuống.',
  '{Chú rùa} (chậm chạp) [đi] về.',
  '[Chạy] (nhanh) lên, {các bạn} ơi!',
  '[Hát] (to) lên nhé, {cả lớp}!',
  '[Đi] (khẽ) thôi nhé, {mèo con}!',
  '[Viết] (cẩn thận) nhé, {em trai}!',
  '[Xếp] {sách vở} (gọn gàng) nhé!',
  '[Đọc] {bài} (chậm rãi) nhé!',
  '[Giữ] {bóng} (chặt) nhé!',
  '[Quét] {sân} (sạch) nhé!',
  '(Khẽ) thôi, {em bé} đang [ngủ].',
  '(Chậm) thôi, {xe đạp} đang [đi].',
  '(Ngoan) nhé, {bé} đang [chơi].',
  '(Nhanh) lên nào, {ngựa} [phi]!',
  '(Ngăn nắp) [xếp] {quần áo} nhé!',
  '(Cẩn thận) [cầm] {cốc} nhé!',
  '(Chăm chú) [nghe] {bài} nhé!',
  '(Nhẹ nhàng) [đặt] {sách} xuống nhé!',
];

/** Two words of a kind, and no third one of it, among four to six to choose from, the pair
 * standing in changing places for every kind. */
export const TWO_OF_A_KIND: readonly string[] = [
  '{Mẹ} [nấu] {cơm}, {bố} [rửa] {rau}.',
  '[Tưới] {cây} và [quét] {sân} nhé!',
  '{Trời} (xanh), {nắng} (vàng).',
  '{Chú mèo} có {bộ lông} (trắng) và (mượt).',
  '[Xếp] (gọn gàng) {sách} và {vở} nhé!',
  '{Bé} [ôm] (chặt) {gấu bông}.',
  '(Khẽ) [đi] và (nhẹ) [nói] nhé!',
  '[Mua] {quả dưa} (to) và (ngọt) nhé!',
  '{Bé gái} vừa [hát] vừa [múa] rất (dẻo).',
  '[Đọc] {sách} và [kể] {truyện} nhé!',
  '{Cô giáo} [giảng] {bài}, {cả lớp} [lắng nghe].',
  '{Quả cam} (to) và {quả quýt} (nhỏ) [lăn] xuống.',
  '(Chậm rãi) [đọc] và (cẩn thận) [viết] nhé!',
  '[Trồng] {hàng cây} (cao) và (thẳng) nhé!',
  '[Giữ] {bóng} (chặt) và [chạy] (nhanh) nhé!',
  '{Con sóc} (nhỏ) [ôm] {hạt dẻ}.',
  '{Mưa} [rơi], {gió} [thổi].',
  '(Gọn gàng) [xếp] {sách vở} và (sạch sẽ) [quét] {sân} nhé!',
  '{Bà} [đan] {chiếc khăn} (dài) và (ấm).',
  '[Hát] (to) và [múa] (dẻo) nhé, {cả lớp}!',
  '[Đi] trên {con đường} (nhỏ) và (quanh co) nhé!',
  '{Cậu bé} [ném] {bóng}, {chú chó} [chạy] theo.',
  '(Nhanh) lên, {em} [cầm] {bóng} nhé!',
  '[Dọn] {căn phòng} (nhỏ) thật (sạch sẽ) nhé!',
];

export interface MarkedWord {
  readonly text: string;
  readonly kind: WordKind;
}

const MARKS = /\{([^}]+)\}|\[([^\]]+)\]|\(([^)]+)\)/g;

/** The sentence as a child reads it. */
export const plainSentence = (marked: string): string => marked.replace(/[{}[\]()]/g, '');

/** Its marked words, in the order they stand. */
export const markedWords = (marked: string): MarkedWord[] =>
  [...marked.matchAll(MARKS)].map(([, thing, action, quality]) =>
    thing
      ? { text: thing, kind: 'thing' }
      : action
        ? { text: action, kind: 'action' }
        : { text: quality as string, kind: 'quality' },
  );

/** The sentence in pieces for tapping in place: plain text as written, and the place of each
 * marked word among the marked words where it stands. Joined with those words, it is the
 * sentence exactly. */
export function sentencePieces(marked: string): readonly (string | number)[] {
  const pieces: (string | number)[] = [];
  let at = 0;
  let place = 0;
  for (const match of marked.matchAll(MARKS)) {
    const start = match.index as number;
    if (start > at) pieces.push(marked.slice(at, start));
    pieces.push(place);
    place += 1;
    at = start + match[0].length;
  }
  if (at < marked.length) pieces.push(marked.slice(at));
  return pieces;
}
