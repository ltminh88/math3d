// Part of the animal stories of stage 17; see passages-stage17.ts.
import type { Passage } from './passage';

export const STAGE17_FOURTH: readonly Passage[] = [
  {
    sentences: ['Heo tắm mát dưới vòi nước.', 'Tắm xong, nó ra cỏ lăn tròn vui vẻ.'],
    questions: [
      { ask: 'Heo tắm dưới gì?', right: 'vòi nước', wrong: ['cỏ', 'chuồng'] },
      { ask: 'Heo lăn tròn thế nào?', right: 'vui vẻ', wrong: ['lặng lẽ', 'chậm rãi'] },
    ],
    idea: {
      right: 'Heo tắm mát rồi lăn cỏ.',
      wrong: ['Heo tắm mát rồi ngủ sân.', 'Chó tắm mát rồi lăn cỏ.'],
    },
    events: ['tắm mát', 'ra cỏ', 'lăn tròn'],
  },
  {
    sentences: ['Sóc hái chuối trong vườn.', 'Nó chia chuối, bạn khỉ ăn ngon.'],
    pictures: ['🐿️', '🍌'],
    questions: [
      { ask: 'Sóc hái gì?', right: 'chuối', wrong: ['vườn', 'khỉ'] },
      { ask: 'Sóc chia chuối cho ai?', right: 'bạn khỉ', wrong: ['bạn chim', 'bạn thỏ'] },
    ],
    idea: {
      right: 'Sóc chia chuối cho khỉ.',
      wrong: ['Sóc chia táo cho khỉ.', 'Khỉ chia chuối cho sóc.'],
    },
    events: ['hái chuối', 'chia chuối', 'khỉ ăn ngon'],
  },
  {
    sentences: ['Thỏ nhặt táo xanh, bạn mèo nhặt lá.', 'Nó rửa táo rồi mời bạn cáo.'],
    pictures: ['🐰', '🍏'],
    questions: [
      { ask: 'Thỏ nhặt gì?', right: 'táo xanh', wrong: ['lá', 'quả cam'] },
      { ask: 'Thỏ mời ai ăn táo?', right: 'bạn cáo', wrong: ['bạn mèo', 'bạn chim'] },
    ],
    idea: { right: 'Thỏ mời cáo ăn táo.', wrong: ['Thỏ mời mèo ăn táo.', 'Cáo mời thỏ ăn táo.'] },
    events: ['nhặt táo', 'rửa táo', 'mời bạn cáo'],
  },
  {
    sentences: ['Hươu uống nước bên bờ suối.', 'Uống xong, nó vào rừng ngắm hoa.'],
    questions: [
      { ask: 'Hươu uống gì?', right: 'nước', wrong: ['suối', 'hoa'] },
      {
        ask: 'Vì sao hươu vào rừng?',
        right: 'ngắm hoa rừng',
        wrong: ['tìm nước uống', 'trốn mưa to'],
      },
    ],
    idea: {
      right: 'Hươu ngắm hoa trong rừng.',
      wrong: ['Hươu ngắm lá trong rừng.', 'Nai ngắm hoa trong rừng.'],
    },
    events: ['uống nước', 'vào rừng', 'ngắm hoa'],
  },
  {
    sentences: ['Nai nhặt hoa trên bãi cỏ.', 'Gặp bạn thỏ, nó tặng hoa chào bạn.'],
    questions: [
      { ask: 'Nai nhặt gì?', right: 'hoa', wrong: ['bãi cỏ', 'lá khô'] },
      { ask: 'Nai tặng hoa cho ai?', right: 'bạn thỏ', wrong: ['bạn sóc', 'bạn mèo'] },
    ],
    idea: {
      right: 'Nai tặng hoa cho thỏ.',
      wrong: ['Nai tặng lá cho thỏ.', 'Thỏ tặng hoa cho nai.'],
    },
    events: ['nhặt hoa', 'gặp bạn thỏ', 'tặng hoa'],
  },
  {
    sentences: ['Chuột gặm bánh mì trong bếp.', 'Nghe tiếng mèo, nó chạy về tổ.'],
    questions: [
      { ask: 'Chuột gặm gì?', right: 'bánh mì', wrong: ['bếp', 'tổ'] },
      {
        ask: 'Vì sao chuột chạy về tổ?',
        right: 'nghe tiếng mèo',
        wrong: ['trời đã tối', 'bụng đã no'],
      },
    ],
    idea: {
      right: 'Chuột gặm bánh rồi về tổ.',
      wrong: ['Chuột gặm phô mai rồi về tổ.', 'Mèo gặm bánh rồi về tổ.'],
    },
    events: ['gặm bánh', 'nghe tiếng mèo', 'chạy về tổ'],
  },
  {
    sentences: ['Bướm bay quanh khóm hoa hồng.', 'Chiều mát, nó đậu trên lá xanh.'],
    questions: [
      { ask: 'Bướm bay quanh gì?', right: 'khóm hoa', wrong: ['lá xanh', 'cành cây'] },
      { ask: 'Bướm đậu trên lá khi nào?', right: 'chiều mát', wrong: ['sáng sớm', 'buổi trưa'] },
    ],
    idea: {
      right: 'Bướm đậu trên lá xanh.',
      wrong: ['Bướm đậu trên hoa hồng.', 'Ong đậu trên lá xanh.'],
    },
    events: ['bay quanh hoa', 'chiều mát', 'đậu trên lá'],
  },
  {
    sentences: ['Chim hót trên cành cây cao.', 'Bé nghe, cười vui vẻ, vẫy tay chào.'],
    questions: [
      { ask: 'Chim hót trên gì?', right: 'cành cây', wrong: ['tay', 'bé'] },
      { ask: 'Bé cười thế nào?', right: 'vui vẻ', wrong: ['lặng lẽ', 'chậm rãi'] },
    ],
    idea: {
      right: 'Chim hót, bé vẫy tay chào.',
      wrong: ['Chim ngủ, bé vẫy tay chào.', 'Ong hót, bé vẫy tay chào.'],
    },
    events: ['chim hót', 'bé cười', 'vẫy tay'],
  },
  {
    sentences: ['Mèo câu cá bên bờ ao.', 'Câu được cá, nó mang về biếu mẹ.'],
    questions: [
      { ask: 'Mèo câu gì?', right: 'cá', wrong: ['ao', 'mẹ'] },
      { ask: 'Mèo biếu cá cho ai?', right: 'mẹ', wrong: ['bà', 'ông'] },
    ],
    idea: { right: 'Mèo câu cá biếu mẹ.', wrong: ['Mèo câu tôm biếu mẹ.', 'Chó câu cá biếu mẹ.'] },
    events: ['câu cá', 'mang cá về', 'biếu mẹ'],
  },
  {
    sentences: ['Gà trống gáy vang buổi sáng.', 'Cả sân thức dậy, gà mái tìm thóc.'],
    questions: [
      { ask: 'Gà trống làm gì?', right: 'gáy vang', wrong: ['tìm thóc', 'ngủ ngon'] },
      { ask: 'Gà trống gáy thế nào?', right: 'vang', wrong: ['nhỏ', 'khẽ'] },
    ],
    idea: {
      right: 'Gà trống gáy, sân thức dậy.',
      wrong: ['Gà trống ngủ, sân thức dậy.', 'Gà mái gáy, sân thức dậy.'],
    },
    events: ['gà gáy', 'sân thức dậy', 'gà mái tìm thóc'],
  },
];
