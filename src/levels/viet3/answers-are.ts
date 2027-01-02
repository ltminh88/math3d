// How much room a grade-3 question's answers take, read off the card itself: words stand
// side by side, a phrase has a row of its own, and a sentence, or the cards of one, the
// whole width of the card. The stage card and the practice box both ask here.
export type AnswersAre = 'words' | 'phrases' | 'sentences';

const ANSWERS = '.kit-choices button, .kit-order__tile';
/** Up to so many letters an answer is read at a glance beside the others. */
const SIDE_BY_SIDE = 9;

export function answersAre(card: HTMLElement): AnswersAre {
  // A sentence tapped in place, a board of cards to sort and a board of words to join take
  // the whole width under
  // the command, as a sentence to read does.
  if (card.querySelector('.kit-in-text, .kit-sort, .kit-match')) return 'sentences';
  const answers = [...card.querySelectorAll(ANSWERS)].map((one) => (one.textContent ?? '').trim());
  if (answers.some((text) => /[.?!]$/.test(text))) return 'sentences';
  return answers.some((text) => text.length > SIDE_BY_SIDE) ? 'phrases' : 'words';
}
