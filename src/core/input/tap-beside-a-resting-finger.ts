// A browser makes a click only for a finger that is alone on the glass. A child who holds the tablet
// with a thumb on it, or still steers with the stick, tapped buttons that did nothing: the page saw
// the finger come and go, and no click followed. Here the click is made that the browser leaves out.

/** A finger that has been down this long when the next one comes is resting; two at once are not. */
const RESTING_MS = 250;

/** A tap slides no farther than this, as in Chrome, and is not a long hold. */
const SLIP_PX = 15;
const LONGEST_TAP_MS = 1000;

/** A click of the browser this soon after ours is the same tap. */
const ECHO_MS = 1000;

interface Finger {
  cameAt: number;
  x: number;
  y: number;
  /** Another finger was resting when this one came. */
  beside: boolean;
}

/** The button around what was touched, or the thing itself where it is no button. */
const controlAt = (touched: EventTarget | null): Element | null => {
  const element = touched as Element | null;
  return element?.closest?.('button') ?? element;
};

/** Call once: every tap beside a resting finger counts from then on, on every screen of `doc`. */
export function countTapsBesideARestingFinger(doc: Document): void {
  const fingers = new Map<number, Finger>();
  let toMake: ReturnType<typeof setTimeout> | undefined;
  let madeAt = Number.NEGATIVE_INFINITY;

  const came = (event: TouchEvent): void => {
    madeAt = Number.NEGATIVE_INFINITY;
    const { timeStamp: now, touches } = event;
    const onGlass = new Set(Array.from(touches, (touch) => touch.identifier));
    // A finger whose button left the page meanwhile has gone without a word.
    for (const id of fingers.keys()) if (!onGlass.has(id)) fingers.delete(id);
    for (const { identifier, clientX: x, clientY: y } of Array.from(event.changedTouches)) {
      const beside = [...fingers.values()].some((other) => now - other.cameAt >= RESTING_MS);
      fingers.set(identifier, { cameAt: now, x, y, beside });
    }
  };

  const lifted = (event: TouchEvent): void => {
    for (const { identifier, clientX, clientY, target } of Array.from(event.changedTouches)) {
      const finger = fingers.get(identifier);
      fingers.delete(identifier);
      if (!finger?.beside || event.defaultPrevented) continue;
      if (event.timeStamp - finger.cameAt > LONGEST_TAP_MS) continue;
      if (Math.hypot(clientX - finger.x, clientY - finger.y) > SLIP_PX) continue;
      const under = doc.elementFromPoint(clientX, clientY);
      if (!under || controlAt(under) !== controlAt(target) || under.closest(':disabled')) continue;
      // After everything else that listens to the finger, as a browser's own click comes.
      toMake = setTimeout(() => {
        toMake = undefined;
        madeAt = performance.now();
        const place = { clientX, clientY, detail: 1 };
        under.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...place }));
      });
    }
  };

  /** Should a browser make the click after all, one tap still counts once. */
  const clicked = (event: MouseEvent): void => {
    if (!event.isTrusted || event.detail === 0) return;
    if (toMake !== undefined) {
      clearTimeout(toMake);
      toMake = undefined;
    } else if (event.timeStamp - madeAt < ECHO_MS) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  doc.addEventListener('touchstart', came, { capture: true, passive: true });
  doc.addEventListener('touchend', lifted, { passive: true });
  doc.addEventListener('touchcancel', (event) => {
    for (const { identifier } of Array.from(event.changedTouches)) fingers.delete(identifier);
  });
  doc.addEventListener('click', clicked, { capture: true });
}
