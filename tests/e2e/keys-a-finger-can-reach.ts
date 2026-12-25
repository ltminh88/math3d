// Measures the question in the practice dialog the way a finger meets it. "Nothing scrolls" and "every
// button is 44 px high" both hold while the hint lies on the last row of keys: here each key is asked
// for at its own place, scrolled to where it stands best.

export interface Reach {
  /** Keys that cannot be touched over their whole height, with what a finger meets instead. */
  covered: string[];
  /** Words of the question that lie under the close button or under the part below, px of a line. */
  hiddenWords: string[];
  /** How far the question scrolls, px. */
  scrolls: number;
}

/** Runs in the page, without anything from outside, so it can be sent there as source. */
export function reachInPage(): Reach {
  const content = document.getElementById('dialog-content') as HTMLElement;
  const steps = content.querySelector('.daily-steps') as HTMLElement;
  const asked = content.querySelector('.english-widget, .kit-step:not(.kit-step--done)');
  const found: Reach = {
    covered: [],
    hiddenWords: [],
    scrolls: Math.max(
      steps.scrollHeight - steps.clientHeight,
      content.scrollHeight - content.clientHeight,
    ),
  };
  const seen = (el: Element) => el.checkVisibility() && el.getBoundingClientRect().height > 0;
  const nameOf = (el: Element | null) => (el ? el.className.toString().split(' ')[0] : 'the edge');
  const before = steps.scrollTop;
  for (const key of [...(asked?.querySelectorAll('button') ?? [])].filter(seen)) {
    const box = steps.getBoundingClientRect();
    const from = key.getBoundingClientRect();
    steps.scrollTop += (from.top + from.bottom - box.top - box.bottom) / 2;
    const { left, right, top, bottom } = key.getBoundingClientRect();
    let missed = 0;
    let instead: Element | null = null;
    for (let y = Math.ceil(top) + 0.5; y < bottom; y += 1) {
      const met = document.elementFromPoint((left + right) / 2, y);
      if (met && key.contains(met)) continue;
      missed += 1;
      instead = met;
    }
    const says = key.textContent?.trim() || key.getAttribute('aria-label');
    if (missed > 2)
      found.covered.push(
        `"${says}" ${missed} of ${Math.round(bottom - top)} px under ${nameOf(instead)}`,
      );
  }
  steps.scrollTop = before;

  const room = steps.getBoundingClientRect();
  const parts = [
    document.querySelector('#dialog > .dialog-close'),
    ...content.querySelectorAll('.daily-hint-area, .feedback, .daily-footer button, .daily-next'),
  ].filter((part): part is Element => !!part && seen(part) && !!part.textContent?.trim());
  const words =
    '.kit-step__prompt, .kit-step__statement, .english-cue, .english-prompt, .english-question, ' +
    '.english-gloss, .english-sound-letter';
  for (const el of [...(asked?.querySelectorAll(words) ?? [])].filter(seen)) {
    const text = document.createRange();
    text.selectNodeContents(el);
    for (const line of text.getClientRects())
      for (const part of parts) {
        const over = part.getBoundingClientRect();
        const across = Math.min(line.right, over.right) - Math.max(line.left, over.left);
        const down =
          Math.min(line.bottom, over.bottom, room.bottom) - Math.max(line.top, over.top, room.top);
        // A line of text is higher than its letters by about 3 px on either side.
        if (across > 1 && down > 3)
          found.hiddenWords.push(`${nameOf(el)} ${Math.round(down)} px under ${nameOf(part)}`);
      }
  }
  return found;
}
