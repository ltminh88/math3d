// What a card says about words that are easily misspelt. What stands after the line break is for the
// child to read: it gets a line of its own.
export const spellingWords = {
  vi: {
    rightSpelling: 'Từ nào viết đúng chính tả?',
    wrongSpelling: 'Từ nào viết sai chính tả?',
    hintBeginnings: 'Đọc từng từ, nhìn thật kĩ chữ đứng đầu mỗi tiếng nhé!',
    hintAllRules: 'Các chữ k, gh, ngh chỉ đứng trước i, e, ê.',
    fillLetters: 'Hai chỗ trống lần lượt là chữ nào?\n{sentence}',
    twoLetters: '{first} – {second}',
    hintAfterTheGap: 'Nhìn chữ cái đứng ngay sau mỗi chỗ trống nhé!',
    hintWhatItIs: 'Đọc cả câu, xem mỗi từ nói về cái gì nhé!',
    rightSentence: 'Câu nào viết đúng chính tả?',
    hintCompare: 'So ba câu với nhau, tìm chỗ khác nhau nhé!',
    hintRule: 'Chữ {high} chỉ đứng trước i, e, ê. Trước chữ khác thì viết {low}.',
    hintWriteBoth: 'Viết thử cả hai cách ra giấy: cách nào hay gặp trong sách?',
  },
  en: {
    rightSpelling: 'Which word has the right spelling?',
    wrongSpelling: 'Which word has a spelling mistake?',
    hintBeginnings: 'Read each word and look closely at how each syllable begins!',
    hintAllRules: 'The letters k, gh and ngh stand only before i, e and ê.',
    fillLetters: 'Which letters go into the two gaps, one after the other?\n{sentence}',
    twoLetters: '{first} – {second}',
    hintAfterTheGap: 'Look at the letter right after each gap!',
    hintWhatItIs: 'Read the whole sentence: what is each word about?',
    rightSentence: 'Which sentence has the right spelling?',
    hintCompare: 'Compare the three sentences and find where they differ!',
    hintRule: '"{high}" stands only before i, e and ê. Before other letters write "{low}".',
    hintWriteBoth: 'Write it both ways on paper: which one do you see in books?',
  },
} as const;
