// The card of a grade-3 question without a text beside it: the card of grade 1, which knows
// besides how much room its answers take. Sentences are long, and a child reads them as lines.
import type { Grade1StageScene } from '../math1/grade1-stage-scene';
import { VIET_CARD } from '../viet1/viet1-card';
import { answersAre } from './answers-are';
import './viet3-plain-card.css';
import './viet3-plain-card-low.css';
import './viet3-match-card.css';

export const PLAIN_CARD: Required<Pick<Grade1StageScene, 'panelClass' | 'onRoundShown'>> = {
  panelClass: VIET_CARD.panelClass,
  onRoundShown(card, plan) {
    VIET_CARD.onRoundShown(card, plan);
    card.dataset.answers = answersAre(card);
  },
};
