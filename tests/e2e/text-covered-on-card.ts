// What lies over what on a grade-1 card. "Nothing scrolls and no button covers another" is
// not enough: a grid row lower than its text lets the text run on under the next row, and
// then the hint line, the next question or an empty place hides the last line of a passage.
export interface CoveredText {
  /** What lies over what, and how many pixels deep; empty when every letter can be read. */
  readonly [what: string]: number;
}

/** Measures the card on the page. Runs inside the page (`page.evaluate(textCoveredOnCard)`),
 * so it uses nothing from outside itself. */
export function textCoveredOnCard(): CoveredText {
  interface Box {
    readonly left: number;
    readonly right: number;
    readonly top: number;
    readonly bottom: number;
  }
  const panel = document.querySelector('.math1-panel');
  if (!panel) throw new Error('no card on the page');
  const shown = (selector: string): Element[] =>
    [...panel.querySelectorAll(selector)].filter(
      (one) => one.getClientRects().length > 0 && getComputedStyle(one).visibility !== 'hidden',
    );
  const boxes = (selector: string): Box[] =>
    shown(selector).map((one) => one.getBoundingClientRect());
  // The letters themselves, line by line: a fifth of the line above and below them is air.
  const letters = (selector: string): Box[] =>
    shown(selector).flatMap((one) => {
      const walker = document.createTreeWalker(one, NodeFilter.SHOW_TEXT);
      const lines: Box[] = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const line of range.getClientRects())
          if (line.width > 0)
            lines.push({
              left: line.left,
              right: line.right,
              top: line.top + line.height * 0.2,
              bottom: line.bottom - line.height * 0.2,
            });
      }
      return lines;
    });
  const depth = (some: readonly Box[], others: readonly Box[]): number => {
    let deepest = 0;
    for (const a of some)
      for (const b of others) {
        if (a === b) continue;
        const wide = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const high = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (wide > 1 && high > 1) deepest = Math.max(deepest, Math.min(wide, high));
      }
    return Math.round(deepest);
  };

  const passage = letters('.kit-step-card__story');
  const question = letters('.kit-step:not(.kit-step--done) .kit-step__prompt');
  const statement = letters('.kit-step__statement');
  const remark = letters('.feedback');
  const settled = boxes('.kit-step--done .kit-step__answer');
  const hint = shown('.numberfort-hint')
    .filter((one) => one.textContent?.trim())
    .map((one) => one.getBoundingClientRect());
  const hintButton = letters('.numberfort-hint-button');
  const answers = boxes('.kit-step button');
  const places = boxes('.kit-order__slot, .viet1-build-shown');
  const loudspeaker = boxes('.kit-question-speaker');
  const covered = {
    'hint line on passage': depth(hint, passage),
    'hint line on answers': depth(hint, answers),
    'hint button on answers': depth(hintButton, answers),
    'question on passage': depth(question, passage),
    'statement on passage': depth(statement, passage),
    'answers on passage': depth(answers, passage),
    'empty places on passage': depth(places, passage),
    'remark on passage': depth(remark, passage),
    'remark on answers': depth(remark, answers),
    'remark on hint button': depth(remark, hintButton),
    'remark on hint line': depth(remark, hint),
    'settled lines on one another': depth(settled, settled),
    'settled line on passage': depth(settled, passage),
    'settled line on question': depth(settled, question),
    'loudspeaker on question': depth(loudspeaker, question),
    'loudspeaker on empty places': depth(loudspeaker, places),
    'loudspeaker on hint line': depth(loudspeaker, hint),
  };
  return Object.fromEntries(Object.entries(covered).filter(([, pixels]) => pixels > 1));
}
