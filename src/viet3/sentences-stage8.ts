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
  'Làm sao để gấp con thuyền giấy',
  'Túi của em có mấy quyển sách',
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
  'Hãy mang theo ô khi trời mưa',
  'Đừng để cặp giữa lối đi nhé',
  'Bạn hãy nói khẽ trong phòng đọc',
  'Hãy cất đồ chơi vào hộp nhé',
].map(of('imperative'));

const EXCLAMATIONS = [
  'Ôi, đàn cò bay trắng cả trời',
  'Chà, quả bí này to thật đấy',
  'Cậu vẽ bức tranh đẹp quá nhé',
  'Hoan hô, đội xanh thắng rồi',
  'Ồ, bông hoa này thơm quá',
  'A, chiếc xe buýt đã tới rồi',
  'Ôi, em bé cười tươi quá',
  'Chà, tiếng chim hót hay thật',
  'Bánh bà làm ngon quá nhé',
  'Ô, con ốc này xinh quá',
  'Thích quá, chiều nay được đá cầu',
  'Ôi, tớ để quên mũ ở lớp rồi',
  'Thôi rồi, chiếc bút hết mực',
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
  'Mẹ gọi em vào bếp|"Con rửa tay rồi ăn cơm nhé!"',
  'Bác Bình nói với Lan|"Cháu cầm ô này về nhé!"',
  'Ông nội bảo em|"Cháu đọc to đoạn này nhé!"',
  'Trong cặp của em có|sách, vở và hộp bút.',
  'Vườn nhà bà trồng nhiều cây|xoài, ổi và chanh.',
  'Hộp màu có ba màu mới|đỏ, vàng và xanh.',
  'Chợ sáng nay bán nhiều quả|cam, chuối và dưa.',
  'Em thích đi học sớm vì một lẽ|sân trường còn vắng.',
  'Điều em nhớ nhất là|phải chào ông bà khi về.',
  'Em làm theo cách này|gấp đôi tờ giấy trước.',
  'Một việc em phải làm ngay|cất sách vào cặp.',
].map(row(':'));

const COMMAS = [
  'Khi chuông reo|cả lớp xếp hàng ra sân.',
  'Nếu trời mưa|em sẽ mang theo ô.',
  'Sau bữa sáng|mẹ đưa em tới trường.',
  'Vì đường còn ướt|các bạn đi rất chậm.',
  'Trước giờ học|bạn Lan quét sân lớp.',
  'Khi mặt trời lên|chim hót trên cây.',
].map(row(','));

const FULL_STOPS = [
  'Mẹ đã về đến nhà|Con mèo chạy ra cửa đón.',
  'Trời vừa tạnh mưa|Bầu trời vẫn còn xám.',
  'Em làm xong bài vẽ|Ngoài sân có tiếng chim.',
  'Lan thích vẽ hoa|Chi thích gấp thuyền giấy.',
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
  'Em chưa biết bây giờ là mấy giờ.|Bây giờ là mấy giờ rồi ạ?|Hãy cất đồng hồ vào hộp nhé!|Ôi, chiếc đồng hồ đẹp quá!',
  'Em không biết cặp của ai ở đây.|Chiếc cặp này là của ai thế?|Hãy treo cặp lên móc nhé!|Chà, chiếc cặp này mới thật!',
  'Em muốn biết mai lớp học bài gì.|Ngày mai lớp mình học bài gì?|Hãy mở quyển sách này ra nhé!|Ôi, bài học hôm nay hay quá!',
  'Em chưa rõ vì sao sân còn ướt.|Vì sao sân trường còn ướt thế?|Hãy lau bảng thật sạch nhé!|Chà, bông hoa này thơm quá!',
  'Em không biết thư viện ở đâu.|Thư viện của trường ở đâu ạ?|Hãy vào thư viện đọc sách nhé!|Ôi, thư viện này rộng quá!',
  'Em muốn biết bạn thích quả nào.|Bạn thích ăn quả nào nhất?|Hãy rửa quả táo này nhé!|Chà, quả cam này ngọt thật!',
  'Em muốn nhắc bạn đi chậm trên sân ướt.|Bạn hãy đi chậm thôi nhé!|Vì sao sân trường ướt thế nhỉ?|Ôi, sân trường ướt quá đi!',
  'Em muốn nhờ bạn đóng cửa sổ lại.|Bạn đóng cửa sổ lại giúp mình nhé!|Cửa sổ này mở từ bao giờ thế?|Ôi, gió qua cửa sổ này mát quá!',
  'Em muốn nhắc cả lớp xếp hàng.|Cả lớp hãy xếp hàng ngay ngắn nhé!|Ai đứng đầu hàng hôm nay thế?|Chà, hàng của lớp mình dài thật!',
  'Em muốn khuyên bạn đội mũ khi nắng.|Trời nắng, bạn hãy đội mũ nhé!|Bạn để chiếc mũ ở đâu thế?|Ôi, chiếc mũ này đẹp quá!',
  'Em muốn bảo em bé nói khẽ lại.|Em hãy nói khẽ một chút nhé!|Vì sao em bé khóc thế nhỉ?|Chà, em bé cười tươi quá!',
  'Em muốn nhắc bạn rửa tay trước ăn.|Bạn hãy rửa tay trước khi ăn nhé!|Bồn rửa tay ở chỗ nào thế nhỉ?|Ôi, nước rửa tay ở đây mát quá!',
  'Em muốn khen tranh bạn vừa vẽ.|Tranh của bạn vẽ đẹp quá!|Bạn vẽ bức tranh này khi nào?|Hãy treo tranh lên tường nhé!',
  'Em thấy cầu vồng và muốn reo lên.|Ôi, cầu vồng đẹp quá đi!|Cầu vồng hiện lên khi nào thế?|Hãy ngắm cầu vồng một lúc nhé!',
  'Em muốn khen món bánh bà làm.|Bánh bà làm ngon tuyệt quá!|Bà làm bánh này từ bao giờ ạ?|Hãy cất bánh vào hộp nhé!',
  'Em ngạc nhiên vì quả bí rất to.|Chà, quả bí này to thật đấy!|Quả bí này nặng bao nhiêu thế?|Đừng lăn quả bí ra sân nhé!',
  'Em vui vì đội mình vừa thắng.|Hoan hô, đội mình thắng rồi!|Đội mình thắng mấy trận rồi?|Hãy cất quả bóng vào hộp nhé!',
  'Em muốn khen bạn hát rất hay.|Bạn hát hay quá đi thôi!|Bạn học hát từ bao giờ thế?|Hãy hát lại bài ấy nhé!',
].map(moment);
