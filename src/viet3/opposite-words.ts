// What a card says about words with opposite meanings. What stands after the line break is for
// the child to read: it gets a line of its own.
export const oppositeWords = {
  vi: {
    matchOpposites: 'Nối mỗi từ với từ có nghĩa trái ngược nhau.',
    oppositeOf: 'Từ nào có nghĩa trái ngược với từ này?\n{word}',
    oppositeBlank: 'Chọn từ hợp với câu.\n{sentence}',
    oppositesInSentence: 'Tìm hai từ có nghĩa trái ngược nhau.',
    hintOppositeWay: 'Nghĩ xem từ ấy nói về điều gì, rồi tìm từ nói ngược lại.',
    hintOppositeAsk: 'Từ nào nói ngược hẳn?',
    hintBlankWay: 'Đọc kĩ cả câu, nghĩ về nghĩa của nó.',
    hintBlankAsk: 'Từ nào làm câu ấy ngược hẳn?',
    hintTapWay: 'Tìm hai từ nói về cùng một điều mà ngược nhau.',
    hintTapAsk: 'Hai từ nào không thể cùng đúng một lúc?',
  },
  en: {
    matchOpposites: 'Join each word to the word with the opposite meaning.',
    oppositeOf: 'Which word means the opposite of this one?\n{word}',
    oppositeBlank: 'Choose the word that fits the sentence.\n{sentence}',
    oppositesInSentence: 'Find the two words with opposite meanings.',
    hintOppositeWay: 'Think what the word is about, then look for the reverse.',
    hintOppositeAsk: 'Which word says the very reverse?',
    hintBlankWay: 'Read the whole sentence, then think what fits.',
    hintBlankAsk: 'Which word makes the sentence say the reverse?',
    hintTapWay: 'Look for two words about the same thing, saying the reverse.',
    hintTapAsk: 'Which pair is never true at the same time?',
  },
} as const;
