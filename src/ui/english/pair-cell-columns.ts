// The two cell columns of a pair board: words (or sentences) on the left,
// pictures on the right. Every cell is a real <button> that reports its tap
// by side and key; the matcher owns selection and click suppression.
import type { MatchPairsItem } from '../../english/english-types';
import { shuffle } from '../../learning/seeded-rng';
import { createUiButton } from '../kit/ui-button';
import { pictureChoiceButton } from './english-widget-layout';
import type { PairSide } from './pair-link-types';
import './light-kinds-compact.css';
import './light-kinds-landscape.css';

export function createPairCellColumns(
  item: MatchPairsItem,
  sentences: boolean,
  doc: Document,
  wordButtons: Map<string, HTMLButtonElement>,
  pictureButtons: Map<string, HTMLButtonElement>,
  onTap: (side: PairSide, key: string) => void,
): HTMLElement {
  const columns = doc.createElement('div');
  columns.className = `english-pair-columns${sentences ? ' english-pair-columns--sentences' : ''}`;
  const wordsCol = doc.createElement('div');
  wordsCol.className = 'english-pair-column';
  wordsCol.setAttribute('role', 'group');
  const picturesCol = doc.createElement('div');
  picturesCol.className = 'english-pair-column';
  picturesCol.setAttribute('role', 'group');
  columns.append(wordsCol, picturesCol);

  for (const pair of shuffle(Math.random, item.pairs)) {
    const button = createUiButton(
      {
        label: pair.word,
        variant: 'secondary',
        onClick: () => onTap('word', pair.word),
      },
      doc,
    );
    button.classList.add('english-choice', 'english-pair-word');
    button.lang = 'en';
    button.translate = false;
    wordsCol.appendChild(button);
    wordButtons.set(pair.word, button);
  }
  for (const pair of shuffle(Math.random, item.pairs)) {
    // Shared helper: a data-URI picture becomes a real <img>, never text.
    const button = pictureChoiceButton(
      pair.picture,
      pair.word,
      undefined,
      () => onTap('picture', pair.picture),
      doc,
    );
    button.classList.add('english-picture-choice', 'english-pair-picture');
    picturesCol.appendChild(button);
    pictureButtons.set(pair.picture, button);
  }
  return columns;
}
