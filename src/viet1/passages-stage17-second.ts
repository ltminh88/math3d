// Part of the animal stories of stage 17; see passages-stage17.ts.
import type { Passage } from './passage';

export const STAGE17_SECOND: readonly Passage[] = [
  {
    sentences: ['Thỏ quét sân rồi nhặt lá khô.', 'Chiều về, nó bỏ lá vào giỏ.'],
    pictures: ['🐰', '🍃'],
    questions: [
      { ask: 'Thỏ nhặt gì?', right: 'lá khô', wrong: ['sân', 'giỏ'] },
      { ask: 'Thỏ bỏ lá vào giỏ khi nào?', right: 'chiều về', wrong: ['ban sáng', 'lúc trưa'] },
    ],
    idea: {
      right: 'Thỏ nhặt lá bỏ vào giỏ.',
      wrong: ['Thỏ nhặt hoa bỏ vào giỏ.', 'Mèo nhặt lá bỏ vào giỏ.'],
    },
    events: ['quét sân', 'nhặt lá', 'bỏ vào giỏ'],
  },
  {
    sentences: ['Chó tưới hoa, bạn thỏ ngửi hồng.', 'Nó gọi mèo ra ngắm hoa.'],
    pictures: ['🐶', '🌸'],
    questions: [
      { ask: 'Chó tưới gì?', right: 'hoa', wrong: ['hồng', 'cỏ'] },
      { ask: 'Chó gọi ai ra ngắm hoa?', right: 'mèo', wrong: ['thỏ', 'gà'] },
    ],
    idea: {
      right: 'Chó gọi mèo ngắm hoa.',
      wrong: ['Chó gọi thỏ ngắm hoa.', 'Mèo gọi chó ngắm hoa.'],
    },
    events: ['tưới hoa', 'ngửi hồng', 'gọi mèo'],
  },
  {
    sentences: ['Vịt nhặt lá sen bên ao.', 'Nó che lá cho đàn con ngủ.'],
    pictures: ['🦆', '🍃'],
    questions: [
      { ask: 'Vịt nhặt gì?', right: 'lá sen', wrong: ['hồ', 'đàn con'] },
      { ask: 'Vịt che lá cho ai?', right: 'đàn con', wrong: ['đàn gà', 'đàn cá'] },
    ],
    idea: { right: 'Vịt che lá cho con.', wrong: ['Vịt che hoa cho con.', 'Gà che lá cho con.'] },
    events: ['nhặt lá', 'che lá', 'con ngủ'],
  },
  {
    sentences: ['Ếch qua cầu rồi ghé nhà bạn.', 'Chiều về, nó mang bánh cho mẹ.'],
    pictures: ['🐸', '🌉'],
    questions: [
      { ask: 'Ếch qua đâu?', right: 'cầu', wrong: ['ao', 'sông'] },
      { ask: 'Ếch mang bánh về khi nào?', right: 'chiều về', wrong: ['ban sáng', 'lúc trưa'] },
    ],
    idea: {
      right: 'Ếch ghé nhà bạn chơi.',
      wrong: ['Ếch ghé nhà bà chơi.', 'Cóc ghé nhà bạn chơi.'],
    },
    events: ['qua cầu', 'ghé nhà bạn', 'mang bánh'],
  },
  {
    sentences: ['Sóc hái cà chua, bạn thỏ hái táo.', 'Nó rửa cà chua mời bạn chim.'],
    pictures: ['🐿️', '🍅'],
    questions: [
      { ask: 'Sóc rửa gì?', right: 'cà chua', wrong: ['quả táo', 'quả cam'] },
      { ask: 'Sóc mời ai ăn cà chua?', right: 'bạn chim', wrong: ['bạn thỏ', 'bạn mèo'] },
    ],
    idea: {
      right: 'Sóc mời chim ăn cà chua.',
      wrong: ['Sóc mời chim ăn quả táo.', 'Thỏ mời chim ăn cà chua.'],
    },
    events: ['hái cà chua', 'rửa cà chua', 'mời bạn chim'],
  },
  {
    sentences: ['Gấu giặt dép rồi phơi ngoài sân.', 'Tối đến, nó cất dép vào tủ.'],
    pictures: ['🐻', '🩴'],
    questions: [
      { ask: 'Gấu giặt gì?', right: 'dép', wrong: ['sân', 'tủ'] },
      { ask: 'Gấu cất dép khi nào?', right: 'tối đến', wrong: ['sáng sớm', 'chiều về'] },
    ],
    idea: {
      right: 'Gấu giặt dép rồi cất đi.',
      wrong: ['Gấu giặt áo rồi cất đi.', 'Mèo giặt dép rồi cất đi.'],
    },
    events: ['giặt dép', 'phơi dép', 'cất dép'],
  },
  {
    sentences: ['Thỏ lấy mật ong trong hũ.', 'Nó pha nước mật mời bà uống.'],
    pictures: ['🐰', '🍯'],
    questions: [
      { ask: 'Thỏ lấy gì?', right: 'mật ong', wrong: ['nước mật', 'sữa bò'] },
      { ask: 'Thỏ mời ai uống nước mật?', right: 'bà', wrong: ['mẹ', 'ông'] },
    ],
    idea: {
      right: 'Thỏ pha nước mật mời bà.',
      wrong: ['Thỏ pha nước cam mời bà.', 'Ong pha nước mật mời bà.'],
    },
    events: ['lấy mật', 'pha nước', 'mời bà'],
  },
  {
    sentences: ['Chó qua cầu rồi chạy ra bãi cỏ.', 'Nó vui vẻ đá bóng với bạn mèo.'],
    pictures: ['🐶', '🌉'],
    questions: [
      { ask: 'Chó qua đâu?', right: 'cầu', wrong: ['bãi cỏ', 'sân trường'] },
      { ask: 'Chó đá bóng thế nào?', right: 'vui vẻ', wrong: ['lặng lẽ', 'chậm rãi'] },
    ],
    idea: {
      right: 'Chó đá bóng với mèo.',
      wrong: ['Chó đá bóng với thỏ.', 'Mèo đá bóng với chó.'],
    },
    events: ['qua cầu', 'chạy ra cỏ', 'đá bóng'],
  },
  {
    sentences: ['Vịt hái hoa bên bờ ao.', 'Nó tặng hoa cho mẹ lúc chiều về.'],
    pictures: ['🦆', '🌸'],
    questions: [
      { ask: 'Vịt hái gì?', right: 'hoa', wrong: ['ao', 'cỏ'] },
      { ask: 'Vịt tặng hoa khi nào?', right: 'chiều về', wrong: ['sáng sớm', 'ban trưa'] },
    ],
    idea: { right: 'Vịt tặng hoa cho mẹ.', wrong: ['Vịt tặng lá cho mẹ.', 'Gà tặng hoa cho mẹ.'] },
    events: ['hái hoa', 'chiều về', 'tặng hoa'],
  },
  {
    sentences: ['Ếch trồng cà chua ngoài vườn.', 'Mưa xuống, nó che lá cho cây.'],
    pictures: ['🐸', '🍅'],
    questions: [
      { ask: 'Ếch trồng gì?', right: 'cà chua', wrong: ['lá', 'vườn'] },
      { ask: 'Vì sao ếch che lá?', right: 'mưa xuống', wrong: ['trời nắng', 'gió to'] },
    ],
    idea: {
      right: 'Ếch che lá cho cà chua.',
      wrong: ['Ếch che hoa cho cà chua.', 'Cóc che lá cho cà chua.'],
    },
    events: ['trồng cà chua', 'mưa xuống', 'che lá'],
  },
];
