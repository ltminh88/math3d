// Value-check board (LOOK workbook): the pack's sentence big, three drawn scenes, its gloss
// hidden until answered like every gloss, so the child chooses by the English. The listen
// button plays the pack's clip — the sentence never reaches the clip maps or Web Speech (no
// public clip; a synthesized voice would be a different reading); a muted or refused clip
// says so through the run's notice, never silence. Tap a scene, then "Kiểm tra", which opens
// only for a pick differing from the last checked, so a double tap cannot spend two tries. A
// wrong check marks the pick (✗) without naming the right scene; hint rung 1 removes a
// random wrong scene (visible help, sound or not) unless a wrong scene is already marked,
// when it removes and charges nothing; rung 2 lights the right one. The locked Check
// hides after solve/reveal so the board never scrolls. No drawn scenes throws, so the run
// ends on its done card instead of mounting a board that can never be answered.
import type { ValueCheckItem } from '../../english/english-types';
import { appSettings } from '../../store/app-settings';
import { createUiButton } from '../kit/ui-button';
import { createClipPlayer } from './english-clip-player';
import { tei } from './english-strings';
import {
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  englishWordEl,
  widgetRoot,
} from './english-widget-layout';
import { valueCheckSceneSvg } from './value-check-scene-art';
import './value-check-board.css';
import './value-check-board-compact.css';

export function mountValueCheckBoard(
  item: ValueCheckItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const scenes = item.scenes ?? [];
  const answer = item.answer ?? -1;
  if (scenes.length !== 3 || scenes[answer] === undefined) {
    throw new Error('value-check: the item has no drawn scenes yet');
  }
  // The run's listen button stays off for this kind (traits table): this board owns the clip.
  const { root, body } = widgetRoot(item, tei('cueValueCheck'), doc);
  const player = createClipPlayer((url) => new Audio(url));
  // A refused clip is reported — unless the child moved on, whose feedback it must not overwrite.
  let noticeTurn = 0;
  const playClip = (): void => {
    if (!appSettings.get().sound) {
      hooks.onAudioNotice?.('soundOff');
      return;
    }
    const turn = noticeTurn;
    player.play([item.clip]).catch(() => {
      if (turn === noticeTurn) hooks.onAudioNotice?.('noAudio');
    });
  };

  const sentence = doc.createElement('p');
  sentence.className = 'english-vc-sentence';
  sentence.appendChild(englishWordEl(item.sentence, doc));
  const listen = createUiButton(
    { label: `🔊 ${tei('listen')}`, variant: 'secondary', onClick: playClip },
    doc,
  );
  listen.classList.add('english-listen', 'english-vc-listen');
  const gloss = doc.createElement('p');
  gloss.className = 'english-vc-gloss';
  gloss.textContent = item.gloss;
  gloss.hidden = true;
  const row = doc.createElement('div');
  row.className = 'english-vc-scenes';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', tei('cueValueCheck'));
  body.append(sentence, gloss, listen, row);

  let picked: number | null = null;
  let lastChecked: number | null = null;
  let wrongPick: number | null = null;
  let removed: number | null = null;
  let hints = 0;
  let state: 'open' | 'solved' | 'revealed' = 'open';
  const pulse = (el: HTMLElement | undefined): void => {
    if (!el) return;
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
  };

  const buttons = scenes.map((code, index) => {
    const button = createUiButton(
      {
        label: '',
        variant: 'secondary',
        ariaLabel: tei('pictureN', { n: index + 1 }),
        onClick: () => {
          if (state !== 'open') return;
          noticeTurn += 1;
          picked = picked === index ? null : index;
          render();
        },
      },
      doc,
    );
    button.classList.add('english-choice', 'english-vc-scene');
    button.dataset.sceneIndex = String(index);
    // The game's own drawing, chosen by code; nothing from the pack reaches this markup.
    button.innerHTML = valueCheckSceneSvg(code);
    row.appendChild(button);
    return button;
  });

  const check = createUiButton(
    {
      label: tei('check'),
      onClick: () => {
        if (state !== 'open' || picked === null || picked === lastChecked) return;
        noticeTurn += 1;
        lastChecked = picked;
        const verdict = hooks.onAttempt({ kind: 'value-check', index: picked });
        if (verdict.correct) {
          state = 'solved';
          wrongPick = null;
          render();
          hooks.onSolved();
        } else if (!verdict.reveal) {
          wrongPick = picked;
          render();
          buttons[picked]?.classList.remove('shake');
          void buttons[picked]?.offsetWidth;
          buttons[picked]?.classList.add('shake');
        }
      },
    },
    doc,
  );
  check.classList.add('english-check', 'english-vc-check');
  const status = doc.createElement('p');
  status.className = 'english-vc-status';
  status.setAttribute('aria-live', 'polite');
  status.textContent = tei('valueCheckSameBoard');
  body.append(check, status);

  function render(): void {
    for (const [index, button] of buttons.entries()) {
      button.classList.toggle('selected', picked === index);
      button.classList.toggle('wrong', state === 'open' && wrongPick === index && picked === index);
      button.classList.toggle('correct', state === 'solved' && index === answer);
      button.classList.toggle('revealed', state === 'revealed' && index === answer);
      button.classList.toggle('hinted', hints >= 2 && index === answer);
      button.classList.toggle('eliminated', removed === index);
      button.setAttribute('aria-pressed', String(picked === index));
      // A revealed board picks nothing, so the right scene carries its answer in its name.
      const name = tei('pictureN', { n: index + 1 });
      button.setAttribute(
        'aria-label',
        state === 'revealed' && index === answer
          ? `${name}, ${tei('valueCheckCorrectAnswer')}`
          : removed === index
            ? `${name}, ${tei('valueCheckRemoved')}`
            : name,
      );
      button.disabled = state !== 'open' || removed === index;
    }
    const canCheck = picked !== null && picked !== lastChecked;
    check.disabled = state !== 'open' || !canCheck;
    check.hidden = state !== 'open';
    status.hidden = state !== 'open' || canCheck || picked === null;
    check.classList.toggle('english-vc-check--away', !status.hidden);
  }
  render();

  return {
    element: root,
    revealAnswer() {
      noticeTurn += 1;
      state = 'revealed';
      picked = null;
      wrongPick = null;
      render();
      pulse(buttons[answer]);
    },
    helpOnce() {
      if (state !== 'open' || hints >= 2) return false;
      hints += 1;
      noticeTurn += 1;
      if (hints === 1) {
        // A checked wrong scene is already known wrong: removing it would help
        // nothing, so rung 1 neither removes nor charges — but the count above
        // still advances, so rung 2 lights the right scene.
        if (wrongPick !== null) return false;
        // A random wrong scene: always the first would tell the child the answer
        // whenever the middle scene faded.
        const wrong = scenes.map((_, i) => i).filter((i) => i !== answer);
        removed = wrong[Math.floor(Math.random() * wrong.length)] ?? null;
        if (picked === removed) picked = null;
      }
      render();
      if (hints >= 2) pulse(buttons[answer]);
      return true;
    },
    showGloss() {
      gloss.hidden = false;
    },
    destroy() {
      player.stop();
      root.remove();
    },
  };
}
