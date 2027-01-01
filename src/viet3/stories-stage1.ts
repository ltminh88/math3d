// Stage 1, "Truyện ngắn": short stories, each with a small trouble that is put right. Every story
// and every question is our own.
import type { ReadingText } from './reading-text';

export const STAGE1_STORIES: readonly ReadingText[] = [
  {
    title: 'Mưa giờ tan học',
    paragraphs: [
      [
        'Chiều thứ Sáu, trời bỗng đổ mưa to.',
        'Hà đứng ở cửa lớp, tay ôm cặp, mắt nhìn ra sân.',
        'Sáng nay mẹ dặn mang ô nhưng Hà quên mất.',
      ],
      [
        'Bình bước tới, đưa cho Hà chiếc ô màu xanh của mình.',
        'Bình bảo nhà bạn ấy ở ngay sau trường, chạy một lát là tới.',
        'Hà lắc đầu, vì như thế thì Bình sẽ ướt hết.',
        'Hai bạn nghĩ một lúc rồi cùng cười.',
      ],
      ['Thế là hai bạn đi chung ô về nhà Bình trước.', 'Sau đó, Hà mới che ô đi tiếp về nhà mình.'],
      [
        'Sáng thứ Hai, chiếc ô đã khô và được gấp gọn trên bàn của Bình.',
        'Bên cạnh ô là một tấm thiệp nhỏ ghi hai chữ "Cảm ơn".',
      ],
    ],
    plain: [
      {
        ask: 'Sáng thứ Sáu, Hà quên mang gì?',
        right: 'chiếc ô',
        wrong: ['cái cặp', 'áo mưa'],
        told: [2, 3],
      },
      {
        ask: 'Nhà Bình ở đâu?',
        right: 'ngay sau trường',
        wrong: ['cạnh nhà Hà', 'xa trường lắm'],
        told: [4, 5],
      },
      {
        ask: 'Sáng thứ Hai, chiếc ô nằm ở đâu?',
        right: 'trên bàn của Bình',
        wrong: ['trong cặp của Hà', 'ở ngay cửa lớp'],
        told: [10, 11],
      },
    ],
    deep: [
      {
        ask: 'Vì sao lúc đầu Hà không cầm ô về?',
        right: 'Hà sợ Bình bị ướt.',
        wrong: ['Hà chờ mẹ tới đón.', 'Hà thấy trời đã tạnh.'],
        told: [5, 6],
      },
      {
        ask: 'Hai bạn đi tới đâu trước?',
        right: 'nhà của Bình',
        wrong: ['nhà của Hà', 'cổng trường'],
        told: [8, 9],
      },
      { ask: 'Ai viết tấm thiệp?', right: 'Hà', wrong: ['Bình', 'mẹ của Hà'], told: [10, 11] },
    ],
  },
  {
    title: 'Cây đậu của Nam',
    paragraphs: [
      [
        'Đầu tháng Ba, mỗi bạn trong lớp gieo một hạt đậu vào cốc đất.',
        'Ba hôm sau, hạt của Nam nảy mầm sớm nhất lớp.',
        'Nam vui lắm, giờ ra chơi nào cũng chạy tới tưới thêm nước.',
      ],
      [
        'Được một tuần, lá đậu của Nam bỗng ngả vàng.',
        'Nam lo quá, định tưới nhiều hơn nữa.',
        'Chi ngồi bên cạnh chạm tay vào cốc rồi bảo: "Đất ướt sũng rồi này!"',
        'Hai bạn đem cốc đậu tới hỏi cô giáo.',
      ],
      [
        'Cô chỉ cho Nam thấy rễ cây ngập trong nước nên không thở được.',
        'Từ hôm đó, Nam chờ đất khô mới tưới, mỗi lần vài thìa nhỏ.',
        'Cậu còn đặt cốc cạnh cửa sổ cho cây có nắng.',
      ],
      [
        'Cuối tháng, cây đậu xanh trở lại và ra thêm mấy chiếc lá mới.',
        'Nam gọi Chi ra xem đầu tiên.',
      ],
    ],
    plain: [
      {
        ask: 'Hạt đậu của Nam nảy mầm khi nào?',
        right: 'sau ba hôm',
        wrong: ['sau một tuần', 'vào cuối tháng'],
        told: [1, 2],
      },
      {
        ask: 'Chi chạm tay vào cốc và thấy gì?',
        right: 'Đất ướt sũng.',
        wrong: ['Đất khô cong.', 'Rễ cây bị đứt.'],
        told: [5, 6],
      },
      {
        ask: 'Về sau, Nam đặt cốc đậu ở đâu?',
        right: 'cạnh cửa sổ',
        wrong: ['trên bàn cô giáo', 'ngoài sân trường'],
        told: [9, 10],
      },
    ],
    deep: [
      {
        ask: 'Việc nào xảy ra trước tiên?',
        right: 'Lá đậu ngả vàng.',
        wrong: ['Hai bạn hỏi cô giáo.', 'Nam đặt cốc cạnh cửa sổ.'],
        told: [4, 5],
      },
      {
        ask: 'Vì sao lá đậu ngả vàng?',
        right: 'Nam tưới nhiều nước quá.',
        wrong: ['Nam quên tưới nước.', 'Nam gieo hạt sâu quá.'],
        told: [7, 8],
      },
      {
        ask: 'Nam học được điều gì về cách tưới cây?',
        right: 'Đất khô thì mới tưới.',
        wrong: ['Tưới càng nhiều càng tốt.', 'Giờ ra chơi nào cũng tưới.'],
        told: [8, 9],
      },
    ],
  },
];
