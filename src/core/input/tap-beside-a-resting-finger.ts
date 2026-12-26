// Beside a finger that rests on the glass a browser makes no click. A child who holds the tablet with
// a thumb on it, or still steers with the stick, tapped buttons that did nothing: the page saw the
// other finger come and go, and that was all. Here the click is made that the browser leaves out.

/** A finger that has been down this long when the next one comes is resting; two at once are not. */
const RESTING_MS = 250;

/** A tap slides no farther than this, as in Chrome, and is not a long hold. */
const SLIP_PX = 15;
const LONGEST_TAP_MS = 1000;

/** A click of the browser this soon after ours is the same tap. */
const ECHO_MS = 1000;

interface Finger {
  /** By the clock of the page. */
  cameAt: number;
  /** By the event. Safari can stamp the events of a finger with the time of another that lies still. */
  stamp: number;
  x: number;
  y: number;
  /** It came alone beside a resting finger and has not slid since: its end is a tap. */
  taps: boolean;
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
    const cameAt = performance.now();
    const arrived = Array.from(event.changedTouches);
    const before = new Set(Array.from(event.touches, (touch) => touch.identifier));
    for (const { identifier } of arrived) before.delete(identifier);
    // A finger whose button left the page meanwhile has gone without a word.
    for (const id of fingers.keys()) if (!before.has(id)) fingers.delete(id);
    const young = [...fingers.values()].filter((other) => cameAt - other.cameAt < RESTING_MS);
    // Two at once are a pinch or a flat hand: neither of them taps, whatever rests beside them.
    for (const other of young) other.taps = false;
    const taps = fingers.size > 0 && young.length === 0 && arrived.length === 1;
    for (const { identifier, clientX: x, clientY: y } of arrived)
      fingers.set(identifier, { cameAt, stamp: event.timeStamp, x, y, taps });
  };

  /** A finger that scrolls or draws has not tapped, even if it comes back to where it was. */
  const slid = (event: TouchEvent): void => {
    for (const { identifier, clientX, clientY } of Array.from(event.changedTouches)) {
      const finger = fingers.get(identifier);
      if (finger && Math.hypot(clientX - finger.x, clientY - finger.y) > SLIP_PX)
        finger.taps = false;
    }
  };

  /** A page that was busy hears late that the finger has gone: then the stamps say how long it was. */
  const wasBrief = (finger: Finger, stamp: number): boolean => {
    if (performance.now() - finger.cameAt <= LONGEST_TAP_MS) return true;
    const down = stamp - finger.stamp;
    return down > 0 && down <= LONGEST_TAP_MS;
  };

  const lifted = (event: TouchEvent): void => {
    slid(event);
    for (const { identifier, clientX, clientY, target } of Array.from(event.changedTouches)) {
      const finger = fingers.get(identifier);
      fingers.delete(identifier);
      if (!finger?.taps || event.defaultPrevented || !wasBrief(finger, event.timeStamp)) continue;
      // After everything else that listens to the finger, as a browser's own click comes.
      toMake = setTimeout(() => {
        toMake = undefined;
        const under = doc.elementFromPoint(clientX, clientY);
        if (!under || controlAt(under) !== controlAt(target) || under.closest(':disabled')) return;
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
  doc.addEventListener('touchmove', slid, { capture: true, passive: true });
  doc.addEventListener('touchend', lifted, { passive: true });
  doc.addEventListener('touchcancel', (event) => {
    for (const { identifier } of Array.from(event.changedTouches)) fingers.delete(identifier);
  });
  doc.addEventListener('click', clicked, { capture: true });
}
