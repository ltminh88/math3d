// Measuring one card of stage 2 where it stands, in the stage or the practice box:
// nothing scrolls or covers words, the sentence stands once across the card in one
// size, and every target is big enough with room around it. Returns the faults and
// where the buttons stand, so a caller can say whether anything moved one.
import type { Page } from '@playwright/test';
import { outsideFaults } from './viet3-stage2-outside';

export interface Measured {
  faults: string[];
  places: { text: string; box: number[]; where: string }[];
}

export async function measureCard(
  page: Page,
  root: string,
  kind: string,
  about: string,
): Promise<Measured> {
  const measured = await page.evaluate(
    ({ root, kind, about }) => {
      const faults: string[] = [];
      const host = document.querySelector(root) as HTMLElement;
      const card = (host.querySelector('.numberfort-card') ?? host) as HTMLElement;
      for (const [name, one] of [
        ['host', host],
        ['card', card],
      ] as const) {
        if (one.scrollHeight - one.clientHeight > 1)
          faults.push(`${kind}: the ${name} scrolls ${one.scrollHeight - one.clientHeight} px`);
        if (one.scrollWidth - one.clientWidth > 1)
          faults.push(`${kind}: the ${name} scrolls sideways`);
      }
      const buttons = [...host.querySelectorAll<HTMLElement>('button')].filter(
        (one) => one.getClientRects().length > 0 && one.textContent?.trim(),
      );
      const story = host.querySelector<HTMLElement>('.kit-step-card__story');
      const hintArea = host.querySelector<HTMLElement>('.numberfort-hint, .daily-hint-area');
      const parts = [
        ...buttons,
        ...(story ? [story] : []),
        ...(hintArea?.textContent?.trim() ? [hintArea] : []),
      ];
      for (const one of parts) {
        const r = one.getBoundingClientRect();
        if (
          r.left < -0.5 ||
          r.top < -0.5 ||
          r.right > innerWidth + 0.5 ||
          r.bottom > innerHeight + 0.5
        )
          faults.push(`${kind}: "${one.textContent?.trim().slice(0, 24)}" is out of the window`);
        // The coin that pops over the next button is wider than it on purpose.
        if (one.matches('.daily-next')) continue;
        const range = document.createRange();
        range.selectNodeContents(one);
        const ink = range.getBoundingClientRect();
        if (
          ink.left < r.left - 1 ||
          ink.right > r.right + 1 ||
          ink.top < r.top - 3 ||
          ink.bottom > r.bottom + 3
        )
          faults.push(`${kind}: "${one.textContent?.trim().slice(0, 24)}" is wider than its box`);
      }
      const boxes = parts.map((one) => one.getBoundingClientRect());
      boxes.forEach((a, i) => {
        boxes.slice(i + 1).forEach((b, j) => {
          const wide = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const high = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (wide > 1 && high > 1)
            faults.push(
              `${kind}: "${parts[i]?.textContent?.trim().slice(0, 24)}" lies on "${parts[i + j + 1]?.textContent?.trim().slice(0, 24)}"`,
            );
        });
      });
      const wide = innerWidth > 700 && innerHeight > 559;
      const least = wide ? 22 : innerWidth >= 560 && innerHeight <= 520 ? 18 : 20;
      const fontOf = (one: Element) => Number.parseFloat(getComputedStyle(one).fontSize);
      const sentence = host.querySelector('.kit-in-text__sentence');
      if (sentence) {
        if (sentence.textContent !== about)
          faults.push(`${kind}: the sentence tapped in is not the sentence asked about`);
        if (story?.textContent?.includes(about))
          faults.push(`${kind}: the sentence is printed twice`);
        const size = fontOf(sentence);
        // In the stage the sentence takes the card's size, in the practice box
        // the letter size of the other grade-3 questions there.
        const wanted =
          Number.parseFloat(getComputedStyle(host).getPropertyValue('--viet-sentence-button')) ||
          Number.parseFloat(
            getComputedStyle(
              document.querySelector('#dialog-content') as HTMLElement,
            ).getPropertyValue('--v3-letter'),
          );
        if (wanted && Math.abs(size - wanted) > 0.5)
          faults.push(`${kind}: the sentence is ${size}px, not the card's ${wanted}px`);
        if (!wanted && size < 20) faults.push(`${kind}: the sentence is ${size}px, under 20px`);
        for (const word of sentence.querySelectorAll('.kit-in-text__word'))
          if (Math.abs(fontOf(word) - size) > 0.5)
            faults.push(`${kind}: a word of the sentence is ${fontOf(word)}px, the rest ${size}px`);
        if (sentence.getBoundingClientRect().width < card.getBoundingClientRect().width * 0.7)
          faults.push(`${kind}: the sentence does not span the card`);
      }
      const board = host.querySelector('.kit-sort');
      if (board) {
        if (board.getBoundingClientRect().width < card.getBoundingClientRect().width * 0.7)
          faults.push(`${kind}: the board does not span the card`);
        for (const one of board.querySelectorAll('.kit-sort__card, .kit-sort__name'))
          if (
            fontOf(one) <
            (one.matches('.kit-sort__name:lang(en)') && innerWidth <= 430 ? 18 : least)
          )
            faults.push(
              `${kind}: "${one.textContent?.trim()}" is ${fontOf(one)}px, under ${least}px`,
            );
        for (const group of board.querySelectorAll('.kit-sort__group')) {
          const name = group.querySelector('.kit-sort__name')?.getBoundingClientRect();
          const place = group.querySelector('.kit-sort__place')?.getBoundingClientRect();
          if (name && place && place.top - name.bottom < 7.5)
            faults.push(
              `${kind}: a group name stands ${Math.round(place.top - name.bottom)}px over its first card`,
            );
        }
      }
      const targets = host.querySelectorAll<HTMLElement>(
        '.kit-in-text__word, .kit-sort__card, .kit-sort__name, .kit-choices button, .kit-multi__done, .kit-match__done',
      );
      // A word tapped in its sentence stands in a .kit-choices row too, but
      // it is a target of its own: the wide-window height and the gap rule
      // below are for it as for a card, not for an ordinary choice button.
      const plainChoice = (one: HTMLElement) =>
        one.matches('.kit-choices button') && !one.matches('.kit-in-text__word');
      for (const one of targets) {
        const r = one.getBoundingClientRect();
        const tall = wide && !plainChoice(one) ? 55.5 : 43.5;
        if (r.height < tall || r.width < 43.5)
          faults.push(
            `${kind}: "${one.textContent?.trim().slice(0, 24)}" is ${Math.round(r.width)}x${Math.round(r.height)}px`,
          );
      }
      // Every syllable on a target stands on one line, and two targets keep
      // at least 7.5px between them.
      const targetList = [...targets];
      for (const one of targetList) {
        const walker = document.createTreeWalker(one, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent ?? '';
          for (const match of text.matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            if (range.getClientRects().length > 1)
              faults.push(`${kind}: the syllable "${match[0]}" breaks over two lines`);
          }
        }
      }
      const spaced = targetList.filter((one) => !plainChoice(one));
      spaced.forEach((one, i) => {
        const a = one.getBoundingClientRect();
        for (const other of spaced.slice(i + 1)) {
          const b = other.getBoundingClientRect();
          const dx = Math.max(b.left - a.right, a.left - b.right);
          const dy = Math.max(b.top - a.bottom, a.top - b.bottom);
          const gap = dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy);
          if (gap < 7.5)
            faults.push(
              `${kind}: "${one.textContent?.trim().slice(0, 16)}" stands ${gap.toFixed(1)}px from "${other.textContent?.trim().slice(0, 16)}"`,
            );
        }
      });
      return {
        faults,
        places: buttons
          .filter((one) =>
            one.matches(
              '.kit-in-text__word, .kit-sort__card, .kit-sort__name, .kit-choices button, .kit-multi__done, .kit-match__done',
            ),
          )
          .map((one) => {
            const { left, top, right, bottom } = one.getBoundingClientRect();
            const where = one.matches('.kit-sort__name')
              ? 'name'
              : one.matches('.kit-match__done')
                ? 'done'
                : one.closest('.kit-sort__bank')
                  ? 'bank'
                  : 'answer';
            return { text: one.textContent?.trim() ?? '', box: [left, top, right, bottom], where };
          }),
      };
    },
    { root, kind, about },
  );
  if (root === '.viet1-panel') measured.faults.push(...(await page.evaluate(outsideFaults, kind)));
  return measured;
}

export { movedFaults } from './viet3-stage2-outside';
