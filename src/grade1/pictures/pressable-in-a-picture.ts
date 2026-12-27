// Pressing a part of a counting picture. Things and the recount button share the time of the last
// touch, for the click after a touch can land on another part than the touch did.

let lastTouch = 0;

/** Makes a part of a picture a button for a finger, a mouse, a key and a screen reader. */
export function pressable(element: SVGGElement, label: string, press: () => void): void {
  element.setAttribute('role', 'button');
  element.setAttribute('tabindex', '0');
  element.setAttribute('aria-label', label);
  // The touch itself counts. The click after a touch is let pass: the recount button hides as it
  // clears the numbers, and that click would land on the thing under it and count it again. A
  // click with no touch before it is a screen reader pressing the button, and that counts.
  element.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    lastTouch = Date.now();
    press();
  });
  // A mouse press must not leave the focus on the thing: the number keys answer the question.
  element.addEventListener('mousedown', (event) => event.preventDefault());
  element.addEventListener('click', () => {
    if (Date.now() - lastTouch > 700) press();
  });
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    // The level would take the key as an answer, and the page would scroll.
    event.preventDefault();
    event.stopPropagation();
    press();
  });
}
