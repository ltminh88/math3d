// The build-a-syllable widget: three rows of cards (first sound, rhyme, tone), one tap in
// each row, and the syllable standing big above them as it is spelled out — c, then ca, then
// cá. It plays an `order` step with `rows`: the cards are the step's tiles in its bank, each
// named by its tile, and the done button submits the three tile numbers. Tone cards draw the mark
// itself as svg strokes in a dashed box, its name small underneath; the không dấu card is
// an empty box. The mark is drawn, never typed: a dotted circle renders differently on
// every machine.
// There is no ∅ card: syllables without a first sound never come to this widget.
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import { joinSyllable, TONE_NAMES, type Tone } from '../../viet1/syllable';
import '../viet1/build-syllable-card.css';
import { tk } from './ui-kit-strings';

type BuildStep = Extract<ReasoningStep, { kind: 'order' }> & {
  readonly rows: NonNullable<Extract<ReasoningStep, { kind: 'order' }>['rows']>;
};

/** The stroke of each tone mark in its true shape, drawn in a 20 by 20 box set at 2,2 so
 * the mark stands big in its 28 px card. Không dấu has no stroke. */
const TONE_STROKES: Readonly<Record<Tone, string>> = {
  ngang: '',
  huyen: 'M5 5 L18 18',
  sac: 'M5 18 L18 5',
  hoi: 'M7.5 8 C8 3.5 16.5 3.5 16.5 8.5 C16.5 13 12 12.5 12 19',
  nga: 'M4 15 C6 7.5 9.5 8 12 12 C14.5 16 18 16.5 20 9',
  nang: '',
};

const SVG_NS = 'http://www.w3.org/2000/svg';

/** One tone mark as svg strokes, 28 px tall; an empty box for không dấu. */
function toneMarkSvg(tone: Tone, doc: Document): Element | undefined {
  if (tone === 'ngang') return undefined;
  const make = (tag: string): Element =>
    doc.createElementNS ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag);
  const svg = make('svg');
  svg.setAttribute('viewBox', '2 2 20 20');
  svg.setAttribute('width', '28');
  svg.setAttribute('height', '28');
  svg.setAttribute('aria-hidden', 'true');
  if (tone === 'nang') {
    const dot = make('circle');
    dot.setAttribute('cx', '12');
    dot.setAttribute('cy', '12');
    dot.setAttribute('r', '4.5');
    dot.setAttribute('fill', 'currentColor');
    svg.append(dot);
  } else {
    const stroke = make('path');
    stroke.setAttribute('d', TONE_STROKES[tone]);
    stroke.setAttribute('fill', 'none');
    stroke.setAttribute('stroke', 'currentColor');
    stroke.setAttribute('stroke-width', '3');
    stroke.setAttribute('stroke-linecap', 'round');
    stroke.setAttribute('stroke-linejoin', 'round');
    svg.append(stroke);
  }
  return svg;
}

const toneOfName = (name: string): Tone =>
  (Object.keys(TONE_NAMES) as Tone[]).find((tone) => TONE_NAMES[tone] === name) ?? 'ngang';

export interface BuildSyllableWidget {
  element: HTMLElement;
  destroy(): void;
  markWrong(): void;
}

export function createBuildSyllableStep(
  step: BuildStep,
  onDone: (sequence: number[]) => void,
  doc: Document,
): BuildSyllableWidget {
  const picked: (number | undefined)[] = [undefined, undefined, undefined];
  const root = doc.createElement('div');
  root.className = 'viet1-build';
  const shown = doc.createElement('div');
  shown.className = 'viet1-build-shown';
  shown.textContent = '…';
  root.append(shown);
  const bank = doc.createElement('div');
  bank.className = 'kit-order__bank';

  const check = doc.createElement('button');
  check.type = 'button';
  check.className = 'viet1-build-check kit-order__done';
  check.textContent = tk('ok');
  check.disabled = true;
  check.addEventListener('click', () => {
    if (picked.every((tile) => tile !== undefined)) onDone(picked as number[]);
  });

  const tileText = (tile: number): string =>
    [...step.rows.initials, ...step.rows.rhymes, ...step.rows.tones][tile] as string;

  const refresh = (): void => {
    const [initial, rhyme, tone] = picked.map((tile) =>
      tile === undefined ? undefined : tileText(tile),
    );
    shown.textContent =
      initial && rhyme
        ? joinSyllable(initial, rhyme, tone ? toneOfName(tone) : 'ngang')
        : (initial ?? rhyme ?? tone ?? '…');
    check.disabled = !picked.every((tile) => tile !== undefined);
  };

  const row = (
    label: string,
    at: number,
    values: readonly string[],
    face: (value: string, card: HTMLElement) => void,
  ): HTMLElement => {
    const group = doc.createElement('div');
    group.className = 'viet1-build-row';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    values.forEach((value, place) => {
      const tile = at * 3 + place;
      const card = doc.createElement('button');
      card.type = 'button';
      card.className = 'viet1-build-card kit-order__tile';
      card.dataset.tile = String(tile);
      card.setAttribute('aria-label', value);
      face(value, card);
      card.setAttribute('aria-pressed', 'false');
      card.addEventListener('click', () => {
        picked[at] = tile;
        for (const other of group.querySelectorAll('.viet1-build-card')) {
          other.setAttribute('aria-pressed', String(other === card));
          other.className = other.className.replace(' viet1-build-wrong', '');
        }
        refresh();
      });
      group.append(card);
    });
    return group;
  };

  const text = (value: string, card: HTMLElement): void => {
    card.textContent = value;
  };
  const rows = [
    row(tk('buildInitial'), 0, step.rows.initials, text),
    row(tk('buildRhyme'), 1, step.rows.rhymes, text),
    row(tk('buildTone'), 2, step.rows.tones, (name, card) => {
      const mark = doc.createElement('span');
      mark.className = 'viet1-tone-mark';
      const drawn = toneMarkSvg(toneOfName(name), doc);
      if (drawn) mark.append(drawn);
      const label = doc.createElement('span');
      label.className = 'viet1-tone-name';
      label.textContent = name;
      card.append(mark, label);
    }),
  ];
  bank.append(...rows);
  root.append(bank, check);

  return {
    element: root,
    destroy: () => root.remove(),
    markWrong: () => {
      rows.forEach((group, at) => {
        if (picked[at] === step.answer[at]) return;
        for (const card of group.querySelectorAll('.viet1-build-card'))
          if (card.getAttribute('aria-pressed') === 'true') card.className += ' viet1-build-wrong';
      });
    },
  };
}
