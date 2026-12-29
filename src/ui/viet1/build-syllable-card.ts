// The one new way of answering grade-1 Vietnamese needs: build a syllable from three cards —
// its first sound, its rhyme, its tone — because spelling out is the core skill a ready-made
// choice button does not practise. The joined syllable stands big above the rows as the child
// taps; the ngang card says không dấu, the name a first-grader learns.
import { joinSyllable, TONE_NAMES, type Tone } from '../../viet1/syllable';
import './build-syllable-card.css';

export interface BuildCards {
  readonly initial: string;
  readonly rhyme: string;
  readonly tone: Tone;
  readonly initials: readonly string[];
  readonly rhymes: readonly string[];
  readonly tones: readonly Tone[];
}

export function renderBuildCard(
  host: HTMLElement,
  build: BuildCards,
  onAnswer: (correct: boolean) => void,
): void {
  const picked: { initial?: string; rhyme?: string; tone?: Tone } = {};
  const root = document.createElement('div');
  root.className = 'viet1-build';
  const shown = document.createElement('div');
  shown.className = 'viet1-build-shown';
  shown.textContent = '…';
  root.append(shown);

  const refresh = (): void => {
    shown.textContent =
      picked.initial !== undefined && picked.rhyme !== undefined && picked.tone !== undefined
        ? joinSyllable(picked.initial, picked.rhyme, picked.tone)
        : '…';
    check.disabled = shown.textContent === '…';
  };

  const row = <T extends string>(
    label: string,
    values: readonly T[],
    name: (value: T) => string,
    choose: (value: T) => void,
  ): void => {
    const group = document.createElement('div');
    group.className = 'viet1-build-row';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    for (const value of values) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'viet1-build-card';
      card.textContent = name(value);
      card.setAttribute('aria-pressed', 'false');
      card.addEventListener('click', () => {
        choose(value);
        for (const other of group.querySelectorAll('.viet1-build-card'))
          other.setAttribute('aria-pressed', String(other === card));
        refresh();
      });
      group.append(card);
    }
    root.append(group);
  };

  row(
    'Âm đầu',
    build.initials,
    (value) => value || '∅',
    (value) => (picked.initial = value),
  );
  row(
    'Vần',
    build.rhymes,
    (value) => value,
    (value) => (picked.rhyme = value),
  );
  row(
    'Dấu',
    build.tones,
    (tone) => TONE_NAMES[tone],
    (tone) => (picked.tone = tone),
  );

  const check = document.createElement('button');
  check.type = 'button';
  check.className = 'viet1-build-check';
  check.textContent = 'Xong';
  check.disabled = true;
  check.addEventListener('click', () =>
    onAnswer(
      picked.initial === build.initial &&
        picked.rhyme === build.rhyme &&
        picked.tone === build.tone,
    ),
  );
  root.append(check);
  host.replaceChildren(root);
}
