// Stories of stage 1. In the street, at the market and at a fair.
import type { ReadingText } from './reading-text';

export const STORIES_AROUND_THE_CORNER: readonly ReadingText[] = [
  {
    title: 'Buổi sáng ở chợ',
    paragraphs: [
      [
        'Sáng thứ Bảy, Bình theo mẹ ra chợ đầu làng.',
        'Mẹ nhờ Bình sang hàng bên mua một mớ rau muống.',
        'Mớ rau giá mười nghìn, Bình đưa cô bán rau tờ hai mươi nghìn.',
      ],
      [
        'Cô trả lại tiền rồi vội quay sang người khác.',
        'Đi được mấy bước, Bình đếm lại thì thấy hai tờ mười nghìn.',
        'Hai tờ tiền mới dính chặt vào nhau nên cô không biết.',
      ],
      [
        'Bình nhìn sang quầy kem một lát, rồi quay lại hàng rau.',
        'Cô bán rau cảm ơn và dúi vào tay Bình một quả ổi.',
        'Bình lắc đầu, nhưng cô cứ bảo cầm lấy.',
      ],
      ['Nghe kể, mẹ không nói gì, chỉ xoa đầu Bình.', 'Về nhà, hai mẹ con rửa quả ổi rồi bổ đôi.'],
    ],
    plain: [
      {
        ask: 'Mẹ nhờ Bình mua gì?',
        right: 'một mớ rau muống',
        wrong: ['một quả ổi', 'một que kem'],
        told: [1, 2],
      },
      {
        ask: 'Mớ rau giá bao nhiêu?',
        right: 'mười nghìn đồng',
        wrong: ['hai mươi nghìn đồng', 'năm nghìn đồng'],
        told: [2, 3],
      },
      {
        ask: 'Cô bán rau tặng Bình thứ gì?',
        right: 'một quả ổi',
        wrong: ['một que kem', 'một mớ rau'],
        told: [8, 9],
      },
    ],
    deep: [
      {
        ask: 'Bình biết cô trả thừa tiền khi nào?',
        right: 'khi đã đi được mấy bước',
        wrong: ['khi còn đứng ở hàng rau', 'khi hai mẹ con về tới nhà'],
        told: [4, 5],
      },
      {
        ask: 'Vì sao cô bán rau trả thừa tiền?',
        right: 'Hai tờ tiền dính vào nhau.',
        wrong: ['Cô nhớ nhầm giá mớ rau.', 'Bình đưa cô thừa tiền.'],
        told: [5, 6],
      },
      {
        ask: 'Việc Bình quay lại hàng rau cho thấy điều gì?',
        right: 'Bình rất thật thà.',
        wrong: ['Bình rất vội vàng.', 'Bình rất thích ổi.'],
        told: [7, 8],
      },
    ],
  },
  {
    title: 'Vị khách bốn chân',
    paragraphs: [
      [
        'Tan học về, Nam thấy một chú chó nhỏ nằm trước cổng nhà.',
        'Cổ nó đeo chiếc vòng xanh ghi chữ "Mực".',
        'Nam gọi tên, nó vẫy đuôi nhưng không chịu đi đâu.',
      ],
      [
        'Nam mang cho nó bát nước rồi vào gọi bố.',
        'Hai bố con hỏi mấy nhà bên cạnh, chẳng ai biết chú chó ấy.',
        'Bố chụp ảnh nó, in ra rồi dán ở đầu ngõ.',
      ],
      [
        'Gần tối, một bạn gái chạy tới, mắt đỏ hoe.',
        'Vừa thấy bạn, chú chó đã nhảy cẫng lên.',
        'Bạn ấy là Thu Hà, hôm qua mới chuyển tới cuối ngõ.',
      ],
      [
        'Thì ra chú chó chưa quen đường nên đi lạc.',
        'Từ hôm ấy, chiều nào Nam và Thu Hà cũng dắt nó đi dạo.',
      ],
    ],
    plain: [
      {
        ask: 'Nam gặp chú chó ở đâu?',
        right: 'trước cổng nhà',
        wrong: ['trước cổng trường', 'ở cuối ngõ'],
        told: [1, 2],
      },
      {
        ask: 'Bố dán ảnh chú chó ở đâu?',
        right: 'ở đầu ngõ',
        wrong: ['ở cuối ngõ', 'ở cổng trường'],
        told: [5, 6],
      },
      {
        ask: 'Chú chó là của ai?',
        right: 'của Thu Hà',
        wrong: ['của Nam', 'của nhà bên cạnh'],
        told: [8, 9],
      },
    ],
    deep: [
      {
        ask: 'Nam làm gì trước khi gọi bố?',
        right: 'mang nước cho chú chó',
        wrong: ['hỏi mấy nhà bên cạnh', 'chụp ảnh chú chó'],
        told: [4, 5],
      },
      {
        ask: 'Vì sao chú chó nhảy cẫng lên?',
        right: 'Nó nhận ra chủ của mình.',
        wrong: ['Nó được Nam cho ăn.', 'Nó muốn vào nhà Nam.'],
        told: [7, 8],
      },
      {
        ask: 'Vì sao hàng xóm không biết chú chó?',
        right: 'Chủ của nó mới chuyển tới.',
        wrong: ['Nó không đeo vòng ở cổ.', 'Nó lạc từ làng khác sang.'],
        told: [9, 10],
      },
    ],
  },
  {
    title: 'Ở hội chợ đồ chơi',
    paragraphs: [
      [
        'Chủ Nhật, Chi theo mẹ đi hội chợ đồ chơi.',
        'Hai mẹ con mặc áo vàng giống nhau cho dễ nhận ra.',
        'Mải xem con rối nhảy múa, Chi buông tay mẹ lúc nào không hay.',
      ],
      [
        'Ngẩng lên, em thấy xung quanh toàn người lạ.',
        'Chi muốn chạy đi tìm, nhưng nhớ lời mẹ dặn phải đứng yên.',
        'Em đứng sát quầy rối và nói với cô bán hàng.',
      ],
      [
        'Cô hỏi tên hai mẹ con rồi nhờ loa gọi giúp.',
        'Cô còn cho Chi đứng lên một chiếc bục gỗ thấp.',
      ],
      [
        'Lát sau, một chiếc áo vàng rẽ đám đông chạy tới.',
        'Mẹ ôm chặt lấy Chi, trán ướt đẫm mồ hôi.',
        'Trước khi về, hai mẹ con cảm ơn cô bán rối mãi.',
      ],
    ],
    plain: [
      {
        ask: 'Hai mẹ con mặc áo màu gì?',
        right: 'màu vàng',
        wrong: ['màu đỏ', 'màu xanh'],
        told: [1, 2],
      },
      {
        ask: 'Chi nhờ ai giúp?',
        right: 'cô bán rối',
        wrong: ['cô soát vé', 'một bạn nhỏ'],
        told: [5, 6],
      },
      {
        ask: 'Chi được đứng lên cái gì?',
        right: 'chiếc bục gỗ',
        wrong: ['chiếc ghế nhựa', 'chiếc bàn đá'],
        told: [7, 8],
      },
    ],
    deep: [
      {
        ask: 'Vì sao Chi lạc mẹ?',
        right: 'Chi mải xem con rối.',
        wrong: ['Mẹ mải mua đồ chơi.', 'Chi chạy đi tìm bạn.'],
        told: [3, 4],
      },
      {
        ask: 'Nhớ lời mẹ dặn, Chi đã không làm gì?',
        right: 'không chạy đi tìm mẹ',
        wrong: ['không nói với ai', 'không đứng gần quầy rối'],
        told: [5, 6],
      },
      {
        ask: 'Cô cho Chi đứng cao lên để làm gì?',
        right: 'để mẹ dễ thấy áo của Chi',
        wrong: ['để Chi xem rối cho rõ', 'để Chi nói vào loa'],
        told: [8, 9],
      },
    ],
  },
];
