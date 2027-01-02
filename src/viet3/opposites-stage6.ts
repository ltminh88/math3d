// Stage 6, words with opposite meanings — "từ có nghĩa trái ngược nhau", as the book calls them.
// Each pair says what it is about, carries a word of nearly the same meaning for each side (the
// wrong button a child reaches for), and one sentence of its own: half leave a blank for the
// other word, half let the child tap the two words where they stand, marked [like this]. No pair
// has a second opposite a child could defend, and no word stands in two pairs.
//
// One row a pair, fields apart by |: the two words, what they are about, a near word for each
// side, where the sentence stands (family, job, city, country, other), the sentence, and for a
// blank sentence two wrong words apart by ; that fit nowhere in the blank.

export type OppositeScene = 'family' | 'job' | 'city' | 'country' | 'other';

export interface OppositePair {
  readonly a: string;
  readonly b: string;
  readonly topic: string;
  readonly nearA: string;
  readonly nearB: string;
  readonly scene: OppositeScene;
  readonly sentence: string;
  readonly wrongs?: readonly [string, string];
}

const ROWS: readonly string[] = [
  'to|nhỏ|cỡ|lớn|bé|other|[Quả dưa] này [to], còn [quả cam] kia [nhỏ].',
  'cao|thấp|cỡ|cao vút|thấp bé|country|Hàng cau thì cao, còn khóm hoa thì ___.|cao vút;hẹp',
  'dài|ngắn|cỡ|dài thượt|ngắn ngủn|other|[Cây thước] của [Nam] [dài], còn [cây bút chì] thì [ngắn].',
  'rộng|hẹp|cỡ|rộng rãi|chật|city|Phố này rộng, còn ngõ kia thì ___.|rộng rãi;thấp',
  'dày|mỏng|cỡ|dày dặn|mỏng manh|family|[Chăn] của [bà] [dày], còn [khăn] của [em] [mỏng].',
  'nặng|nhẹ|cỡ|nặng trĩu|nhẹ tênh|family|Ba lô của bố nặng, còn ba lô của em thì ___.|nặng trĩu;mỏng',
  'nhanh|chậm|cách làm|mau|chậm chạp|job|[Bác đưa thư] đi [nhanh], còn [ông] đi [chậm].',
  'cẩn thận|cẩu thả|cách làm|cẩn trọng|qua loa|job|[Bác thợ mộc] [cưa] [gỗ] [cẩn thận], không [cẩu thả] chút nào.',
  'sớm|muộn|lúc|sớm sủa|muộn màng|family|Hôm qua Nam dậy sớm, còn hôm nay thì dậy ___.|sớm sủa;nhanh',
  'ngày|đêm|lúc|ban ngày|ban đêm|job|[Ngày] bác bảo vệ [nghỉ], [đêm] bác [đi tuần] quanh [phố].',
  'đầu|cuối|lúc|đầu tiên|cuối cùng|other|Lan đứng đầu hàng, còn Hà đứng ___ hàng.|đầu tiên;giữa',
  'trước|sau|lúc|trước mặt|sau lưng|family|[Ông] đi [trước], [em] đi [sau], [mẹ] ở [giữa].',
  'nóng|lạnh|thời tiết|nóng hổi|lạnh giá|family|Trà của mẹ nóng, còn nước của em thì ___.|nóng hổi;ngọt',
  'sáng|tối|thời tiết|sáng sủa|tối om|family|[Đèn học] của [em] [sáng], còn [góc nhà] thì [tối].',
  'ướt|khô|thời tiết|ướt sũng|khô ráo|other|Áo của Nam bị ướt, còn áo của Tú vẫn ___.|ướt sũng;mới',
  'đầy|rỗng|số lượng|đầy ắp|trống|family|[Giỏ] của [mẹ] [đầy], còn [rổ] của [bà] [rỗng].',
  'nhiều|ít|số lượng|vô số|ít ỏi|city|Phố có nhiều xe, còn ngõ nhỏ có ___ xe.|vô số;đủ',
  'thêm|bớt|số lượng|thêm nữa|bớt đi|family|[Mẹ] [thêm] [rau] vào nồi, rồi [bớt] [lửa].',
  'tăng|giảm|số lượng|tăng lên|giảm xuống|city|Giá rau tăng, còn giá cá thì ___.|tăng lên;đắt',
  'trên|dưới|chỗ|phía trên|phía dưới|family|[Dép] ở [dưới] [ghế], [sách] ở [trên] [bàn].',
  'trong|ngoài|chỗ|bên trong|bên ngoài|job|Cô đứng trong lớp, còn các bạn đứng ___ sân.|bên trong;giữa',
  'gần|xa|chỗ|sát|xa xôi|country|[Nhà bà] ở [gần] [chợ], còn [nhà dì] thì ở [xa].',
  'trái|phải|chỗ|bên trái|bên phải|other|Nam giơ tay trái, còn Bình giơ tay ___.|bên trái;cao',
  'lên|xuống|chỗ|đi lên|đi xuống|job|[Bác thợ] [lên] [mái nhà] lợp ngói, rồi [xuống] [sân] nghỉ.',
  'vào|ra|chỗ|bước vào|đi ra|other|Nam vào lớp, còn Tú thì ___ sân.|bước vào;quét',
  'chăm chỉ|lười biếng|tính nết|siêng năng|lười nhác|country|[Kiến] [chăm chỉ] tha [mồi], còn [ve] thì [lười biếng].',
  'ngoan|hư|tính nết|dễ bảo|bướng bỉnh|family|Chú cún thì ngoan, còn chú mèo thì ___.|dễ bảo;lười',
  'hiền|dữ|tính nết|hiền hoà|dữ tợn|country|[Cún con] nhà em [hiền], còn [con ngỗng] kia thì [dữ].',
  'dũng cảm|nhút nhát|tính nết|gan dạ|rụt rè|other|Nhím con dũng cảm, còn thỏ con thì ___.|gan dạ;chăm chỉ',
  'tiết kiệm|lãng phí|tính nết|dành dụm|phung phí|family|Mẹ dặn em tiết kiệm nước, không được ___.|dành dụm;quên',
  'vui|buồn|trạng thái|vui vẻ|buồn bã|other|[Em] [buồn] vì [trời] mưa, rồi lại [vui] khi thấy [cầu vồng].',
  'khoẻ|yếu|trạng thái|khoẻ mạnh|yếu ớt|other|Chú voi thì khoẻ, còn chú chuột thì ___.|khoẻ mạnh;nhanh',
  'no|đói|trạng thái|no nê|đói bụng|family|[Mèo mướp] đã [no], còn [mèo vàng] vẫn [đói].',
  'bận|rỗi|trạng thái|bận rộn|rảnh rỗi|family|Mẹ bận buổi sáng, còn buổi chiều thì ___.|bận rộn;vui',
  'già|trẻ|trạng thái|già nua|trẻ trung|family|[Ông nội] đã [già], còn [chú út] vẫn [trẻ].',
  'vội vàng|thong thả|trạng thái|vội vã|chậm rãi|family|Mẹ vội vàng ra bến xe, còn ông thì ___.|vội vã;vui vẻ',
  'mở|đóng|việc làm|mở toang|khép|family|Mẹ mở cửa sổ, còn bố thì ___ cửa ra vào.|mở toang;lau',
  'mua|bán|việc làm|mua sắm|bán hàng|city|[Bà] [bán] [hoa] ở chợ, [mẹ] [mua] [rau].',
  'cho|nhận|việc làm|tặng|lấy|family|Bà cho em quyển sách, em ___ bằng hai tay.|tặng;cầm',
  'hỏi|đáp|việc làm|hỏi han|trả lời|job|[Cô giáo] [hỏi] [bài], [Lan] [đáp] [rõ ràng].',
  'cười|khóc|việc làm|cười tươi|khóc nhè|family|Bé cười khi thấy mẹ, nhưng lại ___ khi bị ngã.|cười tươi;ngồi',
  'ngủ|thức|việc làm|chợp mắt|thức dậy|family|[Mẹ] còn [thức] may [áo], [bé] đã [ngủ] trong [nôi].',
  'mới|cũ|chất lượng|mới tinh|cũ kĩ|other|Quyển sách này còn mới, quyển kia thì ___.|mới tinh;mỏng',
  'cứng|mềm|chất lượng|cứng ngắc|mềm mại|family|[Cái gối] của [em] [mềm], còn [ghế gỗ] thì [cứng].',
  'sạch|bẩn|chất lượng|sạch sẽ|bẩn thỉu|family|Áo em sạch, còn áo anh thì ___.|sạch sẽ;mới',
  'đẹp|xấu|chất lượng|xinh|xấu xí|job|[Chữ] của [cô giáo] [đẹp], chữ của [em] còn [xấu].',
  'dễ|khó|chất lượng|dễ dàng|khó khăn|other|Bài này dễ, còn bài kia thì ___.|dễ dàng;dài',
  'thơm|hôi|chất lượng|thơm tho|hôi hám|country|[Hoa bưởi] thì [thơm], còn [rác] để lâu thì [hôi].',
];

