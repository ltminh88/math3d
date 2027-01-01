// Stories of stage 1. Out of doors, and one of animals that talk.
import type { ReadingText } from './reading-text';

export const STORIES_OUTDOORS: readonly ReadingText[] = [
  {
    title: 'Tú tập xe đạp',
    paragraphs: [
      [
        'Chiều nào Tú cũng ra sân chung cư tập xe đạp.',
        'Hôm thứ Bảy, bố đã tháo hai bánh phụ ra rồi.',
        'Thế là cứ đi được một đoạn, xe lại nghiêng sang một bên.',
      ],
      [
        'Hà ngồi trên ghế đá xem một lúc rồi bước lại gần.',
        'Hà bảo: "Bạn toàn nhìn xuống bánh xe thôi!"',
        'Tú ngẩn người, vì đúng là mắt cậu cứ dán vào bánh trước.',
      ],
      [
        'Lần này, Tú nhìn thẳng tới gốc bàng cuối sân rồi đạp đều chân.',
        'Bố chạy theo vịn yên xe, tới giữa sân thì buông tay.',
        'Tú không hay biết, cứ thế đạp tới tận gốc bàng.',
      ],
      [
        'Quay lại thấy bố đứng tít đằng xa, cậu reo ầm lên.',
        'Hôm sau, Tú ra sân từ sớm để chỉ cho em của Hà tập xe.',
      ],
    ],
    plain: [
      {
        ask: 'Tú tập xe đạp ở đâu?',
        right: 'ở sân chung cư',
        wrong: ['ở sân trường', 'ở công viên'],
        told: [1, 2],
      },
      {
        ask: 'Ai chỉ ra chỗ Tú làm chưa đúng?',
        right: 'bạn Hà',
        wrong: ['bố của Tú', 'em của Hà'],
        told: [4, 5],
      },
      {
        ask: 'Bố buông tay khi xe tới đâu?',
        right: 'giữa sân',
        wrong: ['cuối sân', 'cạnh ghế đá'],
        told: [7, 8],
      },
    ],
    deep: [
      {
        ask: 'Vì sao lúc đầu xe của Tú hay bị nghiêng?',
        right: 'Tú cứ nhìn bánh trước.',
        wrong: ['Hai bánh phụ bị lỏng.', 'Bố vịn yên xe quá chặt.'],
        told: [5, 6],
      },
      {
        ask: 'Bố buông tay, vì sao Tú vẫn đạp tiếp?',
        right: 'Tú không biết bố đã buông.',
        wrong: ['Tú muốn đuổi kịp Hà.', 'Bố bảo Tú cứ đạp tiếp.'],
        told: [8, 9],
      },
      {
        ask: 'Việc nào xảy ra sau cùng?',
        right: 'Tú chỉ cho em của Hà tập.',
        wrong: ['Bố tháo hai bánh phụ.', 'Tú đạp tới gốc bàng.'],
        told: [10, 11],
      },
    ],
  },
  {
    title: 'Con diều mắc cây',
    paragraphs: [
      [
        'Chiều hè, Hải Yến và Bình ra bãi cỏ cạnh đê thả diều.',
        'Diều đang bay cao thì gió yếu dần rồi tắt hẳn.',
        'Nó chao một vòng rồi mắc vào ngọn cây phượng.',
      ],
      [
        'Bình định trèo lên gỡ.',
        'Hải Yến kéo áo bạn lại, vì cành phượng rất giòn.',
        'Hai bạn thử giật dây, nhưng càng giật diều càng mắc chặt.',
      ],
      [
        'Một ông cụ đi dạo dừng lại xem.',
        'Ông bảo: "Đừng giật nữa, cứ thả lỏng dây rồi chờ gió lên."',
        'Ba ông cháu ngồi xuống cỏ, nói chuyện về các loại diều.',
      ],
      [
        'Một lát sau, gió thổi mạnh từ phía sông.',
        'Con diều rung rung, tuột khỏi cành rồi vút lên.',
        'Hải Yến vội nắm lấy dây, còn Bình vỗ tay reo ầm ĩ.',
      ],
    ],
    plain: [
      {
        ask: 'Con diều mắc vào cây gì?',
        right: 'cây phượng',
        wrong: ['cây bàng', 'cây đa'],
        told: [2, 3],
      },
      {
        ask: 'Ai dừng lại xem hai bạn?',
        right: 'một ông cụ',
        wrong: ['một chú đi câu', 'một bạn nhỏ'],
        told: [7, 8],
      },
      {
        ask: 'Hải Yến làm gì khi diều vút lên?',
        right: 'nắm lấy sợi dây',
        wrong: ['vỗ tay reo ầm ĩ', 'chạy theo con diều'],
        told: [11, 12],
      },
    ],
    deep: [
      {
        ask: 'Vì sao Hải Yến không cho Bình trèo cây?',
        right: 'Cành cây dễ gãy.',
        wrong: ['Cây ở xa quá.', 'Cây có nhiều gai.'],
        told: [4, 5],
      },
      {
        ask: 'Hai bạn thử cách nào đầu tiên?',
        right: 'giật dây',
        wrong: ['thả lỏng dây', 'ngồi chờ gió'],
        told: [6, 7],
      },
      {
        ask: 'Điều gì làm con diều rời khỏi cành cây?',
        right: 'một cơn gió mạnh',
        wrong: ['bàn tay của Bình', 'sợi dây bị giật'],
        told: [10, 11],
      },
    ],
  },
  {
    title: 'Sóc nhỏ và hạt dẻ',
    paragraphs: [
      [
        'Mùa thu, sóc nhỏ nhặt được rất nhiều hạt dẻ.',
        'Nó đào hố, giấu từng hạt khắp sườn đồi.',
        'Để khỏi quên, sóc đặt lên mỗi hố một chiếc lá vàng.',
      ],
      [
        'Đêm ấy, một trận gió lớn thổi qua đồi.',
        'Sáng ra, lá vàng phủ kín khắp nơi, chẳng còn dấu nào.',
        'Sóc đào cả buổi mới tìm được vài hạt.',
      ],
      [
        'Biết chuyện, thỏ và nhím mang củ quả sang chia cho sóc.',
        'Nhờ thế, cả mùa đông sóc vẫn no bụng.',
      ],
      [
        'Mùa xuân đến, sườn đồi mọc lên mấy chục cây con.',
        'Sóc chạy quanh, nhận ra những chiếc lá dẻ non.',
        'Nó gọi hai bạn: "Mai này, đồi của mình sẽ đầy hạt dẻ!"',
      ],
    ],
    plain: [
      {
        ask: 'Sóc giấu hạt dẻ ở đâu?',
        right: 'khắp sườn đồi',
        wrong: ['trong hốc cây', 'bên bờ suối'],
        told: [1, 2],
      },
      {
        ask: 'Sóc đánh dấu mỗi hố bằng gì?',
        right: 'một chiếc lá vàng',
        wrong: ['một hòn đá nhỏ', 'một cành cây khô'],
        told: [2, 3],
      },
      {
        ask: 'Ai mang củ quả sang cho sóc?',
        right: 'thỏ và nhím',
        wrong: ['thỏ và chim', 'hai chú sóc khác'],
        told: [7, 8],
      },
    ],
    deep: [
      {
        ask: 'Việc nào xảy ra trước trận gió lớn?',
        right: 'Sóc đào hố giấu hạt dẻ.',
        wrong: ['Sóc đào tìm lại hạt dẻ.', 'Các bạn mang củ quả sang.'],
        told: [2, 4],
      },
      {
        ask: 'Vì sao sóc không tìm lại được hết hạt dẻ?',
        right: 'Lá rụng che mất các dấu.',
        wrong: ['Các bạn đã lấy hết hạt.', 'Mưa cuốn hạt đi mất.'],
        told: [4, 5],
      },
      {
        ask: 'Những cây con mọc lên từ đâu?',
        right: 'từ hạt dẻ sóc đã giấu',
        wrong: ['từ củ quả các bạn mang sang', 'từ những cành cây gãy'],
        told: [9, 10],
      },
    ],
  },
];
