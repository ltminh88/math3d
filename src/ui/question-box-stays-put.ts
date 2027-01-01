// The remark after a wrong tap and the hints open inside the box of a question. This tells its
// sheet how much has opened since the child first touched it (`--opened`), and the sheet keeps the
// answers where they were (question-box-place.css). What counts is the question as it asks now, not
// what happened before, so that a device turned and turned back shows it where it was, give or take
// a few pixels.

const heightOf = (box: HTMLElement): number => Number.parseFloat(getComputedStyle(box).height);

/** The height of the box as it asks, without the remark and the hints that have opened in it. */
function heightAsking(box: HTMLElement): number {
  const opened = box.querySelectorAll<HTMLElement>('.feedback, .daily-hint-area, #hint-area');
  const lists = [...box.querySelectorAll<HTMLElement>('#dialog-content, .daily-steps')];
  const scrolled = lists.map((list) => list.scrollTop);
  for (const part of opened) part.style.display = 'none';
  const height = heightOf(box);
  for (const part of opened) part.style.display = '';
  // With less in it a list may have had less to scroll.
  for (const [i, list] of lists.entries())
    if (list.scrollTop !== scrolled[i]) list.scrollTop = scrolled[i] ?? 0;
  return height;
}

/** The box of the question that is asked now. */
let held: { settle(): void; turned(): void; letGo(): void } | null = null;

/** For whoever changes the height of something in the box by its style alone, which the box does
 * not watch: the empty rooms of an ordering board do (rooms-give-way.ts). */
export function questionBoxLooksAgain(): void {
  held?.settle();
}

/** For a board that lies differently in another window: the box has measured itself there before
 * the board was laid anew. */
export function questionBoxAsksAnew(): void {
  held?.turned();
}

/** Puts the box back in the middle: another dialog takes its place, or it closes. */
export function letQuestionBoxGo(): void {
  held?.letGo();
  held = null;
}

/** Keeps the answers of `bodyHtml` where they are. A dialog that asks nothing stays centred. */
export function holdQuestionBox(box: HTMLElement, bodyHtml: string): void {
  letQuestionBoxGo();
  if (!/class="(daily-steps|answers)"/.test(bodyHtml) || typeof MutationObserver === 'undefined')
    return;
  /** Its height as it asks; not known before the first touch, for a picture can come late. */
  let asking: number | null = null;
  /** The step the child is at. A question without steps has its answers on show to the end. */
  const stepNow = (): string =>
    ['.kit-step', '.kit-step--done'].map((rows) => box.querySelectorAll(rows).length).join();
  let step = '';

  const settle = (): void => {
    if (asking === null) return;
    // Each step is a question of its own, and stands where it would have stood from the start. So
    // does the last one when it is done: its answers are gone.
    if (stepNow() !== step) {
      step = stepNow();
      asking = heightAsking(box);
    }
    const opened = `${heightOf(box) - asking}px`;
    if (box.style.getPropertyValue('--opened') !== opened)
      box.style.setProperty('--opened', opened);
  };
  const touch = (): void => {
    if (asking !== null) return;
    step = stepNow();
    asking = heightOf(box);
  };
  const turned = (): void => {
    if (asking === null) return;
    asking = heightAsking(box);
    settle();
  };

  const over = new AbortController();
  const { signal } = over;
  for (const type of ['pointerdown', 'click', 'keydown'])
    box.addEventListener(type, touch, { capture: true, signal });
  // Mostly the tap itself opens something; a board that takes its time is seen to right after.
  box.addEventListener('click', settle, { signal });
  const changed = new MutationObserver(settle);
  changed.observe(box, { attributeFilter: ['class', 'hidden'], childList: true, subtree: true });
  addEventListener('resize', turned, { signal });
  const letGo = (): void => {
    over.abort();
    changed.disconnect();
    box.style.removeProperty('--opened');
  };
  held = { settle, turned, letGo };
}
