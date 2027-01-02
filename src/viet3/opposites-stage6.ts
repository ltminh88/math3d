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
  'to|nhỏ|cỡ|lớn|bé|other|[Quả bóng] này [to], còn [quả cam] kia [nhỏ].',
  'cao|thấp|cỡ|cao lớn|thấp bé|family|Bố cao, còn em thì ___.|cao lớn;dài',
  'dài|ngắn|cỡ|dài dằng|ngắn ngủn|country|Đường ra đồng [ngắn], còn đường về làng [dài], [mẹ] đi [bộ].',
  'rộng|hẹp|cỡ|rộng rãi|chật|city|Phố này rộng, còn ngõ kia thì ___.|rộng rãi;cao',
  'dày|mỏng|cỡ|dày dặn|mỏng manh|family|[Chăn] của [bà] [dày], còn [khăn] của [em] [mỏng].',
  'sâu|cạn|cỡ|sâu thẳm|cạn khô|country|Giếng làng sâu, còn ao nhà thì ___.|sâu thẳm;cao',
  'nhanh|chậm|tốc độ|mau|chậm chạp|job|[Bác đưa thư] đi [nhanh], còn [ông] đi [chậm].',
  'vội vàng|thong thả|tốc độ|vội vã|chậm rãi|family|Mẹ vội vàng ra chợ, còn bà thì ___.|vội vã;sớm',
  'sớm|muộn|lúc|sớm sủa|muộn màng|job|Cô giáo đến sớm, còn bác bảo vệ đến ___.|sớm sủa;xa',
  'ngày|đêm|lúc|ban ngày|ban đêm|family|[Đêm] [mẹ] về [nhà], [ngày] mẹ đi [chợ].',
  'đầu|cuối|lúc|đầu tiên|cuối cùng|other|Lan đứng đầu hàng, còn Hà đứng ___ hàng.|đầu tiên;trên',
  'trước|sau|lúc|trước mặt|sau lưng|family|[Ông] đi [trước], [em] đi [sau], [mẹ] ở [giữa].',
  'nóng|lạnh|thời tiết|ấm|mát|family|Trà của mẹ nóng, còn nước của em thì ___.|ấm;cay',
  'sáng|tối|thời tiết|sáng tỏ|tối om|city|[Ngõ] nhỏ [tối], còn [đèn] phố [sáng].',
  'ướt|khô|thời tiết|ẩm|khô ráo|country|Ruộng vừa mưa nên ướt, còn sân nhà thì ___.|ẩm;cao',
  'đầy|rỗng|số lượng|tràn|trống|family|[Giỏ] của [mẹ] [đầy], còn [rổ] của [bà] [rỗng].',
  'nhiều|ít|số lượng|dồi dào|ít ỏi|city|Phố có nhiều xe, còn ngõ nhỏ có ___ xe.|dồi dào;to',
  'thêm|bớt|số lượng|thêm nữa|bớt đi|family|[Mẹ] [thêm] [cơm] cho em, rồi [bớt] muối trong canh.',
  'tăng|giảm|số lượng|tăng lên|giảm xuống|city|Giá rau tăng, còn giá cá thì ___.|tăng lên;xa',
  'trên|dưới|chỗ|phía trên|phía dưới|family|[Dép] ở [dưới] [ghế], [sách] ở [trên] [bàn].',
  'trong|ngoài|chỗ|bên trong|bên ngoài|family|Mèo ở trong nhà, còn chó ở ___ nhà.|bên trong;sớm',
  'gần|xa|chỗ|sát|xa xôi|country|Nhà bà ở [gần] [chợ], nhà dì ở [xa] [trường].',
  'trái|phải|chỗ|bên trái|bên phải|other|Nam giơ tay trái, còn Bình giơ tay ___.|bên trái;trên',
  'lên|xuống|chỗ|đi lên|đi xuống|job|[Thợ xây] [lên] [thang], rồi [xuống] [sân].',
  'vào|ra|chỗ|đi vào|đi ra|city|Xe vào phố, còn xe kia ___ phố.|đi vào;sớm',
  'chăm chỉ|lười biếng|tính nết|siêng năng|lười nhác|family|[Chị] [chăm chỉ] [học] bài, [em] không [lười biếng].',
  'ngoan|hư|tính nết|vâng lời|bướng bỉnh|family|Em bé ngoan, còn cậu bé kia thì ___.|vâng lời;xa',
  'hiền|dữ|tính nết|hiền hòa|dữ tợn|family|[Bà] [hiền] và [thương] [cháu], [chó] nhà bên [dữ].',
  'dũng cảm|nhút nhát|tính nết|gan dạ|rụt rè|job|Chú cứu hỏa dũng cảm, cậu bé đứng ngoài vì ___.|gan dạ;khỏe mạnh',
  'cẩn thận|cẩu thả|tính nết|cẩn trọng|lơ đãng|job|[Bác sĩ] [cẩn thận] [khám] bệnh, [anh] không [cẩu thả].',
  'tiết kiệm|lãng phí|tính nết|dè sẻn|phung phí|family|Mẹ tiết kiệm điện, còn anh thì ___ điện.|dè sẻn;nhanh',
  'vui|buồn|trạng thái|vui vẻ|buồn bã|family|[Bà] [buồn] khi [em] đi, [mẹ] [vui] khi em về.',
  'khỏe|yếu|trạng thái|khỏe mạnh|yếu ớt|family|Anh khỏe, còn em bé thì ___.|khỏe mạnh;xa',
  'no|đói|trạng thái|no nê|đói bụng|family|[Em] ăn [no] rồi, [anh] vẫn [đói].',
  'bận|rỗi|trạng thái|bận rộn|rảnh rỗi|family|Mẹ bận buổi sáng, buổi chiều mẹ ___.|bận rộn;sớm',
  'già|trẻ|trạng thái|già nua|trẻ trung|family|[Ông] đã [già], [cháu] còn [trẻ].',
  'mở|đóng|việc làm|bật|tắt|family|Mẹ mở cửa sổ, còn bố ___ cửa ra vào.|bật;nhanh',
  'mua|bán|việc làm|mua sắm|bán hàng|city|[Bà] [bán] [hoa] ở chợ, [mẹ] [mua] [rau].',
  'cho|nhận|việc làm|tặng|lấy|family|Bà cho em sách, em ___ sách từ bà.|tặng;nhanh',
  'hỏi|đáp|việc làm|hỏi han|trả lời|job|[Cô giáo] [hỏi] [bài], [Lan] [đáp] [rõ ràng].',
  'cười|khóc|việc làm|cười tươi|khóc nhè|family|Em cười khi gặp mẹ, còn bé kia ___ khi ngã.|cười tươi;nhanh',
  'ngủ|thức|việc làm|chợp mắt|thức dậy|family|[Mẹ] [thức] bên [bàn], [bé] [ngủ] trong [nôi].',
  'mới|cũ|chất lượng|mới tinh|cũ kĩ|city|Phố có nhà mới, còn làng bên có nhà ___.|mới tinh;nhanh',
  'cứng|mềm|chất lượng|rắn|mềm mại|country|[Cát] ở [bờ] [mềm], [đá] ở [suối] [cứng].',
  'sạch|bẩn|chất lượng|sạch sẽ|bẩn thỉu|family|Áo em sạch, còn áo anh thì ___.|sạch sẽ;cao',
  'đẹp|xấu|chất lượng|xinh|xấu xí|city|[Phố] [đẹp] với [hoa], [ngõ] [xấu] vì [rác].',
  'dễ|khó|chất lượng|dễ dàng|khó khăn|job|Bài này dễ, còn bài kia thì ___.|dễ dàng;xa',
  'thơm|hôi|chất lượng|thơm tho|nặng mùi|country|[Hoa] [bưởi] [thơm], [rác] để lâu [hôi].',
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
