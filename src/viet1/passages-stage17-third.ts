// Part of the animal stories of stage 17; see passages-stage17.ts.
import type { Passage } from './passage';

export const STAGE17_THIRD: readonly Passage[] = [
  {
    sentences: ['Sóc nhặt dép, mèo quét sân.', 'Sóc mang dép trả bạn thỏ.'],
    pictures: ['🐿️', '🩴'],
    questions: [
      { ask: 'Sóc nhặt gì?', right: 'dép', wrong: ['sân', 'lá'] },
      { ask: 'Sóc trả dép cho ai?', right: 'thỏ', wrong: ['mèo', 'chim'] },
    ],
    idea: { right: 'Sóc trả dép cho thỏ.', wrong: ['Sóc trả mũ cho thỏ.', 'Sóc trả dép cho mèo.'] },
    events: ['nhặt dép', 'mang dép', 'trả bạn thỏ'],
  },
  {
    sentences: ['Gấu trồng cây sau nhà.', 'Mỗi sáng, nó tưới nước, cây lớn dần.'],
    pictures: ['🐻', '🌳'],
    questions: [
      { ask: 'Gấu trồng gì?', right: 'cây', wrong: ['nhà', 'nước'] },
      { ask: 'Gấu tưới nước khi nào?', right: 'mỗi sáng', wrong: ['mỗi chiều', 'mỗi tối'] },
    ],
    idea: {
      right: 'Gấu trồng cây sau nhà.',
      wrong: ['Gấu trồng hoa sau nhà.', 'Voi trồng cây sau nhà.'],
    },
    events: ['trồng cây', 'tưới nước', 'cây lớn dần'],
  },
  {
    sentences: ['Trời mưa to, rùa đi rất chậm.', 'Nó hái lá sen che lên đầu.'],
    pictures: ['🐢', '🍃'],
    questions: [
      { ask: 'Rùa hái gì?', right: 'lá sen', wrong: ['hoa sen', 'quả cam'] },
      {
        ask: 'Vì sao rùa hái lá sen?',
        right: 'trời mưa to',
        wrong: ['trời nắng to', 'trời gió to'],
      },
    ],
    idea: {
      right: 'Rùa hái lá sen che mưa.',
      wrong: ['Rùa hái hoa sen che mưa.', 'Thỏ hái lá sen che mưa.'],
    },
    events: ['trời mưa to', 'hái lá sen', 'che lên đầu'],
  },
  {
    sentences: ['Ong biếu bướm hũ mật ong.', 'Bướm nếm thử rồi khen rất ngon.'],
    pictures: ['🐝', '🍯'],
    questions: [
      { ask: 'Ong biếu bướm gì?', right: 'hũ mật ong', wrong: ['bó hoa', 'quả táo'] },
      { ask: 'Bướm khen mật thế nào?', right: 'rất ngon', wrong: ['rất đắng', 'rất chua'] },
    ],
    idea: {
      right: 'Ong biếu bướm mật ong.',
      wrong: ['Ong biếu chim mật ong.', 'Ong biếu bướm bó hoa.'],
    },
    events: ['biếu mật ong', 'nếm thử', 'khen ngon'],
  },
  {
    sentences: ['Mèo rửa bát, lỡ làm vỡ cốc.', 'Nó xin lỗi, mẹ ôm nó vào lòng.'],
    questions: [
      { ask: 'Mèo làm vỡ gì?', right: 'cốc', wrong: ['bát', 'đĩa'] },
      { ask: 'Vì sao mèo xin lỗi?', right: 'làm vỡ cốc', wrong: ['dậy muộn', 'làm ướt áo'] },
    ],
    idea: {
      right: 'Mèo làm vỡ cốc, xin lỗi mẹ.',
      wrong: ['Mèo làm vỡ bát, xin lỗi mẹ.', 'Mèo làm vỡ cốc, bỏ chạy.'],
    },
    events: ['làm vỡ cốc', 'xin lỗi mẹ', 'mẹ ôm mèo'],
  },
  {
    sentences: ['Gà mẹ ấp trứng trong ổ rơm.', 'Sáng sớm, trứng nở, gà con kêu.'],
    questions: [
      { ask: 'Gà mẹ ấp gì?', right: 'trứng', wrong: ['ổ rơm', 'gà con'] },
      { ask: 'Trứng nở khi nào?', right: 'sáng sớm', wrong: ['buổi trưa', 'ban đêm'] },
    ],
    idea: {
      right: 'Gà con nở trong ổ rơm.',
      wrong: ['Gà con nở ngoài sân.', 'Vịt con nở trong ổ rơm.'],
    },
    events: ['ấp trứng', 'trứng nở', 'gà con kêu'],
  },
  {
    sentences: ['Dê leo đồi gặm cỏ xanh.', 'Chiều về, nó uống nước bên suối.'],
    questions: [
      { ask: 'Dê gặm gì?', right: 'cỏ', wrong: ['suối', 'rơm'] },
      { ask: 'Dê uống nước ở đâu?', right: 'bên suối', wrong: ['trên đồi', 'dưới ao'] },
    ],
    idea: {
      right: 'Dê gặm cỏ, uống nước suối.',
      wrong: ['Dê gặm lá, uống nước suối.', 'Bò gặm cỏ, uống nước suối.'],
    },
    events: ['leo đồi', 'gặm cỏ', 'uống nước'],
  },
  {
    sentences: ['Cừu giặt khăn rồi phơi lên dây.', 'Gió thổi, khăn khô, thơm tho.'],
    questions: [
      { ask: 'Cừu giặt gì?', right: 'khăn', wrong: ['dây', 'áo'] },
      { ask: 'Khăn phơi xong thế nào?', right: 'thơm tho', wrong: ['ướt sũng', 'lấm lem'] },
    ],
    idea: {
      right: 'Cừu giặt khăn rồi phơi khô.',
      wrong: ['Cừu giặt áo rồi phơi khô.', 'Dê giặt khăn rồi phơi khô.'],
    },
    events: ['giặt khăn', 'phơi khăn', 'khăn khô'],
  },
  {
    sentences: ['Ngựa kéo xe ra chợ làng.', 'Đến chợ, nó dừng lại uống nước.'],
    questions: [
      { ask: 'Ngựa kéo gì?', right: 'xe', wrong: ['nước', 'gỗ'] },
      { ask: 'Ngựa dừng lại ở đâu?', right: 'ở chợ', wrong: ['ở suối', 'ở ruộng'] },
    ],
    idea: {
      right: 'Ngựa kéo xe ra chợ làng.',
      wrong: ['Ngựa kéo xe ra bờ suối.', 'Bò kéo xe ra chợ làng.'],
    },
    events: ['kéo xe', 'đến chợ', 'uống nước'],
  },
  {
    sentences: ['Bò gặm cỏ rồi uống nước suối.', 'Trời nắng, nó nằm nghỉ dưới cây.'],
    questions: [
      { ask: 'Bò gặm gì?', right: 'cỏ', wrong: ['nước', 'rơm'] },
      { ask: 'Vì sao bò nằm dưới cây?', right: 'trời nắng', wrong: ['trời mưa', 'trời tối'] },
    ],
    idea: {
      right: 'Bò ăn no rồi nằm nghỉ.',
      wrong: ['Bò ăn no rồi kéo xe.', 'Ngựa ăn no rồi nằm nghỉ.'],
    },
    events: ['gặm cỏ', 'uống nước', 'nằm nghỉ'],
  },
];
