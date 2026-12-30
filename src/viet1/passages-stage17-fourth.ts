// Part of the animal stories of stage 17; see passages-stage17.ts.
import type { Passage } from './passage';

export const STAGE17_FOURTH: readonly Passage[] = [
  {
    sentences: ['Lợn nghịch bùn, bẩn hết chân tay.', 'Nó tắm sạch rồi mới ăn cơm.'],
    questions: [
      { ask: 'Lợn nghịch gì?', right: 'bùn', wrong: ['cơm', 'cát'] },
      { ask: 'Vì sao lợn đi tắm?', right: 'chân tay bẩn', wrong: ['trời nóng', 'trời mưa'] },
    ],
    idea: {
      right: 'Lợn tắm sạch rồi ăn cơm.',
      wrong: ['Lợn tắm sạch rồi đi ngủ.', 'Chó tắm sạch rồi ăn cơm.'],
    },
    events: ['nghịch bùn', 'tắm sạch', 'ăn cơm'],
  },
  {
    sentences: ['Sóc hái chuối trong vườn.', 'Nó mang chuối sang mời khỉ.'],
    pictures: ['🐿️', '🍌'],
    questions: [
      { ask: 'Sóc hái gì?', right: 'chuối', wrong: ['vườn', 'táo'] },
      { ask: 'Sóc mời ai ăn chuối?', right: 'khỉ', wrong: ['sóc', 'chim'] },
    ],
    idea: {
      right: 'Sóc hái chuối mời khỉ.',
      wrong: ['Sóc hái táo mời khỉ.', 'Sóc hái chuối mời thỏ.'],
    },
    events: ['hái chuối', 'mang chuối', 'mời khỉ'],
  },
  {
    sentences: ['Thỏ nhặt táo xanh, mèo nhặt lá.', 'Thỏ rửa táo rồi mời bạn cáo.'],
    pictures: ['🐰', '🍏'],
    questions: [
      { ask: 'Thỏ nhặt gì?', right: 'táo xanh', wrong: ['lá', 'quả cam'] },
      { ask: 'Thỏ mời ai ăn táo?', right: 'cáo', wrong: ['mèo', 'chim'] },
    ],
    idea: { right: 'Thỏ mời cáo ăn táo.', wrong: ['Thỏ mời mèo ăn táo.', 'Thỏ mời cáo ăn chuối.'] },
    events: ['nhặt táo', 'rửa táo', 'mời bạn cáo'],
  },
  {
    sentences: ['Hươu uống nước bên bờ suối.', 'Nó ngắm hoa trong rừng rồi về nhà.'],
    questions: [
      { ask: 'Hươu uống gì?', right: 'nước', wrong: ['suối', 'sữa'] },
      { ask: 'Hươu ngắm hoa ở đâu?', right: 'trong rừng', wrong: ['bên bờ suối', 'ngoài sân'] },
    ],
    idea: {
      right: 'Hươu ngắm hoa trong rừng.',
      wrong: ['Hươu ngắm cá trong rừng.', 'Thỏ ngắm hoa trong rừng.'],
    },
    events: ['uống nước', 'ngắm hoa', 'về nhà'],
  },
  {
    sentences: ['Nai nhặt hoa trên bãi cỏ.', 'Gặp bạn thỏ, nó tặng hoa chào bạn.'],
    questions: [
      { ask: 'Nai nhặt gì?', right: 'hoa', wrong: ['bãi cỏ', 'lá khô'] },
      { ask: 'Nai tặng hoa cho ai?', right: 'bạn thỏ', wrong: ['nai', 'bạn mèo'] },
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
    sentences: ['Chim đậu cành cây, hót líu lo.', 'Bé nghe, vẫy tay chào chim.'],
    questions: [
      { ask: 'Chim đậu trên gì?', right: 'cành cây', wrong: ['mái nhà', 'tay bé'] },
      { ask: 'Chim hót thế nào?', right: 'líu lo', wrong: ['ầm ầm', 'thì thầm'] },
    ],
    idea: {
      right: 'Bé nghe chim hót, chào chim.',
      wrong: ['Bé nghe chim hót, bịt tai.', 'Bé nghe mưa rơi, chào chim.'],
    },
    events: ['chim hót', 'bé nghe', 'bé vẫy tay'],
  },
  {
    sentences: ['Mèo câu cá bên bờ ao.', 'Câu được cá, nó mang về biếu mẹ.'],
    questions: [
      { ask: 'Mèo câu gì?', right: 'cá', wrong: ['ao', 'mẹ'] },
      { ask: 'Mèo biếu cá cho ai?', right: 'mẹ', wrong: ['mèo', 'ông'] },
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
