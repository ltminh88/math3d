// Stories of stage 1. In the classroom.
import type { ReadingText } from './reading-text';

export const STORIES_IN_CLASS: readonly ReadingText[] = [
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
  {
    title: 'Vệt nước trên tranh',
    paragraphs: [
      [
        'Giờ mĩ thuật, cả lớp vẽ tranh về quê hương.',
        'Chi vẽ cánh đồng lúa chín và một con đường nhỏ.',
        'Tranh sắp xong thì Bảo An lỡ tay làm đổ cốc nước rửa bút.',
      ],
      [
        'Nước loang ra giữa cánh đồng thành một vệt xanh nhạt.',
        'Bảo An cuống lên xin lỗi, còn Chi suýt khóc.',
        'Chỉ còn mười phút, vẽ lại thì không kịp nữa.',
      ],
      [
        'Chi nhìn vệt nước một lúc, thấy nó giống một cái hồ.',
        'Thế là Chi vẽ thêm bờ cỏ, hoa sen và một chiếc thuyền.',
        'Bảo An xin được tô đàn vịt đang bơi.',
      ],
      [
        'Cuối giờ, cô giáo treo tranh lên bảng và khen cái hồ đẹp.',
        'Hai bạn nhìn nhau rồi kể cho cô nghe chuyện cốc nước.',
      ],
    ],
    plain: [
      { ask: 'Ai làm đổ cốc nước?', right: 'Bảo An', wrong: ['Chi', 'cô giáo'], told: [2, 3] },
      {
        ask: 'Khi nước đổ, giờ vẽ còn bao lâu?',
        right: 'mười phút',
        wrong: ['năm phút', 'nửa giờ'],
        told: [5, 6],
      },
      {
        ask: 'Bảo An tô phần nào của bức tranh?',
        right: 'đàn vịt',
        wrong: ['hoa sen', 'chiếc thuyền'],
        told: [8, 9],
      },
    ],
    deep: [
      {
        ask: 'Vì sao Chi không vẽ tranh mới?',
        right: 'Vì sắp hết giờ.',
        wrong: ['Vì hết giấy vẽ.', 'Vì cô không cho.'],
        told: [5, 6],
      },
      {
        ask: 'Nhờ đâu tranh của Chi có thêm cái hồ?',
        right: 'Vệt nước trông giống cái hồ.',
        wrong: ['Cô giáo dặn Chi vẽ cái hồ.', 'Quê của Chi có một cái hồ.'],
        told: [7, 8],
      },
      {
        ask: 'Cô giáo biết chuyện cốc nước khi nào?',
        right: 'sau khi khen bức tranh',
        wrong: ['ngay lúc nước bị đổ', 'trước khi treo tranh'],
        told: [10, 11],
      },
    ],
  },
  {
    title: 'Tủ sách của lớp',
    paragraphs: [
      [
        'Góc lớp có một tủ sách nhỏ do phụ huynh tặng.',
        'Tuần đầu, sách đứng thẳng hàng, gọn gàng lắm.',
        'Tới tuần thứ ba, muốn tìm một quyển phải bới cả chồng.',
      ],
      [
        'Hà bảo ai lấy quyển nào thì cất đúng chỗ quyển ấy.',
        'Nhưng đọc xong, chẳng ai nhớ nổi chỗ cũ ở đâu.',
        'Tú liền nghĩ ra cách dán giấy màu lên gáy sách.',
      ],
      [
        'Truyện thì dán màu đỏ, sách về cây và con vật dán màu xanh.',
        'Mỗi ngăn tủ cũng có một miếng giấy cùng màu.',
        'Hai bạn làm suốt hai giờ ra chơi mới xong.',
      ],
      [
        'Từ hôm đó, nhìn màu là biết cất sách vào ngăn nào.',
        'Cô thư viện ghé xem rồi cũng mua giấy màu về dán.',
      ],
    ],
    plain: [
      {
        ask: 'Ai tặng tủ sách cho lớp?',
        right: 'phụ huynh',
        wrong: ['cô giáo', 'cô thư viện'],
        told: [1, 2],
      },
      {
        ask: 'Ai nghĩ ra cách dán giấy màu?',
        right: 'Tú',
        wrong: ['Hà', 'cô thư viện'],
        told: [5, 6],
      },
      {
        ask: 'Sách về con vật được dán màu gì?',
        right: 'màu xanh',
        wrong: ['màu đỏ', 'màu vàng'],
        told: [6, 7],
      },
    ],
    deep: [
      {
        ask: 'Vì sao lời nhắc của Hà chưa giúp được?',
        right: 'Không ai nhớ chỗ cũ.',
        wrong: ['Không ai nghe Hà nói.', 'Tủ không đủ ngăn.'],
        told: [4, 5],
      },
      {
        ask: 'Nhìn vào đâu thì biết ngăn để cất sách?',
        right: 'màu giấy trên gáy sách',
        wrong: ['tên in trên bìa sách', 'chỗ còn trống trong tủ'],
        told: [8, 10],
      },
      {
        ask: 'Việc nào xảy ra sau cùng?',
        right: 'Cô thư viện ghé xem tủ sách.',
        wrong: ['Hai bạn dán giấy màu.', 'Sách trong tủ bị lẫn lộn.'],
        told: [10, 11],
      },
    ],
  },
];
