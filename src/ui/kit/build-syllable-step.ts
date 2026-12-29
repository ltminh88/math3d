// The build-a-syllable widget: three rows of cards (first sound, rhyme, tone), one tap in
// each row, and the syllable standing big above them as it is spelled out — c, then ca, then
// cá. Tone cards draw the mark itself big on a dashed box, its name small underneath; the
// ngang card says không dấu. There is no ∅ card: syllables without a first sound never come
// to this widget.
import type { BuildSyllableAnswer } from '../../reasoning/reasoning-step-answers';
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import { joinSyllable, TONE_NAMES, type Tone } from '../../viet1/syllable';
import '../viet1/build-syllable-card.css';

type BuildStep = Extract<ReasoningStep, { kind: 'build-syllable' }>;

/** The tone mark alone, on a dotted circle so it has something to sit on. */
export const TONE_MARKS: Readonly<Record<Tone, string>> = {
  ngang: '◌',
  huyen: '◌̀',
  sac: '◌́',
  hoi: '◌̉',
  nga: '◌̃',
  nang: '◌̣',
};

export interface BuildSyllableWidget {
  element: HTMLElement;
  destroy(): void;
  markWrong(): void;
}

export function createBuildSyllableStep(
  step: BuildStep,
  onDone: (answer: BuildSyllableAnswer) => void,
  doc: Document,
): BuildSyllableWidget {
  const picked: { initial?: string; rhyme?: string; tone?: Tone } = {};
  const root = doc.createElement('div');
  root.className = 'viet1-build';
  const shown = doc.createElement('div');
  shown.className = 'viet1-build-shown';
  shown.textContent = '…';
  root.append(shown);

  const check = doc.createElement('button');
  check.type = 'button';
  check.className = 'viet1-build-check';
  check.textContent = 'Xong';
  check.disabled = true;
  check.addEventListener('click', () => {
    if (picked.initial && picked.rhyme && picked.tone)
      onDone({ initial: picked.initial, rhyme: picked.rhyme, tone: picked.tone });
  });

  const refresh = (): void => {
    shown.textContent =
      picked.initial && picked.rhyme
        ? joinSyllable(picked.initial, picked.rhyme, picked.tone ?? 'ngang')
        : (picked.initial ?? picked.rhyme ?? (picked.tone ? TONE_MARKS[picked.tone] : '…'));
    check.disabled = !(picked.initial && picked.rhyme && picked.tone);
  };

  const row = <T extends string>(
    label: string,
    values: readonly T[],
    face: (value: T, card: HTMLElement) => void,
    choose: (value: T) => void,
  ): HTMLElement => {
    const group = doc.createElement('div');
    group.className = 'viet1-build-row';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    for (const value of values) {
      const card = doc.createElement('button');
      card.type = 'button';
      card.className = 'viet1-build-card';
      card.dataset.value = value;
      face(value, card);
      card.setAttribute('aria-pressed', 'false');
      card.addEventListener('click', () => {
        choose(value);
        for (const other of group.querySelectorAll('.viet1-build-card')) {
          other.setAttribute('aria-pressed', String(other === card));
          other.className = other.className.replace(' viet1-build-wrong', '');
        }
        refresh();
      });
      group.append(card);
    }
    return group;
  };

  const text = (value: string, card: HTMLElement): void => {
    card.textContent = value;
  };
  const rows = [
    row('Âm đầu', step.initials, text, (value) => (picked.initial = value)),
    row('Vần', step.rhymes, text, (value) => (picked.rhyme = value)),
    row(
      'Dấu',
      step.tones,
      (tone, card) => {
        const mark = doc.createElement('span');
        mark.className = 'viet1-tone-mark';
        mark.textContent = TONE_MARKS[tone];
        const name = doc.createElement('span');
        name.className = 'viet1-tone-name';
        name.textContent = TONE_NAMES[tone];
        card.append(mark, name);
      },
      (value) => (picked.tone = value),
    ),
  ];
  root.append(...rows, check);

  return {
    element: root,
    destroy: () => root.remove(),
    markWrong: () => {
      const wrong = [
        picked.initial !== step.initial,
        picked.rhyme !== step.rhyme,
        picked.tone !== step.tone,
      ];
      rows.forEach((group, at) => {
        if (!wrong[at]) return;
        for (const card of group.querySelectorAll('.viet1-build-card'))
          if (card.getAttribute('aria-pressed') === 'true') card.className += ' viet1-build-wrong';
      });
    },
  };
}