/** Pairs a child could cross, named by their first words: "nhanh" also has "thong thả" for its
    reverse. Two such pairs never share a board, nor lend each other a wrong button. */
export const CROSSED: readonly (readonly [string, string])[] = [
  ['to', 'rộng'],
  ['cao', 'trên'],
  ['nhanh', 'vội vàng'],
  ['nhanh', 'sớm'],
  ['sớm', 'trước'],
  ['sáng', 'ngày'],
  ['sáng', 'sớm'],
  ['đầu', 'trước'],
  ['đầy', 'nhiều'],
  ['đầy', 'no'],
  ['thêm', 'tăng'],
  ['lên', 'tăng'],
  ['lên', 'trên'],
  ['vào', 'trong'],
  ['ngoan', 'hiền'],
  ['khoẻ', 'già'],
  ['vui', 'cười'],
  ['bận', 'vội vàng'],
  ['sạch', 'thơm'],
];

export const OPPOSITES: readonly OppositePair[] = ROWS.map((row) => {
  const [a, b, topic, nearA, nearB, scene, sentence, wrongs] = row.split('|') as [
    string,
    string,
    string,
    string,
    string,
    OppositeScene,
    string,
    string?,
  ];
  return {
    a,
    b,
    topic,
    nearA,
    nearB,
    scene,
    sentence,
    ...(wrongs ? { wrongs: wrongs.split(';') as [string, string] } : {}),
  };
});

/** The sentence as a child reads it, the blank still blank. */
export const plainOppositeSentence = (sentence: string): string => sentence.replace(/[[\]]/g, '');

/** The words a child may tap, in the order they stand. */
export const tappableWords = (sentence: string): string[] =>
  [...sentence.matchAll(/\[([^\]]+)\]/g)].map((match) => match[1] as string);

/** The sentence in pieces for tapping in place, as stage 2 writes them. */
export function oppositeSentencePieces(sentence: string): readonly (string | number)[] {
  const pieces: (string | number)[] = [];
  let at = 0;
  let place = 0;
  for (const match of sentence.matchAll(/\[([^\]]+)\]/g)) {
    const start = match.index as number;
    if (start > at) pieces.push(sentence.slice(at, start));
    pieces.push(place);
    place += 1;
    at = start + match[0].length;
  }
  if (at < sentence.length) pieces.push(sentence.slice(at));
  return pieces;
}
