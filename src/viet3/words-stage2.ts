// Stage 2, words for things, actions and qualities. Every theme has words of all three kinds: an odd
// word out shares the theme of the three beside it, so nothing but its kind gives it away. No word
// here belongs to two kinds ("đá" or "cân" would), and none has a second meaning a child knows.

export type WordKind = 'thing' | 'action' | 'quality';

/** In the order the answers stand on a card. */
export const WORD_KINDS: readonly WordKind[] = ['thing', 'action', 'quality'];

export type Theme = 'school' | 'home' | 'fields' | 'woods' | 'playground';

export const WORDS_BY_THEME: Readonly<
  Record<Theme, Readonly<Record<WordKind, readonly string[]>>>
> = {
  school: {
    thing: ['học sinh', 'cô giáo', 'bút chì', 'sách vở'],
    action: ['lắng nghe', 'ghi chép', 'phát biểu', 'tính toán'],
    quality: ['chăm chỉ', 'lễ phép', 'ngoan ngoãn', 'cẩn thận'],
  },
  home: {
    thing: ['bàn ghế', 'cửa sổ', 'đồng hồ', 'quần áo'],
    action: ['nấu nướng', 'dọn dẹp', 'giặt giũ', 'lau chùi', 'quét dọn'],
    quality: ['sạch sẽ', 'gọn gàng', 'ngăn nắp', 'ấm cúng'],
  },
  fields: {
    thing: ['nông dân', 'cánh đồng', 'vườn rau', 'đàn trâu'],
    action: ['cày cấy', 'gặt hái', 'trồng trọt', 'chăn nuôi'],
    quality: ['xanh mướt', 'vàng óng', 'bát ngát', 'thẳng tắp'],
  },
  woods: {
    thing: ['khu rừng', 'dòng suối', 'chim sâu', 'con sóc', 'bầu trời'],
    action: ['bay lượn', 'nhảy nhót', 'kiếm ăn', 'ẩn nấp'],
    quality: ['cao vút', 'trong vắt', 'mát mẻ', 'rậm rạp', 'mênh mông'],
  },
  playground: {
    thing: ['quả bóng', 'cánh diều', 'xe đạp', 'cầu trượt'],
    action: ['chạy nhảy', 'bơi lội', 'leo trèo', 'nhảy múa', 'ca hát'],
    quality: ['nhanh nhẹn', 'khéo léo', 'vui nhộn', 'khoẻ mạnh'],
  },
};
