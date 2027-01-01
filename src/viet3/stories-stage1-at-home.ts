// Stories of stage 1. At home.
import type { ReadingText } from './reading-text';

export const STORIES_AT_HOME: readonly ReadingText[] = [
  {
    title: 'Chiếc đèn ông sao',
    paragraphs: [
      [
        'Chiều rằm, Lan lấy chiếc đèn ông sao trên nóc tủ xuống.',
        'Con mèo nhảy theo, móng vuốt cào rách một cánh giấy đỏ.',
        'Sắp tới giờ rước đèn rồi, Lan buồn thiu.',
      ],
      [
        'Anh Tú mở ngăn kéo tìm giấy đỏ để dán lại.',
        'Trong ngăn kéo chỉ còn một tờ giấy gói quà màu vàng.',
        'Lan ngần ngại: "Đèn hai màu thì có lạ quá không anh?"',
        'Tú cười, cắt giấy vàng rồi dán kín chỗ rách.',
      ],
      [
        'Tối hôm đó, sân đình có mấy chục chiếc đèn đỏ giống hệt nhau.',
        'Mẹ đứng ở xa vẫn nhận ra Lan nhờ cánh sao màu vàng.',
      ],
      ['Mấy bạn nhỏ xúm lại hỏi Lan mua đèn ở đâu.', 'Lan chỉ vào anh Tú rồi cười tít mắt.'],
    ],
    plain: [
      {
        ask: 'Con mèo cào rách cái gì?',
        right: 'cánh của chiếc đèn',
        wrong: ['tấm rèm cửa', 'tay áo của Lan'],
        told: [1, 2],
      },
      {
        ask: 'Giấy Tú dùng để dán vốn là giấy gì?',
        right: 'giấy gói quà',
        wrong: ['giấy vẽ tranh', 'giấy báo cũ'],
        told: [4, 5],
      },
      {
        ask: 'Mọi người rước đèn ở đâu?',
        right: 'ở sân đình',
        wrong: ['ở sân trường', 'ở sân nhà Lan'],
        told: [8, 9],
      },
    ],
    deep: [
      {
        ask: 'Tú làm việc gì trước tiên?',
        right: 'tìm giấy đỏ',
        wrong: ['cắt giấy vàng', 'mua giấy mới'],
        told: [4, 5],
      },
      {
        ask: 'Vì sao Lan ngại dán giấy vàng?',
        right: 'Sợ đèn hai màu trông lạ.',
        wrong: ['Sợ mèo lại cào rách.', 'Sợ giấy vàng quá mỏng.'],
        told: [5, 6],
      },
      {
        ask: 'Nhờ đâu mẹ nhận ra Lan?',
        right: 'Chỉ đèn của Lan có cánh vàng.',
        wrong: ['Đèn của Lan to nhất sân.', 'Lan đứng ngay cạnh mẹ.'],
        told: [8, 9],
      },
    ],
  },
  {
    title: 'Chùm chìa khoá',
    paragraphs: [
      [
        'Sáng Chủ Nhật, cả nhà Bảo An chuẩn bị về quê thăm bà.',
        'Đồ đạc đã xếp xong mà bố không thấy chìa khoá xe đâu.',
      ],
      [
        'Bố lục hết các túi áo, mẹ cúi xuống tìm dưới gầm bàn.',
        'Bảo An thì ngồi yên, cố nhớ xem tối qua bố làm những gì.',
        'Tối qua, bố đi làm về, tay xách một túi cam to.',
        'Bố cất túi cam vào tủ lạnh rồi mới cởi áo khoác.',
      ],
      [
        'Bảo An chạy vào bếp, mở tủ lạnh ra.',
        'Chùm chìa khoá nằm dưới đáy túi cam, lạnh ngắt.',
        'Cả nhà cười ồ, còn bố thì gãi đầu.',
      ],
      [
        'Hôm sau, bố đóng một chiếc móc gỗ cạnh cửa ra vào.',
        'Từ đó, hễ về tới nhà là bố treo chìa khoá lên móc.',
      ],
    ],
    plain: [
      {
        ask: 'Cả nhà Bảo An định đi đâu?',
        right: 'về quê thăm bà',
        wrong: ['ra bến xe đón bà', 'sang nhà bác chơi'],
        told: [1, 2],
      },
      {
        ask: 'Mẹ tìm chìa khoá ở đâu?',
        right: 'dưới gầm bàn',
        wrong: ['trong túi áo', 'trong tủ lạnh'],
        told: [2, 3],
      },
      {
        ask: 'Bảo An tìm thấy chìa khoá ở đâu?',
        right: 'dưới đáy túi cam',
        wrong: ['trong túi áo khoác', 'trên chiếc móc gỗ'],
        told: [7, 8],
      },
    ],
    deep: [
      {
        ask: 'Nhờ đâu Bảo An tìm ra chìa khoá?',
        right: 'Bạn ấy nhớ lại việc tối qua.',
        wrong: ['Bạn ấy lục hết các túi áo.', 'Bạn ấy hỏi mẹ từng chỗ một.'],
        told: [4, 6],
      },
      {
        ask: 'Tối qua, bố làm việc nào trước?',
        right: 'cất túi cam',
        wrong: ['cởi áo khoác', 'treo chìa khoá'],
        told: [5, 6],
      },
      {
        ask: 'Bố đóng chiếc móc gỗ để làm gì?',
        right: 'để khỏi quên chỗ cất chìa khoá',
        wrong: ['để treo áo khoác cho gọn', 'để treo bức tranh cho đẹp'],
        told: [10, 11],
      },
    ],
  },
  {
    title: 'Đêm mất điện',
    paragraphs: [
      [
        'Cả nhà Thu Hà đang ăn tối thì mất điện.',
        'Em bé giật mình, khóc ré lên vì sợ tối.',
        'Bố bật đèn pin, đặt lên bàn, chiếu vào tường.',
      ],
      [
        'Bóng mẹ in trên tường, to gấp mấy lần người thật.',
        'Thu Hà thử chụm hai bàn tay lại trước đèn.',
        'Trên tường hiện ra một con chim đang vỗ cánh.',
        'Em bé nín khóc, tròn mắt nhìn.',
      ],
      [
        'Bố làm con cua, mẹ làm con thỏ vểnh hai tai.',
        'Cả nhà thay nhau kể chuyện về chim, cua và thỏ.',
      ],
      [
        'Chuyện đang đến đoạn hay nhất thì đèn trong nhà sáng lại.',
        'Thu Hà chạy ra tắt đèn điện để nghe nốt phần cuối.',
      ],
    ],
    plain: [
      {
        ask: 'Cả nhà đang làm gì thì mất điện?',
        right: 'ăn tối',
        wrong: ['kể chuyện', 'xem ti vi'],
        told: [1, 2],
      },
      {
        ask: 'Thu Hà làm bóng con gì trên tường?',
        right: 'con chim',
        wrong: ['con thỏ', 'con cua'],
        told: [5, 6],
      },
      { ask: 'Ai làm bóng con thỏ?', right: 'mẹ', wrong: ['bố', 'em bé'], told: [8, 9] },
    ],
    deep: [
      {
        ask: 'Vừa mất điện, việc gì xảy ra trước tiên?',
        right: 'Em bé khóc ré lên.',
        wrong: ['Bố bật đèn pin.', 'Mẹ thắp ngọn nến.'],
        told: [1, 2],
      },
      {
        ask: 'Vì sao em bé hết khóc?',
        right: 'Em mải nhìn bóng trên tường.',
        wrong: ['Em được mẹ bế ra sân.', 'Nhà đã có điện trở lại.'],
        told: [6, 7],
      },
      {
        ask: 'Có điện rồi, vì sao Thu Hà tắt đèn điện?',
        right: 'Bạn ấy muốn nghe hết chuyện.',
        wrong: ['Bạn ấy muốn đi ngủ sớm.', 'Bạn ấy muốn dỗ em bé.'],
        told: [10, 11],
      },
    ],
  },
];
