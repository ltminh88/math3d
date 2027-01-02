// The sentences of stage 2. Each word that names, does or describes something is marked with its
// kind: {thing}, [action], (quality). The words left plain only hold a sentence together.
import type { WordKind } from './words-stage2';

/** One word of each kind, in changing places: a child who taps by place alone is often wrong. */
export const ONE_OF_EACH: readonly string[] = [
  '(Nhanh) thật, {ngựa} đang [phi]!',
  '[Thổi] (nhè nhẹ) thôi nhé, {gió}!',
  '[Bơi] (chầm chậm) nhé, {vịt con}!',
  '(Trong trẻo) thật, {hoạ mi} đang [hót]!',
  '(Hiền hậu) thật, {bà ngoại} đang [cười]!',
  '{Cô giáo} [nói] rất (dịu dàng).',
  '[Lắng nghe] (chăm chú) nhé, {học trò}!',
  '{Cánh diều} [bay] (cao vút).',
  '{Đoàn tàu} [chạy] (êm ru).',
  '{Bánh xe} [lăn] (đều đều).',
  '{Chú thỏ} (nhút nhát) đang [chạy trốn].',
  '{Bầy ong} (chăm chỉ) đang [làm việc].',
  '{Dòng suối} (trong vắt) [chảy] mãi.',
  '{Chiếc lá} (vàng) [rơi] xuống.',
  '{Chú voi} (to lớn) đang [tắm].',
  '{Cậu bé} (lễ phép) [cúi chào].',
  '{Chú rùa} (chậm chạp) [đi] về.',
  '{Chú hề} (vui nhộn) đang [nhảy múa].',
  '[Bay] (cao) lên nào, {diều} ơi!',
  '[Chạy] (nhanh) lên, {các bạn} ơi!',
  '[Hát] (to) lên nhé, {cả lớp}!',
  '[Đi] (khẽ) thôi nhé, {mèo con}!',
  '[Lăn] (nhẹ) thôi, {bóng} ơi!',
  '[Viết] (cẩn thận) nhé, {em trai}!',
];

/** Two words of a kind, and no third one of it, among four to six to choose from. */
export const TWO_OF_A_KIND: readonly string[] = [
  '{Mẹ} [nấu] {cơm}, {bố} [rửa] {rau}.',
  '{Ông} [tưới] {cây}, {bà} [quét] {sân}.',
  '{Thỏ} [nhảy] trên {cỏ}, {sóc} [leo] lên {cây}.',
  '{Chị} [gấp] {quần áo}, {em} [cất] {đồ chơi}.',
  '{Cô giáo} [giảng] {bài}, {cả lớp} [lắng nghe].',
  '{Cậu bé} [ném] {bóng}, {chú chó} [chạy] theo.',
  '{Bé gái} vừa [hát] vừa [múa] rất (dẻo).',
  '{Mưa} [rơi], {gió} [thổi].',
  '{Trời} (xanh), {nắng} (vàng).',
  '{Mẹ} [mua] {quả dưa} (to) và (ngọt).',
  '{Bà} [đan] {chiếc khăn} (dài) và (ấm).',
  '{Ông} [trồng] {hàng cây} (cao) và (thẳng).',
  '{Chú mèo} có {bộ lông} (trắng) và (mượt).',
  '{Em} [đi] trên {con đường} (nhỏ) và (quanh co).',
  '{Cô} [khen] {bạn Hà} (chăm chỉ) và (thật thà).',
  '{Hai chị em} [dọn] {căn phòng} (nhỏ) thật (sạch sẽ).',
  '{Bé} [ôm] {gấu bông} (mềm mại).',
  '{Con sóc} (nhỏ) [ôm] {hạt dẻ}.',
  '{Cô y tá} (ân cần) [chăm sóc] {em bé}.',
  '{Chú ong} (chăm chỉ) [hút] {mật}.',
  '{Ông nội} (cẩn thận) [sửa] {xe đạp}.',
  '{Đàn cá} (nhỏ) [bơi] quanh {thuyền}.',
  '{Bạn Tú} (khéo léo) [gấp] {thuyền giấy}.',
  '{Gà mái} [ấp] {trứng} rất (khéo).',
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
