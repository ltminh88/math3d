// Sentences the child builds from word cards in the LOOK workbook (self-written, American
// English): short "I/We + verb + thing" sentences about the child's own day, each with its
// picture's LOOK word (a picture that shows something else, such as 🏰 for sandcastle, is left
// out). No colour words (an emoji's colour can contradict them), no place phrase
// and no "can"/"is" (both give a second grammatical order). `minStage` is the first workbook
// stage that has taught every LOOK word the sentence uses (its tests check it, and check that
// only one order of the cards is grammatical).

export interface BuilderSentence {
  readonly minStage: number;
  /** The LOOK word whose picture goes with the sentence. */
  readonly word: string;
  /** The sentence in order, one card per word ("teddy bear", "put on": one card). */
  readonly cards: readonly string[];
}

const b = (minStage: number, word: string, cards: string): BuilderSentence => ({
  minStage,
  word,
  cards: cards.split('|'),
});

export const BUILDER_SENTENCES: readonly BuilderSentence[] = [
  b(2, 'pen', 'I|have|a|pen'),
  b(2, 'ruler', 'I|use|my|ruler'),
  b(2, 'book', 'I|read|my|book'),
  b(2, 'lunchbox', 'I|open|my|lunchbox'),
  b(2, 'bag', 'I|carry|my|bag'),
  b(2, 'scissors', 'I|need|my|scissors'),
  b(3, 'drum', 'I|play|the|drum'),
  b(3, 'ball', 'I|kick|the|ball'),
  b(3, 'teddy bear', 'I|hug|my|teddy bear'),
  b(3, 'robot', 'I|have|a|robot'),
  b(3, 'bike', 'I|ride|my|bike'),
  b(3, 'guitar', 'We|play|the|guitar'),
  b(5, 'teacher', 'I|like|my|teacher'),
  b(5, 'dinosaur', 'We|see|a|dinosaur'),
  b(5, 'friend', 'I|help|my|friend'),
  b(6, 'grandma', 'I|love|my|grandma'),
  b(6, 'baby', 'I|hug|the|baby'),
  b(6, 'dad', 'I|help|my|dad'),
  b(8, 'hand', 'I|wash|my|hands'),
  b(8, 'hair', 'I|brush|my|hair'),
  b(8, 'face', 'I|wash|my|face'),
  b(9, 'door', 'I|open|the|door'),
  b(9, 'window', 'I|close|the|window'),
  b(9, 'bed', 'I|make|my|bed'),
  b(11, 'zoo', 'I|like|the|zoo'),
  b(11, 'park', 'We|love|the|park'),
  b(12, 'dog', 'I|have|a|dog'),
  b(12, 'cat', 'I|feed|my|cat'),
  b(12, 'kite', 'I|fly|my|kite'),
  b(12, 'rabbit', 'I|pet|my|rabbit'),
  b(14, 'hat', 'I|wear|my|hat'),
  b(14, 'coat', 'I|put on|my|coat'),
  b(14, 'boots', 'I|have|new|boots'),
  b(15, 'apple', 'I|eat|an|apple'),
  b(15, 'milk', 'I|drink|my|milk'),
  b(15, 'banana', 'I|want|a|banana'),
  b(17, 'crab', 'I|see|a|crab'),
  b(17, 'shell', 'I|find|a|shell'),
  b(17, 'bucket', 'I|have|a|bucket'),
  b(18, 'ride a bike', 'We|ride|a|bike'),
  b(18, 'fly a kite', 'I|fly|a|kite'),
  b(18, 'make a cake', 'We|make|a|cake'),
  b(18, 'read a book', 'I|read|a|book'),
];
