// The card of a grade-3 question without a text beside it: the card of grade 1, which knows
// besides how much room its answers take. Sentences are long, and a child reads them as lines.
import type { Grade1StageScene } from '../math1/grade1-stage-scene';
import { VIET_CARD } from '../viet1/viet1-card';
import './viet3-plain-card.css';
import './viet3-plain-card-low.css';

/** Words stand side by side, a phrase has a row of its own, and a sentence, or the cards of one,
    the whole width of the card. */
type AnswersAre = 'words' | 'phrases' | 'sentences';

const ANSWERS = '.kit-choices button, .kit-order__tile';
/** Up to so many letters an answer is read at a glance beside the others. */
const SIDE_BY_SIDE = 9;

function answersAre(card: HTMLElement): AnswersAre {
  // A sentence tapped in place, and a board of cards to sort, take the whole width under
  // the command, as a sentence to read does.
  if (card.querySelector('.kit-in-text, .kit-sort')) return 'sentences';
  const answers = [...card.querySelectorAll(ANSWERS)].map((one) => (one.textContent ?? '').trim());
  if (answers.some((text) => /[.?!]$/.test(text))) return 'sentences';
  return answers.some((text) => text.length > SIDE_BY_SIDE) ? 'phrases' : 'words';
}

export const PLAIN_CARD: Required<Pick<Grade1StageScene, 'panelClass' | 'onRoundShown'>> = {
  panelClass: VIET_CARD.panelClass,
  onRoundShown(card, plan) {
    VIET_CARD.onRoundShown(card, plan);
    card.dataset.answers = answersAre(card);
  },
};
