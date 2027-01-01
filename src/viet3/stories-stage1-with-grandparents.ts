// Stories of stage 1. With a grandmother or a grandfather.
import type { ReadingText } from './reading-text';

export const STORIES_WITH_GRANDPARENTS: readonly ReadingText[] = [
  {
    title: 'Bà tập gọi điện',
    paragraphs: [
      [
        'Anh trai của Lan Anh đi học xa, bà nhớ cháu lắm.',
        'Lan Anh chỉ cho bà cách gọi điện thấy cả hình.',
        'Bà gật gù, nhưng hôm sau lại quên phải bấm vào đâu.',
      ],
      [
        'Lan Anh viết từng bước ra một tờ giấy cho bà.',
        'Bà đưa tờ giấy ra xa, rồi đưa lại gần, vẫn không đọc được.',
        'Thì ra chữ nhỏ quá, bà nhìn không rõ.',
      ],
      [
        'Lan Anh lấy bút màu, vẽ hai hình thật to thay cho chữ.',
        'Hình đầu là nút gọi màu xanh, hình thứ hai là khuôn mặt anh trai.',
      ],
      [
        'Tối ấy, bà tự bấm máy một mình.',
        'Anh trai vừa hiện lên đã reo to: "Bà giỏi quá!"',
        'Bà cười, giơ tờ giấy có hai hình vẽ lên khoe.',
      ],
    ],
    plain: [
      {
        ask: 'Bà quên cách bấm khi nào?',
        right: 'ngay hôm sau',
        wrong: ['ngay tối ấy', 'một tuần sau'],
        told: [2, 3],
      },
      {
        ask: 'Lan Anh vẽ hình bằng gì?',
        right: 'bằng bút màu',
        wrong: ['bằng bút chì', 'bằng phấn trắng'],
        told: [7, 8],
      },
      {
        ask: 'Hình thứ hai vẽ gì?',
        right: 'khuôn mặt anh trai',
        wrong: ['nút gọi màu xanh', 'chiếc điện thoại'],
        told: [7, 8],
      },
    ],
    deep: [
      {
        ask: 'Lan Anh giúp bà bằng cách nào trước tiên?',
        right: 'chỉ cho bà cách bấm',
        wrong: ['viết từng bước ra giấy', 'vẽ hai hình thật to'],
        told: [2, 3],
      },
      {
        ask: 'Vì sao bà không đọc được tờ giấy?',
        right: 'Chữ trên giấy nhỏ quá.',
        wrong: ['Bà để quên kính ở quê.', 'Đèn trong nhà tối quá.'],
        told: [5, 6],
      },
      {
        ask: 'Vì sao tối ấy bà tự bấm máy được?',
        right: 'Hình vẽ to, bà nhìn rõ.',
        wrong: ['Bà đã thuộc các bước.', 'Lan Anh ngồi cạnh nhắc.'],
        told: [7, 9],
      },
    ],
  },
  {
    title: 'Vườn cải của ông',
    paragraphs: [
      [
        'Cuối tuần, Lan về quê với ông.',
        'Sáng ra, luống cải non của ông bị thủng lỗ chỗ.',
        'Lan tìm khắp luống mà không thấy con sâu nào.',
      ],
      [
        'Ông bảo: "Thủ phạm chỉ ra ngoài vào ban đêm thôi."',
        'Tối đó, hai ông cháu cầm đèn pin ra vườn.',
        'Trên lá cải, mấy chục con ốc sên đang thong thả ăn.',
      ],
      [
        'Lan đeo găng tay, nhặt từng con bỏ vào xô.',
        'Ông xách cái xô ra bãi cỏ xa vườn rồi thả chúng đi.',
        'Hai ông cháu còn dọn đống gạch vỡ, chỗ ốc sên trốn ban ngày.',
      ],
      [
        'Tuần sau, ông gọi điện khoe luống cải đã ra lá mới.',
        'Lan hỏi ngay: "Lá mới có bị thủng không ông?"',
        'Ông cười: "Chỉ có một lỗ thôi, bé bằng hạt đậu!"',
      ],
    ],
    plain: [
      {
        ask: 'Luống cải của ông bị làm sao?',
        right: 'lá bị thủng lỗ',
        wrong: ['lá bị héo vàng', 'cây bị đổ rạp'],
        told: [1, 2],
      },
      {
        ask: 'Trên lá cải có bao nhiêu con ốc sên?',
        right: 'mấy chục con',
        wrong: ['vài ba con', 'mấy trăm con'],
        told: [5, 6],
      },
      {
        ask: 'Ông thả ốc sên ở đâu?',
        right: 'ở bãi cỏ xa vườn',
        wrong: ['ở bờ ao cuối làng', 'ở ruộng lúa xa nhà'],
        told: [7, 8],
      },
    ],
    deep: [
      {
        ask: 'Vì sao buổi sáng Lan không thấy ốc sên?',
        right: 'Chúng chỉ ra ngoài ban đêm.',
        wrong: ['Chúng nấp dưới các lá cải.', 'Chúng vùi mình trong đất.'],
        told: [3, 4],
      },
      {
        ask: 'Hai ông cháu dọn đống gạch vỡ để làm gì?',
        right: 'để ốc sên hết chỗ trốn',
        wrong: ['để có chỗ trồng thêm cải', 'để đường ra vườn dễ đi'],
        told: [8, 9],
      },
      {
        ask: 'Việc nào xảy ra sau cùng?',
        right: 'Luống cải ra lá mới.',
        wrong: ['Lan nhặt ốc sên vào xô.', 'Hai ông cháu dọn gạch vỡ.'],
        told: [9, 10],
      },
    ],
  },
  {
    title: 'Chuyến xe buýt',
    paragraphs: [
      [
        'Lần đầu tiên, Bảo An được bà cho đi xe buýt.',
        'Hai bà cháu định xuống bến thứ năm, cạnh công viên.',
        'Cứ qua một bến, Bảo An lại gập một ngón tay.',
      ],
      [
        'Xe đông dần, một cô bế em bé bước lên mà không còn ghế.',
        'Bảo An đứng dậy nhường chỗ rồi nắm chặt tay vịn.',
        'Em bé cười toe, Bảo An làm trò cho em cười mãi.',
      ],
      [
        'Đến lúc nhìn ra cửa kính, công viên đã ở phía sau.',
        'Bà không trách, chỉ bảo xuống bến kế tiếp rồi đi bộ quay lại.',
        'Hai bà cháu đi qua một phố bán toàn đèn giấy và chong chóng.',
      ],
      [
        'Bà mua cho Bảo An một chiếc chong chóng đỏ.',
        'Bảo An thì thầm: "Lần sau mình lại đi quá một bến nhé bà!"',
      ],
    ],
    plain: [
      {
        ask: 'Công viên ở cạnh bến nào?',
        right: 'bến thứ năm',
        wrong: ['bến thứ ba', 'bến thứ bảy'],
        told: [2, 3],
      },
      {
        ask: 'Bảo An nhường ghế cho ai?',
        right: 'một cô bế em bé',
        wrong: ['một bà cụ đi chợ', 'một bạn đeo cặp'],
        told: [4, 5],
      },
      {
        ask: 'Bà mua cho Bảo An thứ gì?',
        right: 'chiếc chong chóng',
        wrong: ['chiếc đèn giấy', 'chiếc bánh nướng'],
        told: [9, 10],
      },
    ],
    deep: [
      {
        ask: 'Bảo An gập ngón tay để làm gì?',
        right: 'để đếm số bến đã qua',
        wrong: ['để đếm người lên xe', 'để đếm số ghế trống'],
        told: [2, 3],
      },
      {
        ask: 'Vì sao Bảo An quên gập ngón tay?',
        right: 'Bạn ấy mải chơi với em bé.',
        wrong: ['Bạn ấy ngủ quên trên ghế.', 'Bạn ấy mải nhìn công viên.'],
        told: [6, 7],
      },
      {
        ask: 'Hai bà cháu xuống xe ở bến nào?',
        right: 'bến thứ sáu',
        wrong: ['bến thứ năm', 'bến thứ tư'],
        told: [7, 8],
      },
    ],
  },
];
