// Sentences for the LOOK workbook's match-a-sentence-to-its-picture board (self-written, American
// English). Each sentence has at most 6 words, names its picture's LOOK word, and names no word
// whose picture could stand for another sentence on the same board. `minStage` is the first
// workbook stage that has taught every LOOK word the sentence uses (its tests check it).

export interface MatchSentence {
  readonly minStage: number;
  /** The LOOK word whose picture the sentence goes with. */
  readonly word: string;
  readonly sentence: string;
}

const s = (minStage: number, word: string, sentence: string): MatchSentence => ({
  minStage,
  word,
  sentence,
});

export const MATCH_SENTENCES: readonly MatchSentence[] = [
  s(2, 'pen', 'I write with a red pen.'),
  s(2, 'bag', 'My bag is big and blue.'),
  s(2, 'ruler', 'This is my long ruler.'),
  s(2, 'scissors', 'I cut paper with scissors.'),
  s(2, 'book', 'I have a new book.'),
  s(2, 'crayon', 'I have a green crayon.'),
  s(3, 'kite', 'My kite is in the sky.'),
  s(3, 'doll', 'I have a pink doll.'),
  s(3, 'robot', 'I have a big robot.'),
  s(3, 'train', 'The train is long and red.'),
  s(3, 'drum', 'I play the drum.'),
  s(3, 'ball', 'I kick the ball.'),
  s(3, 'teddy bear', 'I hug my teddy bear.'),
  s(3, 'balloon', 'I have a red balloon.'),
  s(5, 'teacher', 'She is my teacher.'),
  s(5, 'farmer', 'He is a farmer.'),
  s(5, 'dinosaur', 'I see a big dinosaur.'),
  s(5, 'museum', 'We go to the museum.'),
  s(6, 'baby', 'The baby is small.'),
  s(6, 'grandma', 'My grandma is very kind.'),
  s(6, 'grandpa', 'I love my grandpa.'),
  s(8, 'nose', 'I smell with my nose.'),
  s(8, 'ear', 'I hear with my ears.'),
  s(8, 'eye', 'I see with my eyes.'),
  s(8, 'hand', 'I wave my hand.'),
  s(8, 'foot', 'My foot is big.'),
  s(9, 'clock', 'The clock is on the wall.'),
  s(9, 'chair', 'I sit on the chair.'),
  s(9, 'door', 'Please open the door.'),
  s(9, 'mirror', 'I look in the mirror.'),
  s(9, 'window', 'I look out the window.'),
  s(11, 'hospital', 'Sick people go to the hospital.'),
  s(11, 'zoo', "There's a giraffe at the zoo."),
  s(11, 'bus stop', 'We wait at the bus stop.'),
  s(11, 'playground', 'We play at the playground.'),
  s(11, 'library', 'I read at the library.'),
  s(12, 'duck', 'The duck can swim.'),
  s(12, 'horse', 'The horse can run fast.'),
  s(12, 'frog', 'The frog can jump.'),
  s(12, 'bee', 'A bee is very small.'),
  s(12, 'butterfly', 'The butterfly is yellow.'),
  s(12, 'pig', 'The pig is pink.'),
  s(14, 'socks', 'I put on my socks.'),
  s(14, 'umbrella', 'I need my umbrella today.'),
  s(14, 'scarf', 'My scarf is warm.'),
  s(14, 'gloves', 'I wear gloves in winter.'),
  s(14, 'boots', 'My boots are brown.'),
  s(15, 'banana', 'A banana is yellow.'),
  s(15, 'milk', 'I drink milk every day.'),
  s(15, 'pizza', 'We eat pizza for dinner.'),
  s(15, 'grapes', 'The grapes are purple.'),
  s(15, 'cheese', 'The mouse likes cheese.'),
  s(15, 'apple', 'An apple is red.'),
  s(17, 'crab', 'A crab is on the sand.'),
  s(17, 'boat', 'We go on a boat.'),
  s(17, 'sandcastle', 'I make a sandcastle.'),
  s(17, 'bucket', 'I have a red bucket.'),
  s(17, 'turtle', 'The turtle is slow.'),
  s(18, 'ride a bike', 'I ride a bike to school.'),
  s(18, 'dance', 'We dance at the party.'),
  s(18, 'draw a picture', 'We draw a picture together.'),
  s(18, 'play basketball', 'We play basketball after school.'),
  s(18, 'sing a song', 'We sing a song together.'),
];
