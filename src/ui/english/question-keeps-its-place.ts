// In a level an English question stands in the middle of the room that heading, remark and buttons
// leave it. A remark of two lines takes some of that room, a line that opens under a board makes the
// board taller, and either way every answer moved, 4-53 px on an upright phone, just as the finger
// came down for the next one. From the first touch until it is over a question is drawn where it
// stood then, as far as its room allows: it never lies over the remark and never makes the run
// scroll. A device turned in between shows it where it would have stood in the new window.

/** The parts of the run that its place depends on. */
interface Run {
  readonly root: HTMLElement;
  /** In here its questions stand, one after the other. */
  readonly itemArea: HTMLElement;
  readonly feedback: HTMLElement;
  readonly nextButton: HTMLElement;
}

interface Held {
  readonly question: HTMLElement;
  /** Where its answers stood on the screen before anything had opened, in px. */
  readonly stood: number;
  /** The window they stood there in, and what the line of remarks said: that the sound is off. */
  readonly window: string;
  readonly words: readonly Node[];
  /** How far it is drawn below its place in the layout, in px. */
  below: number;
}

/** Where `part` begins on the screen. One without a box of its own, as the answers are where the
 * button that checks them stands beside the listen button, begins with the highest part in it. */
function topOf(part: Element): number {
  const { top, height } = part.getBoundingClientRect();
  return height > 0 ? top : Math.min(...[...part.children].map(topOf));
}

export function keepQuestionsInPlace(run: Run, doc: Document): void {
  const { root, itemArea, feedback, nextButton } = run;
  const view = doc.defaultView;
  if (!view || typeof MutationObserver === 'undefined' || typeof ResizeObserver === 'undefined')
    return;
  let held: Held | null = null;

  const boxOf = (part: Element) => part.getBoundingClientRect();
  const windowNow = () => `${view.innerWidth} ${view.innerHeight}`;
  // Not the question's own top: a hint may take away lines above the answers.
  const answersOf = (question: HTMLElement) => {
    const top = topOf(question.querySelector('.english-widget__body') ?? question);
    return (Number.isFinite(top) ? top : boxOf(question).top) + root.scrollTop;
  };
  const heldNow = (question: HTMLElement, words: readonly Node[]): Held => ({
    question,
    stood: answersOf(question),
    window: windowNow(),
    words,
    below: 0,
  });

  const hold = () => {
    const question = itemArea.querySelector<HTMLElement>('.english-widget');
    if (!question || question === held?.question) return;
    held = heldNow(
      question,
      [...feedback.childNodes].map((node) => node.cloneNode(true)),
    );
  };
  for (const type of ['pointerdown', 'click', 'keydown'])
    root.addEventListener(type, hold, { capture: true });

  /** The same question in another window, measured with nothing said about it yet. */
  const turned = ({ question, words }: Held): Held => {
    const [said, scrolled] = [[...feedback.childNodes], root.scrollTop];
    feedback.replaceChildren(...words);
    question.style.translate = '';
    const now = heldNow(question, words);
    feedback.replaceChildren(...said);
    root.scrollTop = scrolled;
    return now;
  };

  const settle = () => {
    if (!held?.question.isConnected) return;
    if (held.window !== windowNow()) held = turned(held);
    const { question, stood, below } = held;
    const [own, around] = [boxOf(question), boxOf(itemArea)];
    const highest = around.top - own.top + below;
    const lowest = Math.max(0, around.bottom - own.bottom + below);
    // Once it is over no tap is on its way to an answer: it takes the middle again.
    const wanted = nextButton.hidden ? stood - answersOf(question) + below : 0;
    const next = Math.min(Math.max(wanted, highest), lowest);
    // Less than half a pixel is a rounded number, no movement.
    if (Math.abs(next - below) < 0.5) return;
    held.below = next;
    question.style.translate = `0 ${next}px`;
  };
  // Remarks, hints and meanings open anywhere in the run, and this runs before they are drawn. The
  // room also changes from outside, when the whole panel grows for a taller board.
  const everything = { attributes: true, characterData: true, childList: true, subtree: true };
  new MutationObserver(settle).observe(root, everything);
  new ResizeObserver(settle).observe(itemArea);
}
