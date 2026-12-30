// Part of the animal stories of stage 17; see passages-stage17.ts.
import type { Passage } from './passage';

export const STAGE17_THIRD: readonly Passage[] = [
  {
    sentences: ['Sóc nhặt dép, bạn mèo quét sân.', 'Nó mang dép trả bạn thỏ.'],
    pictures: ['🐿️', '🩴'],
    questions: [
      { ask: 'Sóc nhặt gì?', right: 'dép', wrong: ['sân', 'lá'] },
      { ask: 'Sóc trả dép cho ai?', right: 'bạn thỏ', wrong: ['bạn mèo', 'bạn chim'] },
    ],
    idea: { right: 'Sóc trả dép cho thỏ.', wrong: ['Sóc trả mũ cho thỏ.', 'Thỏ trả dép cho sóc.'] },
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
    sentences: ['Rùa nhặt lá khô ngoài sân.', 'Nó bỏ lá vào giỏ, quét sân chậm rãi.'],
    pictures: ['🐢', '🍃'],
    questions: [
      { ask: 'Rùa nhặt gì?', right: 'lá khô', wrong: ['sân', 'giỏ'] },
      { ask: 'Rùa quét sân thế nào?', right: 'chậm rãi', wrong: ['nhanh nhẹn', 'vội vàng'] },
    ],
    idea: {
      right: 'Rùa nhặt lá rồi quét sân.',
      wrong: ['Rùa nhặt hoa rồi quét sân.', 'Thỏ nhặt lá rồi quét sân.'],
    },
    events: ['nhặt lá', 'bỏ vào giỏ', 'quét sân'],
  },
  {
    sentences: ['Ong lấy mật ong, bạn chim hót.', 'Nó chia mật, bạn bướm ăn ngon.'],
    pictures: ['🐝', '🍯'],
    questions: [
      { ask: 'Ong lấy gì?', right: 'mật ong', wrong: ['chim', 'hoa'] },
      { ask: 'Ong chia mật cho ai?', right: 'bạn bướm', wrong: ['bạn chim', 'bạn thỏ'] },
    ],
    idea: {
      right: 'Ong chia mật cho bướm.',
      wrong: ['Ong chia hoa cho bướm.', 'Bướm chia mật cho ong.'],
    },
    events: ['lấy mật ong', 'chia mật', 'bướm ăn ngon'],
  },
  {
    sentences: ['Mèo rửa bát rồi lau bàn sạch.', 'Mẹ về, nó khoe bàn sạch.'],
    questions: [
      { ask: 'Mèo rửa gì?', right: 'bát', wrong: ['bàn', 'ghế'] },
      { ask: 'Vì sao mèo khoe?', right: 'bàn đã sạch', wrong: ['bát đã vỡ', 'trời đã tối'] },
    ],
    idea: {
      right: 'Mèo rửa bát, lau bàn.',
      wrong: ['Mèo rửa cốc, lau bàn.', 'Thỏ rửa bát, lau bàn.'],
    },
    events: ['rửa bát', 'lau bàn', 'khoe bàn sạch'],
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
    sentences: ['Dê ăn cỏ trên bãi cỏ xanh.', 'Chiều về, nó uống nước bên suối.'],
    questions: [
      { ask: 'Dê ăn gì?', right: 'cỏ', wrong: ['suối', 'nước'] },
      { ask: 'Dê uống nước khi nào?', right: 'chiều về', wrong: ['sáng sớm', 'buổi trưa'] },
    ],
    idea: {
      right: 'Dê ăn cỏ, uống nước suối.',
      wrong: ['Dê ăn lá, uống nước suối.', 'Bò ăn cỏ, uống nước suối.'],
    },
    events: ['ăn cỏ', 'chiều về', 'uống nước'],
  },
  {
    sentences: ['Cừu giặt khăn rồi phơi lên dây.', 'Gió thổi, khăn khô thơm tho.'],
    questions: [
      { ask: 'Cừu giặt gì?', right: 'khăn', wrong: ['dây', 'gió'] },
      { ask: 'Khăn khô thế nào?', right: 'thơm tho', wrong: ['ẩm ướt', 'lạnh ngắt'] },
    ],
    idea: {
      right: 'Cừu phơi khăn cho khô.',
      wrong: ['Cừu phơi áo cho khô.', 'Dê phơi khăn cho khô.'],
    },
    events: ['giặt khăn', 'phơi khăn', 'khăn khô'],
  },
  {
    sentences: ['Ngựa kéo xe qua đường làng.', 'Đến nơi, nó dừng uống nước ở chợ.'],
    questions: [
      { ask: 'Ngựa kéo gì?', right: 'xe', wrong: ['chợ', 'đường'] },
      { ask: 'Ngựa dừng uống nước ở đâu?', right: 'ở chợ', wrong: ['ở làng', 'ở sân'] },
    ],
    idea: {
      right: 'Ngựa kéo xe qua đường làng.',
      wrong: ['Ngựa kéo xe qua bãi cỏ.', 'Bò kéo xe qua đường làng.'],
    },
    events: ['kéo xe', 'đến nơi', 'uống nước'],
  },
  {
    sentences: ['Bò gặm cỏ rồi uống nước.', 'Nó nằm nghỉ ngoài sân.'],
    questions: [
      { ask: 'Bò gặm gì?', right: 'cỏ', wrong: ['nước', 'rơm'] },
      { ask: 'Bò nằm nghỉ ở đâu?', right: 'ngoài sân', wrong: ['trong chuồng', 'dưới cây'] },
    ],
    idea: {
      right: 'Bò gặm cỏ rồi nằm nghỉ.',
      wrong: ['Bò gặm rơm rồi nằm nghỉ.', 'Ngựa gặm cỏ rồi nằm nghỉ.'],
    },
    events: ['gặm cỏ', 'uống nước', 'nằm nghỉ'],
  },
];
