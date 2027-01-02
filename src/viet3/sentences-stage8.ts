// The sentences of stage 8, written for this game. A question asks for something not yet
// known, never for a favour; an imperative asks, tells or advises, with a word that says so;
// an exclamation bursts out glad, surprised or sorry. The imperative and the exclamation both
// end with "!", so the child reads what the sentence does, not only its mark. The mark itself
// is left out here and put back by the forms.

export type PurposeKind = 'question' | 'imperative' | 'exclamatory';

export interface PurposeSentence {
  readonly kind: PurposeKind;
  readonly text: string;
}

const of =
  (kind: PurposeKind) =>
  (text: string): PurposeSentence => ({ kind, text });

const QUESTIONS = [
  'Bạn để quyển vở ở đâu',
  'Hôm nay lớp mình học bài gì',
  'Ai tưới cây ở góc lớp sáng nay',
  'Bao giờ xe buýt tới bến này',
  'Vì sao sân trường còn ướt',
  'Quyển truyện này là của ai',
  'Bạn đã ăn sáng chưa',
  'Mấy giờ thư viện mở cửa',
  'Con mèo nhà bạn tên là gì',
  'Chiếc cặp màu xanh của ai thế',
  'Khi nào lớp mình trồng cây',
  'Bạn thích ăn quả nào nhất',
  'Ở chợ có bán hoa cúc không',
  'Làm sao để gấp thuyền giấy',
  'Trong cặp bạn có mấy quyển vở',
  'Bạn đi học bằng xe gì',
].map(of('question'));

const IMPERATIVES = [
  'Hãy xếp sách vở vào cặp nhé',
  'Đừng chạy nhanh trên sân ướt',
  'Các bạn hãy đọc bài thật chậm',
  'Nhớ đóng cửa sổ trước khi về nhé',
  'Hãy giữ yên lặng trong thư viện',
  'Đừng vẽ lên mặt bàn nhé',
  'Bạn hãy tưới cây vào buổi sáng',
  'Đi chậm thôi, đường đang trơn',
  'Hãy rửa tay trước bữa ăn nhé',
  'Đừng hái hoa trong vườn trường',
  'Các bạn hãy xếp hàng ngay ngắn',
  'Thôi, đừng tranh nhau nữa nhé',
  'Hãy mang theo áo mưa nhé',
  'Đừng để cặp giữa lối đi nhé',
  'Bạn hãy nói khẽ trong phòng đọc',
  'Hãy cất đồ chơi vào hộp nhé',
].map(of('imperative'));

const EXCLAMATIONS = [
  'Ôi, đàn cò bay trắng cả trời',
  'Chà, quả bí này to thật đấy',
  'Bức tranh cậu vẽ đẹp quá',
  'Hoan hô, đội xanh thắng rồi',
  'Ồ, bông hoa này thơm quá',
  'A, xe buýt tới rồi',
  'Ôi, em bé cười tươi quá',
  'Chà, tiếng chim hót hay thật',
  'Bánh bà làm ngon quá',
  'Ô, con ốc này xinh quá',
  'Thích quá, chiều nay được đá cầu',
  'Ôi, tớ để quên mũ ở lớp rồi',
  'Thôi rồi, bút của tớ hết mực',
  'Chà, chùm nho chín mọng quá',
  'Ồ, bạn Lan hát hay thật đấy',
  'Ôi, gió ngoài sân mát quá đi',
].map(of('exclamatory'));

export const PURPOSE_SENTENCES: readonly PurposeSentence[] = [
  ...QUESTIONS,
  ...IMPERATIVES,
  ...EXCLAMATIONS,
];

/** A sentence with one mark left out in the middle: before somebody's words, a list or an
    explanation a colon; after a clause that cannot stand alone a comma; between two
    sentences that each stand alone a full stop. Only one of the three fits each row. */
export type MiddleMark = ':' | ',' | '.';

export interface MarkSentence {
  readonly mark: MiddleMark;
  readonly before: string;
  readonly after: string;
}

const row =
  (mark: MiddleMark) =>
  (text: string): MarkSentence => {
    const [before, after] = text.split('|') as [string, string];
    return { mark, before, after };
  };

const COLONS = [
  'Cô giáo dặn cả lớp|"Mai nhớ mang vở vẽ nhé!"',
  'Mẹ nhắc em|"Con rửa tay rồi ăn cơm nhé!"',
  'Bác Bình nói với Lan|"Cháu mặc áo mưa vào nhé!"',
  'Ông nội bảo em|"Cháu đọc to đoạn này nhé!"',
  'Trong cặp em có bốn thứ|sách, vở, bút và thước.',
  'Vườn nhà bà có ba loại cây|xoài, ổi và chanh.',
  'Hộp màu có ba màu mới|đỏ, vàng và xanh.',
  'Mẹ mua về nhiều loại quả|cam, chuối, dưa và táo.',
  'Em thích đi học sớm vì hai lí do|đường vắng và trời mát.',
  'Em luôn nhớ một điều|về nhà phải chào ông bà.',
  'Em gấp thuyền theo cách sau|gập đôi tờ giấy rồi gập hai góc.',
  'Em có một việc phải làm ngay|cất sách vào cặp.',
].map(row(':'));

