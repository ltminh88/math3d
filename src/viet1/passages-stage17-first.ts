// Part of the animal stories of stage 17; see passages-stage17.ts.
import type { Passage } from './passage';

export const STAGE17_FIRST: readonly Passage[] = [
  {
    sentences: ['Thỏ tưới hoa rồi hái cà chua.', 'Nó mang cà chua biếu bà.'],
    pictures: ['🐰', '🍅'],
    questions: [
      { ask: 'Thỏ tưới gì?', right: 'hoa', wrong: ['cà chua', 'rau'] },
      { ask: 'Thỏ biếu cà chua cho ai?', right: 'bà', wrong: ['mẹ', 'ông'] },
    ],
    idea: {
      right: 'Thỏ hái cà chua biếu bà.',
      wrong: ['Thỏ hái hoa biếu bà.', 'Bà hái cà chua cho thỏ.'],
    },
    events: ['tưới hoa', 'hái cà chua', 'biếu bà'],
  },
  {
    sentences: ['Chó tha dép ra ngoài sân phơi.', 'Chiều về, nó cất dép dưới ghế.'],
    pictures: ['🐶', '🩴'],
    questions: [
      { ask: 'Chó tha gì ra sân?', right: 'dép', wrong: ['mũ', 'áo'] },
      { ask: 'Chó cất dép ở đâu?', right: 'dưới ghế', wrong: ['ngoài sân', 'trên giường'] },
    ],
    idea: {
      right: 'Chó phơi dép rồi cất đi.',
      wrong: ['Chó phơi mũ rồi cất đi.', 'Mèo phơi dép rồi cất đi.'],
    },
    events: ['tha dép ra sân', 'phơi dép', 'cất dép'],
  },
  {
    sentences: ['Mèo dậy sớm, gấp chăn rồi quét nhà.', 'Mẹ khen mèo chăm chỉ.'],
    questions: [
      { ask: 'Mèo gấp gì?', right: 'chăn', wrong: ['áo', 'khăn'] },
      { ask: 'Vì sao mẹ khen mèo?', right: 'mèo chăm chỉ', wrong: ['mèo hát hay', 'mèo ăn ngoan'] },
    ],
    idea: {
      right: 'Mèo chăm làm việc nhà.',
      wrong: ['Mèo chăm làm vườn.', 'Thỏ chăm làm việc nhà.'],
    },
    events: ['gấp chăn', 'quét nhà', 'mẹ khen'],
  },
  {
    sentences: ['Vịt mẹ dẫn đàn con qua cầu.', 'Đến nơi, cả đàn bơi dưới ao.'],
    pictures: ['🦆', '🌉'],
    questions: [
      { ask: 'Vịt mẹ dẫn con qua đâu?', right: 'cầu', wrong: ['ao', 'suối'] },
      { ask: 'Đàn vịt bơi ở đâu?', right: 'dưới ao', wrong: ['trên cầu', 'dưới sông'] },
    ],
    idea: {
      right: 'Vịt mẹ dẫn con đi bơi.',
      wrong: ['Gà mẹ dẫn con đi bơi.', 'Vịt mẹ dẫn con đi ngủ.'],
    },
    events: ['qua cầu', 'đến nơi', 'bơi dưới ao'],
  },
  {
    sentences: ['Mưa tạnh, ếch nhảy lên lá sen.', 'Nó ngồi hát suốt buổi chiều.'],
    pictures: ['🐸', '🍃'],
    questions: [
      { ask: 'Ếch nhảy lên gì?', right: 'lá sen', wrong: ['tảng đá', 'cành cây'] },
      { ask: 'Ếch hát khi nào?', right: 'buổi chiều', wrong: ['buổi sáng', 'ban đêm'] },
    ],
    idea: {
      right: 'Ếch hát trên lá sen.',
      wrong: ['Ếch ngủ trên lá sen.', 'Chim hát trên lá sen.'],
    },
    events: ['mưa tạnh', 'nhảy lên lá', 'ngồi hát'],
  },
  {
    sentences: ['Chim tha rơm về làm tổ.', 'Tổ êm, chim con ngủ ngon.'],
    questions: [
      { ask: 'Chim tha gì về?', right: 'rơm', wrong: ['tổ', 'lá khô'] },
      { ask: 'Vì sao chim con ngủ ngon?', right: 'tổ êm', wrong: ['trời mát', 'no bụng'] },
    ],
    idea: {
      right: 'Chim làm tổ cho con.',
      wrong: ['Chim làm tổ cho gà.', 'Chim tha mồi cho con.'],
    },
    events: ['tha rơm', 'làm tổ', 'chim con ngủ'],
  },
  {
    sentences: ['Sóc nhặt hạt dẻ dưới gốc cây.', 'Nó gọi chim đến rồi chia đôi.'],
    pictures: ['🐿️', '🌳'],
    questions: [
      { ask: 'Sóc nhặt gì?', right: 'hạt dẻ', wrong: ['quả táo', 'lá khô'] },
      {
        ask: 'Sóc nhặt hạt dẻ ở đâu?',
        right: 'dưới gốc cây',
        wrong: ['trên cành cây', 'ngoài bãi cỏ'],
      },
    ],
    idea: {
      right: 'Sóc chia hạt dẻ cho chim.',
      wrong: ['Sóc giữ hạt dẻ một mình.', 'Thỏ chia hạt dẻ cho chim.'],
    },
    events: ['nhặt hạt dẻ', 'gọi chim đến', 'chia đôi'],
  },
  {
    sentences: ['Gấu bê thùng mật ong về nhà.', 'Nó rót mật vào bát, mời cả nhà.'],
    pictures: ['🐻', '🍯'],
    questions: [
      { ask: 'Gấu bê gì về nhà?', right: 'mật ong', wrong: ['sữa bò', 'nước cam'] },
      { ask: 'Gấu rót mật vào đâu?', right: 'bát', wrong: ['thùng', 'cốc'] },
    ],
    idea: {
      right: 'Gấu mời cả nhà ăn mật.',
      wrong: ['Gấu ăn mật một mình.', 'Ong mời cả nhà ăn mật.'],
    },
    events: ['bê thùng mật', 'rót mật', 'mời cả nhà'],
  },
  {
    sentences: ['Rùa bò chậm qua bãi cỏ.', 'Gặp khóm hoa, nó dừng lại ngắm.'],
    pictures: ['🐢', '🌸'],
    questions: [
      { ask: 'Rùa dừng lại ngắm gì?', right: 'khóm hoa', wrong: ['bãi cỏ', 'đàn bướm'] },
      { ask: 'Rùa bò thế nào?', right: 'chậm', wrong: ['nhanh', 'vội'] },
    ],
    idea: {
      right: 'Rùa dừng lại ngắm hoa.',
      wrong: ['Rùa dừng lại ăn hoa.', 'Thỏ dừng lại ngắm hoa.'],
    },
    events: ['bò qua cỏ', 'gặp khóm hoa', 'dừng lại ngắm'],
  },
  {
    sentences: ['Sáng sớm, ong bay đi tìm hoa.', 'Tối về tổ, nó kể chuyện cho bạn.'],
    pictures: ['🐝', '🌸'],
    questions: [
      { ask: 'Ong đi tìm gì?', right: 'hoa', wrong: ['lá', 'nước'] },
      { ask: 'Ong đi tìm hoa lúc nào?', right: 'sáng sớm', wrong: ['tối', 'trưa'] },
    ],
    idea: {
      right: 'Ong tìm hoa rồi về tổ.',
      wrong: ['Bướm tìm hoa rồi về tổ.', 'Ong tìm nước rồi về tổ.'],
    },
    events: ['đi tìm hoa', 'về tổ', 'kể chuyện'],
  },
];
