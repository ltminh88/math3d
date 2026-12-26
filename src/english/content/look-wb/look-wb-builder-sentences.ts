// Sentences the child builds from word cards in the LOOK workbook (self-written, American
// English): short "I/We + verb + thing" sentences about the child's own day, each with its
// picture's LOOK word (a picture that shows something else is left out: 🏰 for sandcastle, 🦒
// for zoo, 🌳 for park, 💇 for hair, 🧑 for friend). No colour words (an emoji's colour can contradict them), no place phrase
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
  b(2, 'pencil', 'I|have|a|new|pencil'),
  b(2, 'pencil case', 'I|open|my|pencil case'),
  b(2, 'eraser', 'I|use|my|eraser'),
  b(2, 'crayon', 'I|need|my|crayons'),
  b(3, 'drum', 'I|play|the|drum'),
  b(3, 'ball', 'I|kick|the|ball'),
  b(3, 'teddy bear', 'I|hug|my|teddy bear'),
  b(3, 'robot', 'I|have|a|robot'),
  b(3, 'bike', 'I|ride|my|bike'),
  b(3, 'bike', 'We|ride|our|bikes'),
  b(3, 'guitar', 'I|play|the|guitar'),
  b(3, 'doll', 'I|hug|my|doll'),
  b(3, 'train', 'We|ride|the|train'),
  b(3, 'balloon', 'I|have|a|big|balloon'),
  b(3, 'car', 'I|have|a|new|car'),
  b(5, 'teacher', 'I|like|my|teacher'),
  b(5, 'dinosaur', 'We|see|a|dinosaur'),
  b(5, 'doctor', 'I|like|my|doctor'),
  b(5, 'farmer', 'We|help|the|farmer'),
  b(5, 'pilot', 'We|see|a|pilot'),
  b(6, 'grandma', 'I|love|my|grandma'),
  b(6, 'baby', 'I|hug|the|baby'),
  b(6, 'dad', 'I|help|my|dad'),
  b(6, 'family', 'I|love|my|family'),
  b(6, 'sister', 'I|hug|my|sister'),
  b(6, 'mom', 'We|help|our|mom'),
  b(8, 'hand', 'I|wash|my|hands'),
  b(8, 'face', 'I|wash|my|face'),
  b(8, 'eye', 'I|close|my|eyes'),
  b(8, 'leg', 'I|have|long|legs'),
  b(8, 'nose', 'I|have|a|small|nose'),
  b(8, 'leg', 'I|wash|my|legs'),
  b(8, 'finger', 'I|use|my|fingers'),
  b(9, 'door', 'I|open|the|door'),
  b(9, 'window', 'I|close|the|window'),
  b(9, 'bed', 'I|make|my|bed'),
  b(9, 'bedroom', 'I|like|my|bedroom'),
  b(9, 'table', 'We|need|a|new|table'),
  b(9, 'cabinet', 'I|open|the|cabinet'),
  b(9, 'mirror', 'I|need|a|new|mirror'),
  b(9, 'window', 'I|see|a|big|window'),
  b(11, 'school', 'I|like|my|school'),
  b(11, 'playground', 'We|love|the|playground'),
  b(11, 'library', 'I|love|the|library'),
  b(11, 'swimming pool', 'We|like|the|swimming pool'),
  b(11, 'school', 'We|have|a|new|school'),
  b(11, 'shop', 'I|see|the|shop'),
  b(11, 'bridge', 'I|see|the|bridge'),
  b(12, 'dog', 'I|have|a|dog'),
  b(12, 'cat', 'I|feed|my|cat'),
  b(12, 'kite', 'I|fly|my|kite'),
  b(12, 'rabbit', 'I|pet|my|rabbit'),
  b(12, 'chicken', 'We|feed|the|chickens'),
  b(12, 'horse', 'I|ride|a|horse'),
  b(12, 'cow', 'I|see|a|big|cow'),
  b(14, 'hat', 'I|wear|my|hat'),
  b(14, 'coat', 'I|put on|my|coat'),
  b(14, 'boots', 'I|have|new|boots'),
  b(14, 'shoes', 'I|wear|my|new|shoes'),
  b(14, 'gloves', 'I|need|my|gloves'),
  b(14, 'dress', 'I|have|a|new|dress'),
  b(15, 'apple', 'I|eat|an|apple'),
  b(15, 'milk', 'I|drink|my|milk'),
  b(15, 'banana', 'I|want|a|banana'),
  b(15, 'juice', 'I|drink|my|juice'),
  b(15, 'salad', 'We|make|a|salad'),
  b(15, 'grapes', 'I|like|the|grapes'),
  b(15, 'fish', 'I|see|a|big|fish'),
  b(15, 'bread', 'We|make|our|bread'),
  b(17, 'crab', 'I|see|a|crab'),
  b(17, 'shell', 'I|find|a|shell'),
  b(17, 'bucket', 'I|have|a|bucket'),
  b(17, 'beach', 'We|love|the|beach'),
  b(17, 'sun hat', 'I|wear|my|sun hat'),
  b(17, 'whale', 'We|see|a|whale'),
  b(18, 'fly a kite', 'I|fly|a|kite'),
  b(18, 'make a cake', 'We|make|a|cake'),
  b(18, 'read a book', 'I|read|a|book'),
  b(18, 'ride a bike', 'I|ride|a|bike'),
];
