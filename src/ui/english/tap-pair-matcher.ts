// Tap-pair matcher: tap a word, then its picture — or drag a line from the
// word to its picture. Tap stays primary: every tile is a real <button>.
import type { MatchPairsItem } from '../../english/english-types';
import { isSentenceMatch } from './english-kind-traits';
import { tei } from './english-strings';
import {
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  renderGloss,
  widgetRoot,
} from './english-widget-layout';
import { createPairCellColumns } from './pair-cell-columns';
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

  let done = false;
  let matched = 0;
  let selected: { side: 'word' | 'picture'; key: string } | null = null;
  // Selection as it was when a drag started, so a slipped tap can restore it.
  let beforeDrag: { side: 'word' | 'picture'; key: string } | null = null;
  const wordButtons = new Map<string, HTMLButtonElement>();
  const pictureButtons = new Map<string, HTMLButtonElement>();
  let links: PairLinkLines | null = null;
  const clearClass = (name: string) => {
    for (const b of [...wordButtons.values(), ...pictureButtons.values()]) {
      b.classList.remove(name);
    }
  };
  const clearSelection = () => {
    selected = null;
    clearClass('selected');
  };
  /** The wrong-pair marks stay until the next tap, so the child sees what missed. */
  const clearWrong = () => clearClass('wrong');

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
    (side === 'word' ? wordButtons : pictureButtons).get(key)?.classList.add('selected');
  };

  const columns = createPairCellColumns(
    item,
    sentences,
    doc,
    wordButtons,
    pictureButtons,
    (side, key) => {
      // A drag or slip that already acted must not be toggled by its click;
      // each column only consumes its own suppression flag.
      if (links?.consumeSuppressClick(side)) return;
      select(side, key);
    },
  );
  body.appendChild(columns);

  // Drag-to-connect; a drop on a matched picture is ignored (no double count).
  links = mountPairLinks(
    columns,
    wordButtons,
    pictureButtons,
    {
      isActive: () => !done,
      onDragStart: () => {
        beforeDrag = selected;
        clearSelection();
        clearWrong();
      },
      onDrop: (word, picture) => {
        if (picture === null) return;
        if (wordButtons.get(word)?.disabled || pictureButtons.get(picture)?.disabled) return;
        tryPair(word, picture);
      },
      // A slipped tap acts on the selection from before the drag cleared it.
      onSlippedTap: (word) => {
        selected = beforeDrag;
        select('word', word);
      },
      // No drag cleared the selection, so it is acted on as a plain tap would.
      onSlippedPictureTap: (picture) => select('picture', picture),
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
    showGloss: () => renderGloss(gloss, options, doc),
    destroy() {
      links?.destroy();
      root.remove();
    },
  };
}
