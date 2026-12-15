// Tap-pair matcher (Phase 1B, drag added in R145): tap a word, then its
// picture — or drag a line from the word to its picture (tap stays the
// primary path: every tile is a real <button>, so tap and keyboard work).
import type { MatchPairsItem } from '../../english/english-types';
import { shuffle } from '../../learning/seeded-rng';
import { createUiButton } from '../kit/ui-button';
import { isSentenceMatch } from './english-kind-traits';
import { tei } from './english-strings';
import {
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  pictureChoiceButton,
  renderGloss,
  widgetRoot,
} from './english-widget-layout';
import { mountPairLinks, type PairLinkLines } from './pair-link-lines';

export function mountTapPairMatcher(
  item: MatchPairsItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const sentences = isSentenceMatch(item);
  const cue = sentences ? tei('cueSentencePairs') : tei('cuePairs');
  const { root, body, gloss } = widgetRoot(item, cue, doc, options);
  const columns = doc.createElement('div');
  columns.className = `english-pair-columns${sentences ? ' english-pair-columns--sentences' : ''}`;
  const wordsCol = doc.createElement('div');
  wordsCol.className = 'english-pair-column';
  wordsCol.setAttribute('role', 'group');
  const picturesCol = doc.createElement('div');
  picturesCol.className = 'english-pair-column';
  picturesCol.setAttribute('role', 'group');
  columns.append(wordsCol, picturesCol);
  body.appendChild(columns);

  let done = false;
  let matched = 0;
  let selected: { side: 'word' | 'picture'; key: string } | null = null;
  const wordButtons = new Map<string, HTMLButtonElement>();
  const pictureButtons = new Map<string, HTMLButtonElement>();
  // R145: the link overlay mounts after the buttons exist.
  let links: PairLinkLines | null = null;

  const clearSelection = () => {
    selected = null;
    for (const b of [...wordButtons.values(), ...pictureButtons.values()]) {
      b.classList.remove('selected');
    }
  };

  /** The wrong-pair marks stay until the next tap, so the child sees what missed. */
  const clearWrong = () => {
    for (const b of [...wordButtons.values(), ...pictureButtons.values()]) {
      b.classList.remove('wrong');
    }
  };

  const tryPair = (word: string, picture: string) => {
    const verdict = hooks.onAttempt({ kind: 'match-pairs', word, picture });
    const wordButton = wordButtons.get(word) as HTMLButtonElement;
    const pictureButton = pictureButtons.get(picture) as HTMLButtonElement;
    if (verdict.correct) {
      matched += 1;
      wordButton.classList.add('matched');
      pictureButton.classList.add('matched');
      wordButton.disabled = true;
      pictureButton.disabled = true;
      links?.link(word, picture);
      clearSelection();
      if (matched === item.pairs.length) {
        done = true;
        hooks.onSolved();
      }
    } else if (!verdict.reveal) {
      wordButton.classList.add('wrong');
      pictureButton.classList.add('wrong');
      links?.flash(word, picture);
      clearSelection();
    }
  };

  const select = (side: 'word' | 'picture', key: string) => {
    if (done) return;
    clearWrong();
    if (selected?.side === side && selected.key === key) {
      clearSelection();
      return;
    }
    if (selected && selected.side !== side) {
      const word = side === 'word' ? key : selected.key;
      const picture = side === 'picture' ? key : selected.key;
      tryPair(word, picture);
      return;
    }
    clearSelection();
    selected = { side, key };
    const button = side === 'word' ? wordButtons.get(key) : pictureButtons.get(key);
    button?.classList.add('selected');
  };

  for (const pair of shuffle(Math.random, item.pairs)) {
    const button = createUiButton(
      {
        label: pair.word,
        variant: 'secondary',
        onClick: () => {
          // R145: a drag that ends back on its word must not also select it.
          if (links?.consumeSuppressClick()) return;
          select('word', pair.word);
        },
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
    // R147: the picture renders through the shared helper — a data-URI
    // picture becomes a real <img>, never button text.
    const button = pictureChoiceButton(
      pair.picture,
      pair.word,
      undefined,
      () => select('picture', pair.picture),
      doc,
    );
    button.classList.add('english-picture-choice', 'english-pair-picture');
    picturesCol.appendChild(button);
    pictureButtons.set(pair.picture, button);
  }

  // R145: drag-to-connect. A drop on an already-matched picture is ignored —
  // tryPair would otherwise count the same pair twice.
  links = mountPairLinks(
    columns,
    wordButtons,
    pictureButtons,
    {
      isActive: () => !done,
      onDragStart: () => {
        clearSelection();
        clearWrong();
      },
      onDrop: (word, picture) => {
        if (picture === null || wordButtons.get(word)?.disabled) return;
        if (pictureButtons.get(picture)?.disabled) return;
        tryPair(word, picture);
      },
      onSlippedTap: (word) => select('word', word),
    },
    doc,
  );

  const lockPair = (word: string) => {
    const pair = item.pairs.find((p) => p.word === word);
    if (!pair) return;
    const wordButton = wordButtons.get(word) as HTMLButtonElement;
    const pictureButton = pictureButtons.get(pair.picture) as HTMLButtonElement;
    if (wordButton.disabled) return;
    matched += 1;
    wordButton.classList.add('matched');
    pictureButton.classList.add('matched');
    wordButton.disabled = true;
    pictureButton.disabled = true;
    links?.link(word, pair.picture);
  };

  return {
    element: root,
    revealAnswer() {
      done = true;
      clearSelection();
      for (const pair of item.pairs) lockPair(pair.word);
    },
    helpOnce() {
      const open = done ? undefined : item.pairs.find((p) => !wordButtons.get(p.word)?.disabled);
      if (!open) return false;
      clearSelection();
      lockPair(open.word);
      if (matched === item.pairs.length) {
        done = true;
        hooks.onSolved();
      }
      return true;
    },
    showGloss() {
      renderGloss(gloss, options, doc);
    },
    destroy() {
      links?.destroy();
      root.remove();
    },
  };
}
