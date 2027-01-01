// The text of a reading stage, beside the card that asks about it. Its four questions come and go
// while it stays as it is, so a child who has found the place keeps it. The sentences that tell an
// answer carry a mark from the start; the sheet shows it once the second hint is there.
import { defineStrings } from '../../i18n/i18n';
import type { ReadingItem } from '../../viet3/reading-question';
import type { ReadingText } from '../../viet3/reading-text';
import { useLargestLetters } from './largest-letters';

const words = defineStrings('viet3-text', {
  vi: { label: 'Bài đọc' },
  en: { label: 'The text to read' },
});

const SECOND_HINT = 2;
/** Air above the marked sentences when the text has moved to show them, where there is any left. */
const AIR = 12;

export interface TextPane {
  readonly element: HTMLElement;
  /** A question is asked: its text is printed, unless it is the one that is there already. */
  show(item: ReadingItem): void;
}

export function createTextPane(hintArea: HTMLElement, signal: AbortSignal): TextPane {
  const pane = document.createElement('section');
  pane.className = 'viet3-text';
  pane.setAttribute('aria-label', words('label'));
  // The stories are Vietnamese on an English page too.
  pane.setAttribute('lang', 'vi');
  pane.setAttribute('tabindex', '0');
  let printed: ReadingText | undefined;

  const bringToldIntoSight = (): void => {
    if (Number(hintArea.dataset.rung ?? 0) < SECOND_HINT) return;
    const told = [...pane.querySelectorAll('[data-told]')].map((one) =>
      one.getBoundingClientRect(),
    );
    const box = pane.getBoundingClientRect();
    const top = Math.min(...told.map((one) => one.top));
    const bottom = Math.max(...told.map((one) => one.bottom));
    if (top >= box.top && bottom <= box.bottom) return;
    const air = Math.max(0, Math.min(AIR, (box.bottom - box.top - (bottom - top)) / 2));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    pane.scrollBy({ top: top - box.top - air, behavior: reduced ? 'auto' : 'smooth' });
  };
  const hints = new MutationObserver(bringToldIntoSight);
  hints.observe(hintArea, { attributes: true, attributeFilter: ['data-rung'] });
  const room = new ResizeObserver(() => useLargestLetters(pane));
  room.observe(pane);
  signal.addEventListener('abort', () => {
    hints.disconnect();
    room.disconnect();
  });

  return {
    element: pane,
    show({ text, told: [first, last] }) {
      if (text !== printed) {
        printed = text;
        pane.replaceChildren(...print(text));
        pane.scrollTop = 0;
        useLargestLetters(pane);
      }
      pane.querySelectorAll('[data-sentence]').forEach((one, i) => {
        one.toggleAttribute('data-told', i + 1 >= first && i + 1 <= last);
      });
    },
  };
}

function print({ title, paragraphs }: ReadingText): HTMLElement[] {
  const heading = document.createElement('h2');
  heading.textContent = title;
  return [
    heading,
    ...paragraphs.map((sentences) => {
      const paragraph = document.createElement('p');
      for (const sentence of sentences) {
        const part = document.createElement('span');
        part.toggleAttribute('data-sentence', true);
        part.textContent = sentence;
        paragraph.append(...(paragraph.firstChild ? [' ', part] : [part]));
      }
      return paragraph;
    }),
  ];
}
