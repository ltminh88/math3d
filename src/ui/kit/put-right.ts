// A question is held where the child found it: a practice question by its box
// (question-box-stays-put.ts), one in an English level by the run (question-keeps-its-place.ts).
// Both hear of what opens in it, but only when the script that opens it has ended, and not at all of
// the empty rooms of an ordering board, which give way by their style alone. A board that is about
// to measure where it stands says so first, and whoever holds its question puts that right at once.
const ABOUT_TO_MEASURE = 'about-to-measure';

/** Said anywhere inside the question. */
export function putRight(part: HTMLElement): void {
  part.dispatchEvent(new Event(ABOUT_TO_MEASURE, { bubbles: true }));
}

/** For whoever holds the question in `around`, until `signal` says that it is let go. */
export function whenPutRight(around: HTMLElement, then: () => void, signal?: AbortSignal): void {
  around.addEventListener(ABOUT_TO_MEASURE, then, { signal });
}
