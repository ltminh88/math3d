// Two fingers spread on a laptop's trackpad reach the page as a wheel turned with Ctrl; Safari on a
// Mac has a gesture event of its own for them. On a question they enlarged the whole page, and over
// the world, where the game takes the wheel for its camera, nothing brought it back. Ctrl with + or −
// and the browser's menu still enlarge the page for whoever needs larger letters.

/** Call once: from then on a pinch never enlarges the page, on any screen of `doc`. */
export function keepPinchesOffThePage(doc: Document): void {
  const refuse = (event: Event): void => event.preventDefault();
  const turned = (event: WheelEvent): void => {
    if (event.ctrlKey) refuse(event);
  };
  doc.addEventListener('wheel', turned, { passive: false });
  // On glass the base sheet leaves the pinch out. There the same event begins with every second
  // finger, and to refuse it may stop the other hand from scrolling a list beside a resting thumb.
  if (doc.defaultView?.navigator.maxTouchPoints) return;
  for (const safariOnly of ['gesturestart', 'gesturechange'])
    doc.addEventListener(safariOnly, refuse);
}
