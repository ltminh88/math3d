// What a child has in front of them while a text is read: every part of the reading card with its
// place, and what is wrong with them. It runs inside the page.

export interface ReadingCardLook {
  /** Left, top, right and bottom of every part on show. */
  readonly places: Readonly<Record<string, readonly number[]>>;
  readonly faults: readonly string[];
}

export interface LeastSizes {
  readonly letters: number;
  readonly button: number;
}

export function lookAtReadingCard({ letters, button }: LeastSizes): ReadingCardLook {
  const panel = document.querySelector('.viet3-reading-card') as HTMLElement;
  const part = (selector: string) => panel.querySelector<HTMLElement>(selector);
  const shown = (one: HTMLElement | null): one is HTMLElement =>
    !!one && one.getClientRects().length > 0 && getComputedStyle(one).visibility !== 'hidden';
  const box = (one: Element): number[] => {
    const { left, top, right, bottom } = one.getBoundingClientRect();
    return [left, top, right, bottom];
  };
  const places: Record<string, number[]> = {};
  const faults: string[] = [];
  const put = (name: string, one: HTMLElement | null): void => {
    if (shown(one)) places[name] = box(one);
  };
  const text = part('.viet3-text') as HTMLElement;
  const said = part('.feedback');
  put('the text', text);
  put('the question', part('.kit-step-card__story'));
  put('the hint button', part('.numberfort-hint-button'));
  put('the remark', said?.textContent ? said : null);
  put('the hint', part('.numberfort-hint'));
  put('the tick', part('.kit-step--done'));
  put('the way on', part('.numberfort-next'));
  panel.querySelectorAll<HTMLElement>('.kit-choices button').forEach((one, i) => {
    put(`answer ${i + 1}`, one);
  });
  const own = Object.keys(places);
  for (const name of ['.level-leave', '.numberfort-progress', '.numberfort-guide', '.level-zoom'])
    put(name, document.querySelector<HTMLElement>(name));

  const all = Object.entries(places);
  all.forEach(([name, a], i) => {
    if (own.includes(name)) {
      const out = Math.max(
        -(a[0] ?? 0),
        -(a[1] ?? 0),
        (a[2] ?? 0) - innerWidth,
        (a[3] ?? 0) - innerHeight,
      );
      if (out > 0.5) faults.push(`${name} is ${out.toFixed(1)} px out of the window`);
    }
    for (const [other, b] of all.slice(i + 1)) {
      const wide = Math.min(a[2] ?? 0, b[2] ?? 0) - Math.max(a[0] ?? 0, b[0] ?? 0);
      const high = Math.min(a[3] ?? 0, b[3] ?? 0) - Math.max(a[1] ?? 0, b[1] ?? 0);
      if (wide > 1 && high > 1)
        faults.push(`${name} lies on ${other}, ${wide.toFixed(0)}x${high.toFixed(0)} px`);
    }
  });
  // Only the text may scroll, and only up and down.
  if (panel.scrollHeight - panel.clientHeight > 1)
    faults.push(`the card scrolls ${panel.scrollHeight - panel.clientHeight} px`);
  if (panel.scrollWidth - panel.clientWidth > 1) faults.push('the card scrolls sideways');
  if (text.scrollWidth - text.clientWidth > 1) faults.push('the text scrolls sideways');
  const size = Number.parseFloat(getComputedStyle(text).fontSize);
  if (size < letters) faults.push(`the text has letters of ${size} px`);
  for (const one of panel.querySelectorAll<HTMLElement>('button')) {
    if (!shown(one)) continue;
    const { height } = one.getBoundingClientRect();
    if (height < button - 0.5) faults.push(`"${one.textContent?.trim()}" is ${height} px high`);
  }
  // Words stay inside their own box; the boxes of letters are taller than their line.
  const printed = [
    ...panel.querySelectorAll<HTMLElement>('button'),
    said,
    part('.numberfort-hint'),
  ];
  for (const one of [...printed, part('.kit-step-card__story'), part('.kit-step--done')]) {
    if (!shown(one) || !one.textContent?.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(one);
    const ink = range.getBoundingClientRect();
    const [left = 0, top = 0, right = 0, bottom = 0] = box(one);
    if (
      ink.left < left - 1 ||
      ink.right > right + 1 ||
      ink.top < top - 3 ||
      ink.bottom > bottom + 3
    )
      faults.push(`"${one.textContent.trim().slice(0, 30)}" is wider than its box`);
  }
  // From the second hint on the sentences that tell the answer are marked, and in sight.
  if (Number(part('.numberfort-hint')?.dataset.rung ?? 0) >= 2) {
    const told = [...text.querySelectorAll<HTMLElement>('[data-told]')];
    const [, top = 0, , bottom = 0] = box(text);
    const first = Math.min(...told.map((one) => one.getBoundingClientRect().top));
    const last = Math.max(...told.map((one) => one.getBoundingClientRect().bottom));
    if (!told.length) faults.push('no sentence is marked');
    else if (last - first < bottom - top && (first < top - 1 || last > bottom + 1))
      faults.push('the marked sentences are out of sight');
    const plain = text.querySelector('[data-sentence]:not([data-told])') as HTMLElement;
    const ground = (one: HTMLElement) => getComputedStyle(one).backgroundColor;
    if (told[0] && ground(told[0]) === ground(plain)) faults.push('the mark cannot be seen');
  }
  return { places, faults };
}
