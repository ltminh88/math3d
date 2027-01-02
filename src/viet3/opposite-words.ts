// What a card says about words with opposite meanings. What stands after the line break is for
// the child to read: it gets a line of its own.
export const oppositeWords = {
  vi: {
    matchOpposites: 'Nối các cặp từ có nghĩa trái ngược nhau.',
    oppositeOf: 'Từ nào có nghĩa trái ngược với từ này?\n{word}',
    oppositeBlank: 'Điền từ có nghĩa trái ngược vào chỗ trống.\n{sentence}',
    oppositesInSentence: 'Tìm hai từ có nghĩa trái ngược nhau.',
    hintOppositeWay: 'Nghĩ xem từ ấy nói về điều gì, rồi tìm từ nói ngược lại.',
    hintOppositeAsk: 'Từ nào nói ngược hẳn lại?',
    hintBlankWay: 'Đọc kĩ cả câu, tìm từ mà chỗ trống nói ngược lại.',
    hintBlankAsk: 'Từ nào làm câu có hai điều ngược hẳn nhau?',
    hintTapWay: 'Tìm hai từ nói về cùng một điều mà ngược nhau.',
    hintTapAsk: 'Hai từ nào không thể cùng đúng một lúc?',
  },
  en: {
    matchOpposites: 'Join each word to the word with the opposite meaning.',
    oppositeOf: 'Which word means the opposite of this one?\n{word}',
    oppositeBlank: 'Fill the gap with the word of opposite meaning.\n{sentence}',
    oppositesInSentence: 'Find the two words with opposite meanings.',
    hintOppositeWay: 'Think what the word is about, then look for the reverse.',
    hintOppositeAsk: 'Which word says the very reverse?',
    hintBlankWay: 'Read the whole sentence. Which word must the gap reverse?',
    hintBlankAsk: 'Which word makes the sentence say the reverse?',
    hintTapWay: 'Look for two words about the same thing, saying the reverse.',
    hintTapAsk: 'Which pair is never true at the same time?',
  },
} as const;
