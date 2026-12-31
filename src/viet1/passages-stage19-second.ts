// Part of the stage 19 passages; see passages-stage19.ts.
import type { Passage } from './passage';

export const STAGE19_SECOND: readonly Passage[] = [
  {
    sentences: ['Trưa hè, nắng gắt trên đường.', 'Đàn bò nằm nghỉ dưới bóng cây.'],
    questions: [
      { ask: 'Con gì nằm nghỉ trưa?', right: 'bò', wrong: ['trâu', 'dê'] },
      {
        ask: 'Đàn bò nằm nghỉ ở đâu?',
        right: 'dưới bóng cây',
        wrong: ['trên đường', 'dưới bờ ao'],
      },
    ],
    says: { right: 'Trời nắng, bò nằm chỗ mát.', wrong: 'Trời nắng, bò nằm chỗ nắng.' },
  },
  {
    sentences: ['Nắng to, mẹ đem chăn ra phơi.', 'Tối đến, chăn thơm mùi nắng.'],
    pictures: ['👩', '☀️'],
    questions: [
      { ask: 'Mẹ phơi chăn khi nào?', right: 'nắng to', wrong: ['tối đến', 'mưa to'] },
      { ask: 'Vì sao chăn thơm?', right: 'được phơi nắng', wrong: ['bị ướt mưa', 'cất trong tủ'] },
    ],
    says: { right: 'Chăn được phơi lúc trời nắng.', wrong: 'Chăn được phơi lúc trời mưa.' },
  },
  {
    sentences: ['Bé giơ tay che ánh đèn.', 'Trên tường hiện ra bóng con thỏ.'],
    pictures: ['💡', '👶'],
    questions: [
      { ask: 'Bé giơ tay che cái gì?', right: 'ánh đèn', wrong: ['tường', 'con thỏ'] },
      { ask: 'Bóng thỏ hiện ở đâu?', right: 'trên tường', wrong: ['trên bàn', 'trên áo'] },
    ],
    says: { right: 'Tay bé làm ra bóng thỏ.', wrong: 'Bé vẽ con thỏ lên tường.' },
  },
  {
    sentences: ['Mặt trời lặn đỏ rực sau núi.', 'Đàn cò bay về tổ.'],
    pictures: ['☀️', '⛰️'],
    questions: [
      { ask: 'Cái gì lặn sau núi?', right: 'mặt trời', wrong: ['đàn cò', 'mặt trăng'] },
      { ask: 'Đàn cò về tổ khi nào?', right: 'mặt trời lặn', wrong: ['mặt trời mọc', 'giữa trưa'] },
    ],
    says: { right: 'Chiều tối, cò về tổ.', wrong: 'Sáng sớm, cò về tổ.' },
  },
  {
    sentences: ['Mưa rơi lộp độp trên mái nhà.', 'Bé nằm nghe rồi ngủ quên.'],
    pictures: ['🌧️', '🏠'],
    questions: [
      { ask: 'Cái gì rơi lộp độp?', right: 'mưa', wrong: ['mái nhà', 'lá'] },
      { ask: 'Mưa rơi thế nào?', right: 'lộp độp', wrong: ['êm ru', 'im ắng'] },
    ],
    says: { right: 'Bé nghe mưa rồi ngủ.', wrong: 'Bé nghe mưa rồi khóc.' },
  },
  {
    sentences: ['Sân ngập nước sau trận mưa.', 'Tú gấp thuyền giấy thả trôi.'],
    questions: [
      { ask: 'Tú thả trôi cái gì?', right: 'thuyền giấy', wrong: ['nước', 'lá khô'] },
      {
        ask: 'Sân ngập nước khi nào?',
        right: 'sau trận mưa',
        wrong: ['trước trận mưa', 'lúc trời nắng'],
      },
    ],
    says: { right: 'Tú thả thuyền giấy trên sân.', wrong: 'Tú thả thuyền giấy ra sông.' },
  },
  {
    sentences: ['Tú gieo hạt đỗ vào chậu.', 'Ba hôm sau, hạt nảy mầm.'],
    questions: [
      { ask: 'Cái gì nảy mầm?', right: 'hạt đỗ', wrong: ['chậu', 'hòn sỏi'] },
      {
        ask: 'Hạt nảy mầm khi nào?',
        right: 'ba hôm sau',
        wrong: ['ngay lúc gieo', 'sáng hôm sau'],
      },
    ],
    says: { right: 'Hạt đỗ đã nảy mầm.', wrong: 'Hạt đỗ không nảy mầm.' },
  },
  {
    sentences: ['Lâu không mưa, cây hồng héo lá.', 'Bé tưới nước, lá xanh lại.'],
    questions: [
      { ask: 'Cây gì bị héo lá?', right: 'cây hồng', wrong: ['cây bàng', 'cây chuối'] },
      {
        ask: 'Vì sao cây héo lá?',
        right: 'lâu không mưa',
        wrong: ['bé tưới nước', 'trời rét quá'],
      },
    ],
    says: { right: 'Có nước, lá cây xanh lại.', wrong: 'Có nước, lá cây rụng hết.' },
  },
  {
    sentences: ['Phượng nở đỏ rực sân trường.', 'Bé biết hè sắp đến.'],
    questions: [
      { ask: 'Cái gì nở đỏ rực?', right: 'phượng', wrong: ['sân trường', 'hoa cúc'] },
      { ask: 'Bé biết cái gì sắp đến?', right: 'hè', wrong: ['phượng', 'đông'] },
    ],
    says: { right: 'Phượng nở, bé nghĩ đến mùa hè.', wrong: 'Phượng nở, bé nghĩ đến mùa đông.' },
  },
  {
    sentences: ['Mây đen kéo đến, gió thổi ào ào.', 'Mẹ vội cất quần áo.'],
    pictures: ['☁️', '🌬️'],
    questions: [
      { ask: 'Cái gì kéo đến?', right: 'mây đen', wrong: ['quần áo', 'đàn chim'] },
      {
        ask: 'Vì sao mẹ vội cất áo?',
        right: 'trời sắp mưa',
        wrong: ['trời nắng to', 'trời đã tối'],
      },
    ],
    says: { right: 'Trời sắp mưa, gió rất to.', wrong: 'Trời sắp mưa, gió lặng im.' },
  },
];
