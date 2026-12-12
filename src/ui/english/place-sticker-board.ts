// Place-sticker board (LOOK workbook): the command, three stickers and three places. Tap a sticker,
// tap a place — the sticker shows in that place — then tap "Kiểm tra", which opens only for a
// placing that differs from the one last checked, so a double tap cannot spend two tries; a short
// line says why while it still matches. A wrong check marks both taps (✗) without saying which half
// is wrong, until either tap changes. A hint replays the command and lights the right place, then
// the right sticker. A revealed board shows the right pair in a neutral style, unlike a solved one.
import type { PlaceStickerItem } from '../../english/english-types';
import { createUiButton } from '../kit/ui-button';
import { pictureEl } from './english-picture';
import { tei } from './english-strings';
import {
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  englishWordEl,
  renderGloss,
  widgetRoot,
} from './english-widget-layout';
import './place-sticker-board.css';
import './place-sticker-board-compact.css';

export function mountPlaceStickerBoard(
  item: PlaceStickerItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const { root, body, gloss } = widgetRoot(item, tei('cuePlaceSticker'), doc, options);
  const command = doc.createElement('p');
  command.className = 'english-ps-command';
  command.appendChild(englishWordEl(item.instruction, doc));
  const tray = doc.createElement('div');
  tray.className = 'english-ps-tray';
  tray.setAttribute('role', 'group');
  tray.setAttribute('aria-label', tei('placeStickerTray'));
  const scene = doc.createElement('div');
  scene.className = 'english-ps-scene';
  scene.setAttribute('role', 'group');
  scene.setAttribute('aria-label', tei('placeStickerScene'));
  body.append(command, tray, scene);

  let sticker: number | null = null;
  let place: number | null = null;
  let lastChecked: string | null = null;
  let wrongKey: string | null = null;
  let hints = 0;
  let state: 'open' | 'solved' | 'revealed' = 'open';
  const key = (): string | null =>
    sticker === null || place === null ? null : `${sticker}:${place}`;

  const stickers = item.stickers.map((choice, index) => {
    const button = createUiButton(
      {
        label: choice.word,
        variant: 'secondary',
        ariaLabel: choice.word,
        onClick: () => {
          if (state !== 'open') return;
          sticker = sticker === index ? null : index;
          render();
        },
      },
      doc,
    );
    button.textContent = '';
    button.append(pictureEl(choice.picture, doc), englishWordEl(choice.word, doc));
    button.classList.add('english-choice', 'english-ps-sticker');
    button.dataset.stickerIndex = String(index);
    tray.appendChild(button);
    return button;
  });

  const places = item.places.map((spot, index) => {
    const button = createUiButton(
      {
        label: spot.phrase,
        variant: 'secondary',
        ariaLabel: spot.phrase,
        onClick: () => {
          if (state !== 'open') return;
          place = place === index ? null : index;
          render();
        },
      },
      doc,
    );
    button.textContent = '';
    const placed = doc.createElement('span');
    placed.className = 'english-ps-placed';
    button.append(pictureEl(spot.picture, doc), englishWordEl(spot.phrase, doc), placed);
    button.classList.add('english-choice', 'english-ps-place');
    button.dataset.placeIndex = String(index);
    scene.appendChild(button);
    return { button, placed };
  });

  const check = createUiButton(
    {
      label: tei('check'),
      onClick: () => {
        const placing = key();
        if (state !== 'open' || placing === null || placing === lastChecked) return;
        lastChecked = placing;
        const verdict = hooks.onAttempt({
          kind: 'place-sticker',
          sticker: sticker as number,
          place: place as number,
        });
        if (verdict.correct) {
          state = 'solved';
          wrongKey = null;
          render();
          hooks.onSolved();
        } else if (!verdict.reveal) {
          wrongKey = placing;
          render();
        }
      },
    },
    doc,
  );
  check.classList.add('english-check', 'english-ps-check');
  const status = doc.createElement('p');
  status.className = 'english-ps-status';
  status.setAttribute('aria-live', 'polite');
  status.textContent = tei('placeStickerSameBoard');
  body.append(check, status);

  function render(): void {
    const placing = key();
    const wrong = state === 'open' && placing !== null && placing === wrongKey;
    for (const [index, button] of stickers.entries()) {
      button.classList.toggle('selected', sticker === index);
      button.classList.toggle('wrong', wrong && sticker === index);
      button.classList.toggle('correct', state === 'solved' && index === item.answerSticker);
      button.classList.toggle('revealed', state === 'revealed' && index === item.answerSticker);
      button.classList.toggle('hinted', hints >= 2 && index === item.answerSticker);
      button.setAttribute('aria-pressed', String(sticker === index));
      button.disabled = state !== 'open';
    }
    for (const [index, { button, placed }] of places.entries()) {
      button.classList.toggle('selected', place === index);
      button.classList.toggle('wrong', wrong && place === index);
      button.classList.toggle('correct', state === 'solved' && index === item.answerPlace);
      button.classList.toggle('revealed', state === 'revealed' && index === item.answerPlace);
      button.classList.toggle('hinted', hints >= 1 && index === item.answerPlace);
      button.setAttribute('aria-pressed', String(place === index));
      button.disabled = state !== 'open';
      placed.textContent = '';
      const holding = place === index && sticker !== null ? item.stickers[sticker] : undefined;
      if (holding) placed.appendChild(pictureEl(holding.picture, doc));
      // The placed sticker is part of the place's name, so it is read out, not hidden.
      button.setAttribute(
        'aria-label',
        holding
          ? `${item.places[index]?.phrase}, ${tei('placeStickerHolding', { word: holding.word })}`
          : (item.places[index]?.phrase ?? ''),
      );
    }
    const canCheck = placing !== null && placing !== lastChecked;
    check.disabled = state !== 'open' || !canCheck;
    status.hidden = state !== 'open' || canCheck || placing === null;
    // The status line takes the check button's place while it shows, and a
    // solved or revealed board needs no check button: either way the board
    // keeps one fixed feedback area instead of growing past the panel.
    check.classList.toggle('english-ps-check--away', state !== 'open' || !status.hidden);
  }
  render();

  return {
    element: root,
    revealAnswer() {
      state = 'revealed';
      sticker = item.answerSticker;
      place = item.answerPlace;
      wrongKey = null;
      render();
    },
    helpOnce() {
      if (state !== 'open' || hints >= 2) return false;
      hints += 1;
      options.speak?.onSpeak();
      render();
      const lit = hints === 1 ? places[item.answerPlace]?.button : stickers[item.answerSticker];
      if (lit) {
        lit.classList.remove('pulse');
        void lit.offsetWidth;
        lit.classList.add('pulse');
      }
      return true;
    },
    showGloss() {
      renderGloss(gloss, options, doc);
    },
    destroy() {
      root.remove();
    },
  };
}
