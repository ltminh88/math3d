// The card of a Vietnamese question about words and sentences, for both grades: the sheets that lay
// it out, over the card all grade-1 questions share, and the marks they read.
import type { Grade1StageScene } from '../math1/grade1-stage-scene';
import { showWordsToRead } from './viet1-word-line';
import './viet1-panel.css';
import './viet1-panel-phones.css';
import './viet1-order-phones.css';
import './viet1-match.css';
import './viet1-sentence.css';
import './viet1-text.css';
import './viet1-passage.css';
import './viet1-passage-frames.css';
import './viet1-passage-smallest.css';
import './viet1-passage-events.css';
import './viet1-passage-low-windows.css';

export const VIET_CARD: Required<Pick<Grade1StageScene, 'panelClass' | 'onRoundShown'>> = {
  panelClass: 'viet1-panel',
  onRoundShown(card, plan) {
    card.toggleAttribute('data-words', true);
    showWordsToRead(card, (plan.item as { kind?: string }).kind);
  },
};
