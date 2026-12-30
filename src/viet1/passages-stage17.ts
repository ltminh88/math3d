// The animal stories of stage 17, written for this game: two sentences a
// story, animals doing as people do, two questions, the idea of the story
// and its three events in order. No story is retold from a book.
import type { Passage } from './passage';

export const STAGE17_PASSAGES: readonly Passage[] = [
  {
    sentences: ['Thỏ tưới hoa ngoài vườn.', 'Tưới xong, thỏ hái cà chua cho bà.'],
    pictures: ['🐰', '🌸'],
    questions: [
      { ask: 'Thỏ tưới gì?', right: 'hoa', wrong: ['cà chua', 'rau'] },
      { ask: 'Thỏ hái cà chua cho ai?', right: 'bà', wrong: ['thỏ', 'ông'] },
    ],
    idea: {
      right: 'Thỏ tưới hoa, hái cà chua.',
      wrong: ['Bà tưới hoa, hái cà chua.', 'Thỏ tưới rau, hái cà chua.'],
    },
    events: ['thỏ tưới hoa', 'thỏ hái cà chua', 'cà chua cho bà'],
  },
  {
    sentences: ['Chó tha dép ra sân phơi nắng.', 'Phơi xong, chó cất dép vào hiên.'],
    pictures: ['🐶', '🩴'],
    questions: [
      { ask: 'Chó tha gì ra sân?', right: 'dép', wrong: ['mũ', 'giày'] },
      { ask: 'Chó phơi dép ở đâu?', right: 'ngoài sân', wrong: ['hiên', 'trong nhà'] },
    ],
    idea: {
      right: 'Chó phơi dép ngoài sân.',
      wrong: ['Mèo phơi dép ngoài sân.', 'Chó phơi mũ ngoài sân.'],
    },
    events: ['chó tha dép', 'dép phơi nắng', 'chó cất dép'],
  },
  {
    sentences: ['Mèo dậy, gấp chăn cho em.', 'Gấp xong, mèo đặt gối lên giường.'],
    pictures: ['🐱', '🛏️'],
    questions: [
      { ask: 'Mèo gấp gì?', right: 'chăn', wrong: ['gối', 'khăn'] },
      { ask: 'Mèo đặt gối ở đâu?', right: 'lên giường', wrong: ['chăn', 'dưới ghế'] },
    ],
    idea: {
      right: 'Mèo gấp chăn cho em.',
      wrong: ['Thỏ gấp chăn cho em.', 'Mèo gấp khăn cho em.'],
    },
    events: ['mèo dậy', 'mèo gấp chăn', 'mèo đặt gối'],
  },
  {
    sentences: ['Vịt dẫn đàn con qua cầu.', 'Qua cầu xong, vịt đếm con bên ao.'],
    pictures: ['🦆', '🌊'],
    questions: [
      { ask: 'Vịt dẫn ai qua cầu?', right: 'đàn con', wrong: ['bầy gà', 'đàn cá'] },
      { ask: 'Vịt đếm con ở đâu?', right: 'bên ao', wrong: ['trên cầu', 'dưới cây'] },
    ],
    idea: { right: 'Vịt dẫn con qua cầu.', wrong: ['Gà dẫn con qua cầu.', 'Vịt dẫn con qua sân.'] },
    events: ['vịt dẫn con', 'vịt qua cầu', 'vịt đếm con'],
  },
  {
    sentences: ['Ếch nhảy qua vũng nước nhỏ.', 'Nhảy xong, ếch ngồi hát dưới lá sen.'],
    pictures: ['🐸', '🍃'],
    questions: [
      { ask: 'Ếch nhảy qua gì?', right: 'vũng nước', wrong: ['lá sen', 'bãi cỏ'] },
      { ask: 'Ếch ngồi hát ở đâu?', right: 'dưới lá sen', wrong: ['trên bờ ao', 'trong hang'] },
    ],
    idea: {
      right: 'Ếch nhảy qua vũng nước.',
      wrong: ['Cóc nhảy qua vũng nước.', 'Ếch bơi qua vũng nước.'],
    },
    events: ['ếch nhảy', 'qua vũng nước', 'ếch ngồi hát'],
  },
  {
    sentences: ['Chim tha rơm về tổ trên cây.', 'Tha xong, chim xếp rơm thành giường êm.'],
    pictures: ['🐦', '🌳'],
    questions: [
      { ask: 'Chim tha gì về tổ?', right: 'rơm', wrong: ['lá khô', 'cành nhỏ'] },
      { ask: 'Tổ chim ở đâu?', right: 'trên cây', wrong: ['dưới mái', 'tổ'] },
    ],
    idea: { right: 'Chim tha rơm về tổ.', wrong: ['Sóc tha rơm về tổ.', 'Chim tha lá về tổ.'] },
    events: ['chim tha rơm', 'chim về tổ', 'chim xếp rơm'],
  },
  {
    sentences: ['Sóc nhặt hạt dẻ dưới gốc cây.', 'Nhặt xong, sóc chia hạt cho bạn chim.'],
    pictures: ['🐿️', '🌳'],
    questions: [
      { ask: 'Sóc nhặt gì?', right: 'hạt dẻ', wrong: ['quả táo', 'hạt ngô'] },
      { ask: 'Sóc chia hạt cho ai?', right: 'bạn chim', wrong: ['bạn thỏ', 'bạn mèo'] },
    ],
    idea: {
      right: 'Sóc chia hạt cho chim.',
      wrong: ['Thỏ chia hạt cho chim.', 'Sóc giữ hạt cho mình.'],
    },
    events: ['sóc nhặt hạt', 'sóc chia hạt', 'hạt cho bạn chim'],
  },
  {
    sentences: ['Gấu bê thùng mật ong về nhà.', 'Về nhà xong, gấu chia mật cho ong nhỏ.'],
    pictures: ['🐻', '🍯'],
    questions: [
      { ask: 'Gấu bê gì về nhà?', right: 'thùng mật', wrong: ['thùng sữa', 'thùng táo'] },
      { ask: 'Gấu chia mật cho ai?', right: 'ong nhỏ', wrong: ['bạn thỏ', 'em gấu'] },
    ],
    idea: {
      right: 'Gấu chia mật cho ong.',
      wrong: ['Thỏ chia mật cho ong.', 'Gấu giữ mật cho mình.'],
    },
    events: ['gấu bê thùng', 'gấu về nhà', 'gấu chia mật'],
  },
  {
    sentences: ['Rùa bò chậm qua bãi cỏ.', 'Đến gốc hoa, rùa dừng lại ngắm hoa.'],
    pictures: ['🐢', '🌸'],
    questions: [
      { ask: 'Rùa bò qua đâu?', right: 'bãi cỏ', wrong: ['bờ ao', 'gốc hoa'] },
      { ask: 'Rùa dừng lại làm gì?', right: 'ngắm hoa', wrong: ['uống nước', 'ngủ trưa'] },
    ],
    idea: {
      right: 'Rùa ngắm hoa ở bãi cỏ.',
      wrong: ['Thỏ ngắm hoa ở bãi cỏ.', 'Rùa ngắm cỏ ở bãi hoa.'],
    },
    events: ['rùa bò qua cỏ', 'rùa đến gốc hoa', 'rùa ngắm hoa'],
  },
  {
    sentences: ['Ong bay quanh vườn hoa sáng nay.', 'Bay xong, ong về tổ kể chuyện.'],
    pictures: ['🐝', '🌸'],
    questions: [
      { ask: 'Ong bay quanh đâu?', right: 'vườn hoa', wrong: ['bãi cỏ', 'tổ'] },
      { ask: 'Ong về tổ làm gì?', right: 'kể chuyện', wrong: ['ngủ trưa', 'uống nước'] },
    ],
    idea: {
      right: 'Ong bay quanh vườn hoa.',
      wrong: ['Bướm bay quanh vườn hoa.', 'Ong bay quanh bãi cỏ.'],
    },
    events: ['ong bay quanh hoa', 'ong về tổ', 'ong kể chuyện'],
  },
];