const COMMAS = [
  'Khi chuông reo|cả lớp xếp hàng ra sân.',
  'Nếu trời mưa|em sẽ mặc áo mưa.',
  'Sau bữa sáng|mẹ đưa em tới trường.',
  'Vì đường còn ướt|các bạn đi rất chậm.',
  'Trước giờ học|bạn Lan lau bảng thật sạch.',
  'Khi mặt trời lên|chim hót trên cây.',
].map(row(','));

const FULL_STOPS = [
  'Mẹ đã về đến nhà|Con mèo chạy ra cửa đón.',
  'Trời vừa tạnh mưa|Bầu trời vẫn còn xám.',
  'Em làm xong bài vẽ|Ngoài sân có tiếng chim.',
  'Lan thích vẽ hoa|Bạn Chi thích gấp thuyền giấy.',
  'Mẹ đi chợ từ sớm|Bà ở nhà nấu cơm.',
  'Cây xoài đã ra quả|Cây ổi vẫn còn hoa.',
].map(row('.'));

export const MARK_SENTENCES: readonly MarkSentence[] = [...COLONS, ...COMMAS, ...FULL_STOPS];

/** A moment and the sentence to say in it. The two beside it are sound sentences, about the
    same thing, but they do not do what the moment asks for. The right sentences ask, tell
    and burst out in turn. */
export interface Moment {
  readonly moment: string;
  readonly right: string;
  readonly wrongs: readonly [string, string];
}

const moment = (text: string): Moment => {
  const [at, right, wrong, other] = text.split('|') as [string, string, string, string];
  return { moment: at, right, wrongs: [wrong, other] };
};

export const MOMENTS: readonly Moment[] = [
  'Em muốn xem giờ mà không có đồng hồ.|Bạn ơi, bây giờ là mấy giờ?|Bạn treo đồng hồ lên nhé!|Ôi, đồng hồ này đẹp quá!',
  'Em muốn tìm chủ của chiếc cặp này.|Chiếc cặp này là của ai thế?|Treo chiếc cặp này lên nhé!|Chà, chiếc cặp này mới quá!',
  'Em chưa rõ bài học của ngày mai.|Ngày mai lớp mình học bài gì?|Bạn xem trước bài ngày mai nhé!|Ôi, bài ngày mai dài quá!',
  'Em muốn biết lí do sân trường ướt.|Vì sao sân trường ướt thế?|Bạn đừng chạy trên sân ướt nhé!|Ôi, sân trường ướt quá!',
  'Em đang tìm đường tới thư viện.|Thư viện của trường ở đâu ạ?|Bạn tới thư viện đọc sách nhé!|Ôi, thư viện này rộng quá!',
  'Em định mua táo hoặc cam tặng bạn.|Bạn thích ăn quả nào nhất?|Bạn rửa quả táo này nhé!|Chà, quả cam này ngọt quá!',
  'Sân ướt mà bạn vẫn chạy, em muốn nhắc.|Bạn hãy đi chậm lại nhé!|Vì sao sân ướt thế nhỉ?|Ôi, sân ướt hết rồi!',
  'Gió lùa qua cửa sổ, em muốn nhờ bạn.|Bạn đóng cửa sổ lại nhé!|Ai mở cửa sổ này thế?|Ôi, gió qua cửa sổ mát quá!',
  'Hàng của lớp còn lộn xộn, em muốn nhắc.|Các bạn đứng cho ngay ngắn nhé!|Ai đứng đầu hàng của lớp thế?|Chà, hàng của lớp dài thật!',
  'Trời nắng mà bạn quên mũ, em muốn khuyên.|Bạn đội mũ vào đi nhé!|Bạn mua mũ này ở đâu thế?|Ôi, mũ của bạn đẹp quá!',
  'Bà đang ngủ, em muốn nhắc em bé.|Em nói nhỏ thôi cho bà ngủ nhé!|Bà ngủ từ lúc nào thế em?|Ôi, em bé cười tươi quá đi!',
  'Sắp tới bữa ăn, em muốn nhắc bạn.|Bạn nhớ rửa tay cho sạch nhé!|Bữa ăn này có món gì thế?|Chà, bữa ăn này ngon quá!',
  'Em muốn khen bức tranh bạn vừa vẽ.|Bạn vẽ đẹp quá đi thôi!|Bạn vẽ tranh này khi nào?|Bạn treo tranh lên nhé!',
  'Em thấy cầu vồng và muốn reo lên.|Ôi, cầu vồng đẹp quá đi!|Cầu vồng hiện lên lúc nào thế?|Bạn ra ngắm cầu vồng đi nhé!',
  'Em muốn khen món bánh bà làm.|Bánh bà làm ngon quá ạ!|Bà làm bánh này lúc nào ạ?|Bà cất bánh vào hộp nhé!',
  'Em ngạc nhiên khi nhìn thấy quả bí.|Chà, quả bí này to thật đấy!|Quả bí này nặng bao nhiêu thế?|Bạn đừng lăn quả bí nhé!',
  'Em vui vì đội mình vừa thắng.|Hoan hô, đội mình thắng rồi!|Đội mình vừa thắng mấy trận?|Đội mình cất bóng đi nhé!',
  'Bạn vừa hát xong, em muốn khen.|Bạn hát hay quá đi thôi!|Bạn học bài hát này khi nào?|Bạn hát lại bài vừa rồi nhé!',
].map(moment);
