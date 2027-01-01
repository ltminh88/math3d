// What a card says about a text to read. The text, its questions and its answers are Vietnamese in
// either language of the page: they are what the child reads.
export const readingWords = {
  vi: {
    readingAsk: '{ask}',
    readingAnswer: '{words}',
    hintReadMarked: 'Đọc lại mấy câu tô vàng trong bài nhé!',
    hintReadCompare: 'Đọc từng đáp án, so với mấy câu tô vàng nhé!',
  },
  en: {
    readingAsk: '{ask}',
    readingAnswer: '{words}',
    hintReadMarked: 'Read the yellow sentences in the text again!',
    hintReadCompare: 'Compare each answer with the yellow sentences!',
  },
} as const;
