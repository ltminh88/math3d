// In a level an English question stands in the middle of the room that heading, remark and buttons
// leave it. A remark of two lines takes some of that room, a line that opens under a board makes the
// board taller, and either way every answer moved, 4-53 px on an upright phone, just as the finger
// came down for the next one. From the first touch until it is over a question stands where it
// stood then, as far as its room allows: empty room above it or below it pushes it there, and gives
// way by itself where there is none to spare (question-keeps-its-place.css). A device turned in
// between shows it where it would have stood in the new window.
import { whenPutRight } from '../kit/put-right';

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
}

/** What stays free under a question that is pushed down, in px, where that costs it nothing: an emoji
 * is higher than its line, and sticks out there by so much or less, in one window and not in another. */
const AIR = 8;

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

  const windowNow = () => `${view.innerWidth} ${view.innerHeight}`;
  // Not the question's own top: a hint may take away lines above the answers.
  const answersOf = (question: HTMLElement) => {
    const top = topOf(question.querySelector('.english-widget__body') ?? question);
    return (Number.isFinite(top) ? top : question.getBoundingClientRect().top) + root.scrollTop;
  };

  /** Moves the question by so many px, upwards with less than none, and keeps `air` px under it. */
  const push = (down: number, air = 0) => {
    // One that stands in the middle goes down by half of what opens above it.
    const middle = view.getComputedStyle(itemArea).justifyContent.includes('center');
    const room = middle ? 2 * down : down;
    itemArea.style.setProperty('--room-above', `${Math.max(0, room) + (middle ? air : 0)}px`);
    itemArea.style.setProperty('--room-below', `${Math.max(0, -room) + air}px`);
  };

  /** By how much its room is too low for the question and what sticks out under it. */
  const sticksOut = () => itemArea.scrollHeight - itemArea.clientHeight;

  const putBack = ({ question, stood }: Held) => {
    const down = stood - answersOf(question);
    if (down <= 0) return push(down);
    push(down, AIR);
    const air = Math.max(0, AIR - Math.max(0, stood - answersOf(question)));
    if (air < AIR) push(down, air);
    const more = sticksOut();
    if (more > 0) push(down, air + more);
  };

  const heldNow = (question: HTMLElement, words: readonly Node[]): Held => ({
    question,
    stood: answersOf(question),
    window: windowNow(),
    words,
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
    push(0);
    const now = heldNow(question, words);
    feedback.replaceChildren(...said);
    root.scrollTop = scrolled;
    return now;
  };

  const settle = () => {
    if (!held) return;
    // Once it is over no tap is on its way to an answer: it takes the middle again.
    const over = !held.question.isConnected || !nextButton.hidden;
    if (!over && held.window !== windowNow()) held = turned(held);
    // Less than half a pixel is a rounded number, no movement.
    if (!over && Math.abs(held.stood - answersOf(held.question)) < 0.5 && sticksOut() <= 0) return;
    push(0);
    if (!over) putBack(held);
    inTheRun.takeRecords();
  };
  // Remarks, hints and meanings open anywhere in the run, and this runs before they are drawn. The
  // room also changes from outside, when the whole panel grows for a taller board.
  const everything = { attributes: true, characterData: true, childList: true, subtree: true };
  const inTheRun = new MutationObserver(settle);
  inTheRun.observe(root, everything);
  new ResizeObserver(settle).observe(itemArea);
  whenPutRight(root, settle);
}
