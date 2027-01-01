// Stories of stage 1. At school, when the lessons are over.
import type { ReadingText } from './reading-text';

export const STORIES_AFTER_LESSONS: readonly ReadingText[] = [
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
        ask: 'Chiều hôm đó, việc nào xảy ra sau cùng?',
        right: 'Hà che ô về nhà mình.',
        wrong: ['Hai bạn cùng về nhà Bình.', 'Bình đưa ô cho Hà.'],
        told: [8, 9],
      },
      { ask: 'Ai viết tấm thiệp?', right: 'Hà', wrong: ['Bình', 'mẹ của Hà'], told: [10, 11] },
    ],
  },
  {
    title: 'Thủ môn dự bị',
    paragraphs: [
      [
        'Lớp của Bình đá bóng với lớp bên cạnh.',
        'Bình là thủ môn dự bị nên chỉ ngồi ghế xem.',
        'Ngồi không cũng buồn, cậu ghi lại từng cú sút vào vở.',
      ],
      [
        'Giữa trận, Nam bắt bóng bị đau ngón tay, phải ra ngoài.',
        'Bình đeo găng vào sân, tim đập thình thịch.',
        'Hai đội đang hoà thì đội bạn được đá phạt đền.',
      ],
      [
        'Bạn áo số bảy đặt bóng xuống, lùi lại lấy đà.',
        'Bình chợt nhớ trong vở, cả ba lần bạn ấy đều sút sát đất.',
        'Cậu hạ thấp người và ôm gọn quả bóng.',
      ],
      [
        'Trận đấu kết thúc, hai đội vẫn hoà.',
        'Nam giơ ngón tay băng trắng lên: "Cho tớ mượn quyển vở nhé!"',
      ],
    ],
    plain: [
      {
        ask: 'Ngồi trên ghế, Bình làm gì?',
        right: 'ghi lại các cú sút',
        wrong: ['hò reo cho đội nhà', 'vẽ các bạn đá bóng'],
        told: [2, 3],
      },
      {
        ask: 'Nam bị đau ở đâu?',
        right: 'ở ngón tay',
        wrong: ['ở đầu gối', 'ở bàn chân'],
        told: [4, 5],
      },
      {
        ask: 'Bạn nào đá quả phạt đền?',
        right: 'bạn áo số bảy',
        wrong: ['bạn áo số ba', 'bạn áo số mười'],
        told: [6, 7],
      },
    ],
    deep: [
      {
        ask: 'Việc nào xảy ra ngay trước khi Bình vào sân?',
        right: 'Nam phải ra ngoài.',
        wrong: ['Đội bạn đá phạt đền.', 'Bình ôm gọn quả bóng.'],
        told: [4, 5],
      },
      {
        ask: 'Nhờ đâu Bình biết phải hạ thấp người?',
        right: 'Cậu nhớ các cú sút trước.',
        wrong: ['Nam đứng ngoài nhắc cậu.', 'Bạn áo số bảy nhìn xuống.'],
        told: [8, 9],
      },
      {
        ask: 'Nếu Bình để lọt bóng thì trận đấu ra sao?',
        right: 'Lớp của Bình thua.',
        wrong: ['Hai lớp vẫn hoà.', 'Hai lớp đá lại từ đầu.'],
        told: [9, 10],
      },
    ],
  },
  {
    title: 'Giọng nói sau tấm rèm',
    paragraphs: [
      [
        'Tối thứ Sáu, lớp của Hải Yến diễn kịch ở sân trường.',
        'Hải Yến đóng vai nàng mây, phải nói rất nhiều.',
        'Sáng hôm đó, bạn ấy đau họng, nói không ra tiếng.',
      ],
      [
        'Cả nhóm lo lắng, vì không ai khác mặc vừa bộ áo mây.',
        'Thu Hà là người nhắc vở nên thuộc hết lời của mọi vai.',
        'Bạn ấy nảy ra một ý: Hải Yến cứ diễn, còn mình nói sau rèm.',
      ],
      [
        'Tối đến, nàng mây bay lượn trên sân khấu.',
        'Lời nói vang lên khớp với từng cử chỉ.',
        'Khán giả vỗ tay rào rào, chẳng ai thấy có gì lạ.',
      ],
      [
        'Lúc chào mọi người, Hải Yến kéo Thu Hà ra đứng cạnh mình.',
        'Lần này ai cũng hiểu ra và vỗ tay to hơn nữa.',
      ],
    ],
    plain: [
      {
        ask: 'Buổi diễn kịch vào lúc nào?',
        right: 'tối thứ Sáu',
        wrong: ['sáng thứ Sáu', 'tối thứ Bảy'],
        told: [1, 2],
      },
      {
        ask: 'Sáng hôm đó, Hải Yến bị làm sao?',
        right: 'đau họng',
        wrong: ['đau chân', 'quên lời'],
        told: [2, 3],
      },
      {
        ask: 'Ai thuộc lời của mọi vai?',
        right: 'Thu Hà',
        wrong: ['Hải Yến', 'cô giáo'],
        told: [5, 6],
      },
    ],
    deep: [
      {
        ask: 'Vì sao nhóm không đổi người đóng nàng mây?',
        right: 'Không ai khác mặc vừa áo.',
        wrong: ['Không ai khác muốn diễn.', 'Hải Yến không chịu đổi.'],
        told: [4, 5],
      },
      {
        ask: 'Vì sao khán giả không thấy có gì lạ?',
        right: 'Lời nói khớp với cử chỉ.',
        wrong: ['Hai bạn đứng cạnh nhau.', 'Hải Yến đã hết đau họng.'],
        told: [8, 9],
      },
      {
        ask: 'Khi nào khán giả biết có hai người cùng diễn?',
        right: 'lúc hai bạn ra chào',
        wrong: ['lúc nàng mây bay lượn', 'trước lúc mở màn'],
        told: [10, 11],
      },
    ],
  },
];
